from datetime import datetime, timezone
import json
from typing import Any, Dict, List, Optional
from urllib.parse import urlparse
import uuid

from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.data.demo_cases import DEMO_CASES
from app.models.investigation import (
    Claim,
    ClaimEvidence,
    Investigation,
    Source,
    TimelineEvent,
)
from app.schemas.common import (
    ConfidenceEnum,
    FindingEnum,
    InputTypeEnum,
    InvestigationModeEnum,
    RelationshipEnum,
    SourceTypeEnum,
)
from app.schemas.investigation import DeepInvestigationRequest, QuickScanRequest
from app.services.ai.base import AIProvider, ClaimData, EvaluationResult, SummaryData
from app.services.ai.gemini_provider import GeminiProvider
from app.services.documents.url_fetcher import URLFetcher
from app.services.investigation.classifier import InvestigationClassifier
from app.services.investigation.claim_extractor import ClaimExtractor
from app.services.investigation.evidence_evaluator import EvidenceEvaluator
from app.services.search.base import SearchResult
from app.services.search.manager import SearchManager
from app.utils.logging import logger
from app.utils.security import generate_session_id, validate_session_id


class ProcessedInput(BaseModel):
    title: str
    content: str
    original_input: str
    input_type: str
    language: str
    session_id: str


class InvestigationPipeline:
    """Core fact-checking and investigative workflow pipeline."""

    def __init__(
        self,
        ai_provider: Optional[AIProvider] = None,
        search_manager: Optional[SearchManager] = None,
        url_fetcher: Optional[URLFetcher] = None,
    ):
        self.ai: AIProvider = ai_provider or GeminiProvider()
        self.search_manager: SearchManager = search_manager or SearchManager()
        self.url_fetcher: URLFetcher = url_fetcher or URLFetcher()
        self.claim_extractor: ClaimExtractor = ClaimExtractor(self.ai)
        self.evidence_evaluator: EvidenceEvaluator = EvidenceEvaluator(self.ai)

    def _match_demo_case(self, text: str) -> Optional[Dict[str, Any]]:
        """Check if query closely matches one of the pre-stored demo cases."""
        clean = text.lower().strip()
        for demo in DEMO_CASES:
            sample = demo["original_input"].lower()
            title = demo["title"].lower()
            if sample in clean or clean in sample or title in clean or any(w in clean for w in ["surpassed china", "vaccine", "autism", "chocolate every day"]):
                if "china" in clean and "population" in clean:
                    return DEMO_CASES[0]
                if "vaccine" in clean or "autism" in clean:
                    return DEMO_CASES[1]
                if "chocolate" in clean:
                    return DEMO_CASES[2]
        return None

    async def _populate_from_demo_data(
        self, demo_data: Dict[str, Any], session_id: str, db: AsyncSession
    ) -> Investigation:
        """Seed a database investigation record from pre-configured demo cases."""
        inv_id = str(uuid.uuid4())
        investigation = Investigation(
            id=inv_id,
            session_id=session_id,
            title=demo_data["title"],
            input_type=demo_data["input_type"],
            original_input=demo_data["original_input"],
            language=demo_data["language"],
            investigation_mode=demo_data["investigation_mode"],
            overall_finding=demo_data["overall_finding"],
            confidence_level=demo_data["confidence_level"],
            executive_summary=demo_data["executive_summary"],
            limitations=demo_data["limitations"],
            status="completed",
            error_message=None,
            is_demo=True,
            created_at=datetime.now(timezone.utc),
            updated_at=datetime.now(timezone.utc),
        )
        db.add(investigation)
        await db.flush()

        for c_data in demo_data.get("claims", []):
            claim_id = str(uuid.uuid4())
            claim = Claim(
                id=claim_id,
                investigation_id=inv_id,
                text=c_data["text"],
                category=c_data["category"],
                finding=c_data["finding"],
                explanation=c_data["explanation"],
                confidence=c_data["confidence"],
                entities=json.dumps(c_data.get("entities", [])),
                search_queries=json.dumps(c_data.get("search_queries", [])),
                is_verifiable=c_data.get("is_verifiable", True),
                created_at=datetime.now(timezone.utc),
            )
            db.add(claim)
            await db.flush()

            for ev in c_data.get("evidence_links", []):
                src_data = ev["source"]
                # Check if source URL exists in database
                res = await db.execute(
                    select(Source).where(Source.url == src_data["url"])
                )
                source = res.scalars().first()
                if not source:
                    source = Source(
                        id=str(uuid.uuid4()),
                        title=src_data["title"],
                        publisher=src_data.get("publisher"),
                        url=src_data["url"],
                        published_at=src_data.get("published_at"),
                        retrieved_at=datetime.now(timezone.utc),
                        source_type=src_data.get("source_type", "unknown"),
                        excerpt=src_data.get("excerpt"),
                        domain=src_data.get("domain") or urlparse(src_data["url"]).netloc,
                        created_at=datetime.now(timezone.utc),
                    )
                    db.add(source)
                    await db.flush()

                claim_ev = ClaimEvidence(
                    id=str(uuid.uuid4()),
                    claim_id=claim_id,
                    source_id=source.id,
                    evidence_relationship=ev["relationship"],
                    explanation=ev.get("explanation"),
                    relevance_score=ev.get("relevance_score", 0.9),
                    created_at=datetime.now(timezone.utc),
                )
                db.add(claim_ev)

        for te in demo_data.get("timeline_events", []):
            timeline_event = TimelineEvent(
                id=str(uuid.uuid4()),
                investigation_id=inv_id,
                event_date=te.get("event_date"),
                event_date_confidence=te.get("event_date_confidence", "certain"),
                event_description=te.get("event_description", ""),
                source_id=None,
                claim_id=None,
                created_at=datetime.now(timezone.utc),
            )
            db.add(timeline_event)

        await db.commit()
        await db.refresh(investigation)
        return investigation

    # --- Stage 1: Input Processing ---
    async def _process_input(
        self,
        request: Any,
        default_mode: str = InvestigationModeEnum.DEEP.value,
    ) -> ProcessedInput:
        """Normalize various input formats (direct text, URL, headline) into canonical structure."""
        session_id = getattr(request, "session_id", None)
        if not session_id or not validate_session_id(session_id):
            session_id = generate_session_id()

        content = ""
        title = "TruthLens Investigation"
        original_input = ""
        input_type = getattr(request, "input_type", InputTypeEnum.TEXT_CLAIM.value)
        language = getattr(request, "language", "en")

        if isinstance(request, QuickScanRequest):
            content = request.text.strip()
            original_input = content
            title = content[:60] + ("..." if len(content) > 60 else "")
            input_type = InputTypeEnum.TEXT_CLAIM.value
        elif isinstance(request, DeepInvestigationRequest):
            if request.url:
                url_data = await self.url_fetcher.fetch(request.url)
                if url_data.fetch_error:
                    logger.warning(f"Could not fetch URL {request.url}: {url_data.fetch_error}")
                    content = f"Target URL: {request.url}\n(Fetch Error: {url_data.fetch_error})"
                else:
                    content = url_data.text_content
                    title = url_data.title or request.url
                original_input = request.url
                input_type = InputTypeEnum.URL.value
            elif request.content:
                content = request.content.strip()
                original_input = content
                title = content.splitlines()[0][:60] if content else "Investigation"
                input_type = str(request.input_type.value if hasattr(request.input_type, "value") else request.input_type)

        return ProcessedInput(
            title=title or "Investigation",
            content=content,
            original_input=original_input,
            input_type=input_type,
            language=language,
            session_id=session_id,
        )

    # --- Stage 2: Claim Extraction ---
    async def _extract_claims(self, content: str, language: str, max_claims: int) -> List[ClaimData]:
        return await self.claim_extractor.extract(content, language=language, max_claims=max_claims)

    # --- Stage 3: Evidence Retrieval ---
    async def _retrieve_evidence(
        self, claims: List[ClaimData], num_sources: int
    ) -> Dict[str, List[SearchResult]]:
        evidence_map: Dict[str, List[SearchResult]] = {}
        for claim in claims:
            all_results: List[SearchResult] = []
            queries = claim.search_queries if claim.search_queries else [claim.text[:120]]
            for q in queries[:2]:
                results = await self.search_manager.search(q, num_results=num_sources)
                all_results.extend(results)

            # Deduplicate per claim
            seen_urls = set()
            deduped = []
            for r in all_results:
                if r.url not in seen_urls:
                    seen_urls.add(r.url)
                    deduped.append(r)
                if len(deduped) >= num_sources:
                    break

            evidence_map[claim.id] = deduped
        return evidence_map

    # --- Stage 4: Evidence Evaluation ---
    async def _evaluate_evidence(
        self, claim: ClaimData, sources: List[SearchResult]
    ) -> EvaluationResult:
        return await self.evidence_evaluator.evaluate(claim, sources)

    # --- Stage 5: Classification ---
    def _classify_claims(
        self, evaluations: List[EvaluationResult]
    ) -> tuple[FindingEnum, ConfidenceEnum]:
        return InvestigationClassifier.aggregate_findings(evaluations)

    # --- Stage 6: Report Generation ---
    async def _generate_report(
        self, title: str, original_input: str, claims: List[ClaimData], evaluations: List[EvaluationResult]
    ) -> SummaryData:
        inv_payload = {
            "title": title,
            "original_input": original_input,
            "claims": [
                {
                    "text": c.text,
                    "category": c.category,
                    "finding": ev.finding.value,
                    "explanation": ev.explanation,
                }
                for c, ev in zip(claims, evaluations)
            ],
        }
        return await self.ai.generate_summary(inv_payload)

    # --- Main Pipeline Runners ---

    async def run_quick_scan(self, request: QuickScanRequest, db: AsyncSession) -> Investigation:
        """Perform rapid 1-claim scan with 3-5 live sources."""
        processed = await self._process_input(request, default_mode=InvestigationModeEnum.QUICK_SCAN.value)

        # 1. Create Investigation ORM
        inv_id = str(uuid.uuid4())
        investigation = Investigation(
            id=inv_id,
            session_id=processed.session_id,
            title=processed.title,
            input_type=processed.input_type,
            original_input=processed.original_input,
            language=processed.language,
            investigation_mode=InvestigationModeEnum.QUICK_SCAN.value,
            status="processing",
            is_demo=False,
            created_at=datetime.now(timezone.utc),
            updated_at=datetime.now(timezone.utc),
        )
        db.add(investigation)
        await db.commit()

        try:
            # 2. Extract 1 claim
            claims = await self._extract_claims(processed.content, processed.language, max_claims=1)
            if not claims:
                claims = [
                    ClaimData(
                        id=str(uuid.uuid4()),
                        text=processed.content[:300],
                        category="factual_claim",
                        entities=[],
                        search_queries=[processed.content[:100]],
                        is_verifiable=True,
                    )
                ]

            # 3. Retrieve evidence (3-5 sources)
            evidence_map = await self._retrieve_evidence(claims, num_sources=4)

            # 4. Evaluate evidence
            evaluations: List[EvaluationResult] = []
            for claim in claims:
                sources = evidence_map.get(claim.id, [])
                eval_res = await self._evaluate_evidence(claim, sources)
                evaluations.append(eval_res)

            # 5. Classify & summarize
            summary_data = await self._generate_report(
                processed.title, processed.original_input, claims, evaluations
            )

            # 6. Save claims, sources, and evidence links to DB
            for claim, ev in zip(claims, evaluations):
                db_claim = Claim(
                    id=str(uuid.uuid4()),
                    investigation_id=inv_id,
                    text=claim.text,
                    category=claim.category,
                    finding=ev.finding.value,
                    explanation=ev.explanation,
                    confidence=ev.confidence.value,
                    entities=json.dumps(claim.entities),
                    search_queries=json.dumps(claim.search_queries),
                    is_verifiable=claim.is_verifiable,
                    created_at=datetime.now(timezone.utc),
                )
                db.add(db_claim)
                await db.flush()

                sources = evidence_map.get(claim.id, [])
                for src_res in sources:
                    # Lookup or create Source
                    src_stmt = select(Source).where(Source.url == src_res.url)
                    existing_src = (await db.execute(src_stmt)).scalars().first()
                    if not existing_src:
                        existing_src = Source(
                            id=str(uuid.uuid4()),
                            title=src_res.title,
                            publisher=src_res.publisher,
                            url=src_res.url,
                            published_at=None,
                            retrieved_at=datetime.now(timezone.utc),
                            source_type=SourceTypeEnum.SECONDARY.value,
                            excerpt=src_res.excerpt,
                            domain=src_res.domain or urlparse(src_res.url).netloc,
                            created_at=datetime.now(timezone.utc),
                        )
                        db.add(existing_src)
                        await db.flush()

                    if src_res.published_date:
                        db.add(
                            TimelineEvent(
                                id=str(uuid.uuid4()),
                                investigation_id=inv_id,
                                event_date=str(src_res.published_date)[:10],
                                event_date_confidence="certain",
                                event_description=f"{src_res.publisher or 'News source'}: {src_res.title}",
                                source_id=existing_src.id,
                                claim_id=db_claim.id,
                                created_at=datetime.now(timezone.utc),
                            )
                        )

                    # Find matching evidence evaluation
                    matching_eval = next(
                        (i for i in ev.evidence_evaluations if i.source_url == src_res.url),
                        None,
                    )
                    relationship = matching_eval.relationship.value if matching_eval else RelationshipEnum.PROVIDES_CONTEXT.value
                    explanation = matching_eval.explanation if matching_eval else "Retrieved during investigation search."
                    score = matching_eval.relevance_score if matching_eval else 0.8

                    claim_ev = ClaimEvidence(
                        id=str(uuid.uuid4()),
                        claim_id=db_claim.id,
                        source_id=existing_src.id,
                        evidence_relationship=relationship,
                        explanation=explanation,
                        relevance_score=score,
                        created_at=datetime.now(timezone.utc),
                    )
                    db.add(claim_ev)

            investigation.overall_finding = summary_data.overall_finding.value
            investigation.confidence_level = summary_data.confidence_level.value
            investigation.executive_summary = summary_data.executive_summary
            investigation.limitations = summary_data.limitations
            investigation.status = "completed"
            investigation.updated_at = datetime.now(timezone.utc)

            await db.commit()
            await db.refresh(investigation)
            return investigation

        except Exception as e:
            logger.error(f"Quick scan execution failed: {e}")
            investigation.status = "failed"
            investigation.error_message = str(e)
            investigation.updated_at = datetime.now(timezone.utc)
            await db.commit()
            await db.refresh(investigation)
            return investigation

    async def run_deep_investigation(
        self, request: DeepInvestigationRequest, db: AsyncSession
    ) -> Investigation:
        """Perform comprehensive multi-claim deep investigation using live evidence retrieval."""
        processed = await self._process_input(request, default_mode=InvestigationModeEnum.DEEP.value)

        # 1. Create Investigation ORM
        inv_id = str(uuid.uuid4())
        investigation = Investigation(
            id=inv_id,
            session_id=processed.session_id,
            title=processed.title,
            input_type=processed.input_type,
            original_input=processed.original_input,
            language=processed.language,
            investigation_mode=InvestigationModeEnum.DEEP.value,
            status="processing",
            is_demo=False,
            created_at=datetime.now(timezone.utc),
            updated_at=datetime.now(timezone.utc),
        )
        db.add(investigation)
        await db.commit()

        try:
            # 2. Extract up to 6 distinct claims
            claims = await self._extract_claims(processed.content, processed.language, max_claims=6)
            if not claims:
                claims = [
                    ClaimData(
                        id=str(uuid.uuid4()),
                        text=processed.content[:300] if processed.content else "No explicit claim text provided.",
                        category="factual_claim",
                        entities=[],
                        search_queries=[processed.title],
                        is_verifiable=True,
                    )
                ]

            # 3. Retrieve evidence (5-8 sources per claim)
            evidence_map = await self._retrieve_evidence(claims, num_sources=6)

            # 4. Evaluate evidence per claim
            evaluations: List[EvaluationResult] = []
            for claim in claims:
                sources = evidence_map.get(claim.id, [])
                eval_res = await self._evaluate_evidence(claim, sources)
                evaluations.append(eval_res)

            # 5. Classify & summarize
            summary_data = await self._generate_report(
                processed.title, processed.original_input, claims, evaluations
            )

            # 6. Save claims, sources, and evidence
            for claim, ev in zip(claims, evaluations):
                db_claim = Claim(
                    id=str(uuid.uuid4()),
                    investigation_id=inv_id,
                    text=claim.text,
                    category=claim.category,
                    finding=ev.finding.value,
                    explanation=ev.explanation,
                    confidence=ev.confidence.value,
                    entities=json.dumps(claim.entities),
                    search_queries=json.dumps(claim.search_queries),
                    is_verifiable=claim.is_verifiable,
                    created_at=datetime.now(timezone.utc),
                )
                db.add(db_claim)
                await db.flush()

                sources = evidence_map.get(claim.id, [])
                for src_res in sources:
                    src_stmt = select(Source).where(Source.url == src_res.url)
                    existing_src = (await db.execute(src_stmt)).scalars().first()
                    if not existing_src:
                        existing_src = Source(
                            id=str(uuid.uuid4()),
                            title=src_res.title,
                            publisher=src_res.publisher,
                            url=src_res.url,
                            published_at=None,
                            retrieved_at=datetime.now(timezone.utc),
                            source_type=SourceTypeEnum.SECONDARY.value,
                            excerpt=src_res.excerpt,
                            domain=src_res.domain or urlparse(src_res.url).netloc,
                            created_at=datetime.now(timezone.utc),
                        )
                        db.add(existing_src)
                        await db.flush()

                    if src_res.published_date:
                        db.add(
                            TimelineEvent(
                                id=str(uuid.uuid4()),
                                investigation_id=inv_id,
                                event_date=str(src_res.published_date)[:10],
                                event_date_confidence="certain",
                                event_description=f"{src_res.publisher or 'News source'}: {src_res.title}",
                                source_id=existing_src.id,
                                claim_id=db_claim.id,
                                created_at=datetime.now(timezone.utc),
                            )
                        )

                    matching_eval = next(
                        (i for i in ev.evidence_evaluations if i.source_url == src_res.url),
                        None,
                    )
                    relationship = matching_eval.relationship.value if matching_eval else RelationshipEnum.PROVIDES_CONTEXT.value
                    explanation = matching_eval.explanation if matching_eval else "Retrieved evidence source."
                    score = matching_eval.relevance_score if matching_eval else 0.85

                    claim_ev = ClaimEvidence(
                        id=str(uuid.uuid4()),
                        claim_id=db_claim.id,
                        source_id=existing_src.id,
                        evidence_relationship=relationship,
                        explanation=explanation,
                        relevance_score=score,
                        created_at=datetime.now(timezone.utc),
                    )
                    db.add(claim_ev)

            investigation.overall_finding = summary_data.overall_finding.value
            investigation.confidence_level = summary_data.confidence_level.value
            investigation.executive_summary = summary_data.executive_summary
            investigation.limitations = summary_data.limitations
            investigation.status = "completed"
            investigation.updated_at = datetime.now(timezone.utc)

            await db.commit()
            await db.refresh(investigation)
            return investigation

        except Exception as e:
            logger.error(f"Deep investigation execution failed: {e}")
            investigation.status = "failed"
            investigation.error_message = str(e)
            investigation.updated_at = datetime.now(timezone.utc)
            await db.commit()
            await db.refresh(investigation)
            return investigation
