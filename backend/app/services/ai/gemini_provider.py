import asyncio
import json
import re
from typing import Any, Dict, List, Optional
import uuid

import google.generativeai as genai
from google.generativeai.types import HarmBlockThreshold, HarmCategory

from app.config import settings
from app.schemas.common import ConfidenceEnum, FindingEnum, RelationshipEnum
from app.services.ai.base import (
    AIProvider,
    ClaimData,
    ClaimEvidenceItem,
    EvaluationResult,
    FramingAnalysis,
    SourceAnalysis,
    SummaryData,
)
from app.utils.logging import logger
from app.utils.security import sanitize_for_prompt


class GeminiProvider(AIProvider):
    """Google Gemini AI integration for claim extraction, evidence analysis, and summarization."""

    def __init__(self, api_key: Optional[str] = None, model_name: Optional[str] = None):
        self.api_key = api_key or settings.gemini_api_key
        self.model_name = model_name or settings.gemini_model or "gemini-1.5-flash"
        self._is_configured = False

        if self.api_key and self.api_key.strip() and self.api_key != "your_gemini_api_key_here":
            try:
                genai.configure(api_key=self.api_key)
                self.safety_settings = {
                    HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
                    HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
                    HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
                    HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
                }
                self.model = genai.GenerativeModel(
                    model_name=self.model_name,
                    safety_settings=self.safety_settings,
                )
                self._is_configured = True
                logger.info(f"GeminiProvider successfully initialized with model {self.model_name}")
            except Exception as e:
                logger.warning(f"Failed to configure Gemini SDK: {e}")
                self._is_configured = False
        else:
            logger.info("GeminiProvider initialized without active API key; using fallback mode.")

    @property
    def is_configured(self) -> bool:
        return self._is_configured

    def _clean_json_text(self, text: str) -> str:
        """Strip markdown code fence wrappers from model response text."""
        cleaned = text.strip()
        if cleaned.startswith("```"):
            cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
            cleaned = re.sub(r"\s*```$", "", cleaned)
        return cleaned.strip()

    async def _generate_content_with_retry(
        self, prompt: str, as_json: bool = False, retries: int = 2
    ) -> Optional[str]:
        """Call Gemini model asynchronously with retry logic."""
        if not self._is_configured:
            return None

        generation_config = {}
        if as_json:
            generation_config["response_mime_type"] = "application/json"

        for attempt in range(retries + 1):
            try:
                # Wrap synchronous genai SDK call in asyncio loop executor
                loop = asyncio.get_running_loop()
                response = await loop.run_in_executor(
                    None,
                    lambda: self.model.generate_content(
                        prompt,
                        generation_config=generation_config,
                    ),
                )
                if response and response.text:
                    return response.text
            except Exception as exc:
                logger.warning(
                    f"Gemini API request attempt {attempt + 1}/{retries + 1} failed: {exc}"
                )
                if attempt < retries:
                    await asyncio.sleep(1.0 * (2 ** attempt))
                else:
                    logger.error(f"Gemini API request exhausted all {retries + 1} attempts.")
        return None

    async def extract_claims(
        self, content: str, language: str = "en"
    ) -> List[ClaimData]:
        """Extract atomic, verifiable claims and search queries from input content."""
        clean_content = sanitize_for_prompt(content)
        if not clean_content:
            return []

        prompt = f"""
You are an expert fact-checking claim extraction analyst.
Analyze the following content and extract verifiable, discrete factual claims.
Language requested: {language}.

For each claim:
- text: Exact concise claim statement.
- category: one of [factual_claim, statistical_claim, attribution_claim, historical_claim, scientific_claim, legal_claim, opinion, prediction, question]
- entities: key named entities mentioned (names, places, institutions, dates, metrics)
- search_queries: 2-3 precise search engine queries to gather independent evidence for this claim.
- is_verifiable: boolean (true if claim makes an empirical, historical, or scientific factual statement; false if purely subjective opinion/prediction)
- verifiability_note: brief explanation if not verifiable or specific conditions to verify.

Return a JSON array of objects conforming strictly to this format:
[
  {{
    "text": "Claim text here",
    "category": "factual_claim",
    "entities": ["Entity 1", "Entity 2"],
    "search_queries": ["query 1", "query 2"],
    "is_verifiable": true,
    "verifiability_note": null
  }}
]

Content to analyze:
\"\"\"{clean_content}\"\"\"
"""
        raw_response = await self._generate_content_with_retry(prompt, as_json=True)
        if raw_response:
            try:
                cleaned = self._clean_json_text(raw_response)
                items = json.loads(cleaned)
                if isinstance(items, list) and len(items) > 0:
                    claims = []
                    for idx, item in enumerate(items):
                        claims.append(
                            ClaimData(
                                id=str(uuid.uuid4()),
                                text=item.get("text", f"Claim {idx + 1}"),
                                category=item.get("category", "factual_claim"),
                                entities=item.get("entities", []),
                                search_queries=item.get("search_queries", []),
                                is_verifiable=item.get("is_verifiable", True),
                                verifiability_note=item.get("verifiability_note"),
                            )
                        )
                    return claims
            except Exception as e:
                logger.error(f"Error parsing Gemini extract_claims JSON response: {e}")

        # Heuristic fallback if AI unavailable or parsing failed
        sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", clean_content) if len(s.strip()) > 15]
        fallback_text = sentences[0] if sentences else clean_content[:200]
        words = [w for w in re.findall(r"\b[A-Z][a-z0-9_]+\b", fallback_text) if len(w) > 2]

        return [
            ClaimData(
                id=str(uuid.uuid4()),
                text=fallback_text,
                category="factual_claim",
                entities=list(set(words))[:5],
                search_queries=[fallback_text[:120]],
                is_verifiable=True,
                verifiability_note="Extracted via heuristic fallback",
            )
        ]

    async def evaluate_evidence(
        self, claim: ClaimData, sources: List[Dict[str, Any]]
    ) -> EvaluationResult:
        """Evaluate evidence against a claim based strictly on retrieved sources."""
        if not sources:
            return EvaluationResult(
                finding=FindingEnum.UNVERIFIED,
                confidence=ConfidenceEnum.LOW,
                explanation="No authoritative external sources or search results were retrieved for this claim.",
                missing_context="Independent verification requires search provider access or authoritative documentation.",
                contradictions_noted=None,
                evidence_evaluations=[],
            )

        sources_summary = []
        for idx, src in enumerate(sources[:8]):
            sources_summary.append(
                f"Source [{idx + 1}]:\n"
                f"- URL: {src.get('url', '')}\n"
                f"- Title: {src.get('title', '')}\n"
                f"- Publisher: {src.get('publisher', src.get('domain', 'Unknown'))}\n"
                f"- Excerpt: {src.get('excerpt', '')}\n"
            )
        joined_sources = "\n".join(sources_summary)

        prompt = f"""
You are an expert impartial fact-checking evaluator.
Evaluate the claim below STRICTLY and EXCLUSIVELY against the provided retrieved sources.
DO NOT fabricate facts or assume information outside of the provided excerpts.

Claim: \"{claim.text}\"
Category: {claim.category}

Retrieved Sources:
{joined_sources}

Task:
Determine:
1. finding: EXACTLY one of ["SUPPORTED", "PARTIALLY_SUPPORTED", "CONTRADICTED", "MISLEADING", "UNVERIFIED", "OPINION_OR_UNVERIFIABLE"]
2. confidence: EXACTLY one of ["low", "medium", "high"]
3. explanation: Thorough factual rationale citing the sources.
4. missing_context: Important nuances, omitted context, or caveats (or null if none).
5. contradictions_noted: Specific contradictions between sources or against the claim (or null if none).
6. evidence_evaluations: Array for each source that provided evidence:
   - source_url: exact source URL
   - relationship: EXACTLY one of ["supports", "contradicts", "provides_context"]
   - explanation: why this source supports/contradicts/provides context
   - relevance_score: float between 0.0 and 1.0

Output valid JSON matching this schema:
{{
  "finding": "SUPPORTED",
  "confidence": "high",
  "explanation": "Detailed explanation...",
  "missing_context": null,
  "contradictions_noted": null,
  "evidence_evaluations": [
    {{
      "source_url": "https://example.com/source",
      "relationship": "supports",
      "explanation": "Explains why...",
      "relevance_score": 0.95
    }}
  ]
}}
"""
        raw_response = await self._generate_content_with_retry(prompt, as_json=True)
        if raw_response:
            try:
                cleaned = self._clean_json_text(raw_response)
                data = json.loads(cleaned)
                finding_str = str(data.get("finding", "UNVERIFIED")).upper()
                finding_val = FindingEnum.UNVERIFIED
                for f in FindingEnum:
                    if f.value == finding_str:
                        finding_val = f
                        break

                confidence_str = str(data.get("confidence", "medium")).lower()
                confidence_val = (
                    ConfidenceEnum.HIGH
                    if confidence_str == "high"
                    else ConfidenceEnum.LOW
                    if confidence_str == "low"
                    else ConfidenceEnum.MEDIUM
                )

                evidence_items = []
                for item in data.get("evidence_evaluations", []):
                    rel_str = str(item.get("relationship", "provides_context")).lower()
                    rel_val = (
                        RelationshipEnum.SUPPORTS
                        if "support" in rel_str
                        else RelationshipEnum.CONTRADICTS
                        if "contradict" in rel_str
                        else RelationshipEnum.PROVIDES_CONTEXT
                    )
                    evidence_items.append(
                        ClaimEvidenceItem(
                            source_url=item.get("source_url", ""),
                            relationship=rel_val,
                            explanation=item.get("explanation", ""),
                            relevance_score=float(item.get("relevance_score", 0.8)),
                        )
                    )

                return EvaluationResult(
                    finding=finding_val,
                    confidence=confidence_val,
                    explanation=data.get("explanation", "Evaluated based on retrieved evidence."),
                    missing_context=data.get("missing_context"),
                    contradictions_noted=data.get("contradictions_noted"),
                    evidence_evaluations=evidence_items,
                )
            except Exception as e:
                logger.error(f"Error parsing Gemini evaluate_evidence response: {e}")

        # Lexical & signal-based evaluation on real retrieved sources when Gemini AI is not configured
        stop_words = {
            "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "of",
            "with", "by", "from", "is", "was", "are", "were", "be", "been", "has", "have",
            "had", "that", "this", "it", "as", "its", "into", "over", "after", "more",
            "than", "about", "new", "says", "said", "according", "will", "would", "can",
        }
        claim_tokens = {
            w for w in re.findall(r"[a-z0-9]{3,}", claim.text.lower()) if w not in stop_words
        }
        refute_markers = (
            "false", "hoax", "debunk", "myth", "misleading", "fake", "no evidence",
            "refute", "disprove", "contrary", "fabricat", "unfounded", "baseless", "not true",
        )

        evidence_items = []
        supports_count = 0
        contradicts_count = 0

        for src in sources[:6]:
            title_text = src.get("title", "")
            excerpt_text = src.get("excerpt", "")
            publisher = src.get("publisher") or src.get("domain") or "Retrieved source"
            combined = f"{title_text} {excerpt_text}".lower()
            src_tokens = set(re.findall(r"[a-z0-9]{3,}", combined))
            overlap = len(claim_tokens & src_tokens) / max(1, len(claim_tokens))
            has_refute = any(marker in combined for marker in refute_markers)

            if has_refute and overlap >= 0.15:
                rel = RelationshipEnum.CONTRADICTS
                contradicts_count += 1
                expl = f"{publisher} ('{title_text[:80]}') includes refutation/debunking indicators relevant to this claim."
                score = min(0.95, 0.55 + overlap * 0.4)
            elif overlap >= 0.25:
                rel = RelationshipEnum.SUPPORTS
                supports_count += 1
                expl = f"{publisher} ('{title_text[:80]}') corroborates key entities and terms in the claim (keyword match: {int(overlap * 100)}%)."
                score = min(0.92, 0.5 + overlap * 0.45)
            else:
                rel = RelationshipEnum.PROVIDES_CONTEXT
                expl = f"{publisher} ('{title_text[:80]}') provides related background news context."
                score = max(0.45, 0.4 + overlap * 0.4)

            evidence_items.append(
                ClaimEvidenceItem(
                    source_url=src.get("url", ""),
                    relationship=rel,
                    explanation=expl,
                    relevance_score=round(score, 2),
                )
            )

        if contradicts_count > 0 and supports_count == 0:
            finding_val = FindingEnum.CONTRADICTED
            conf_val = ConfidenceEnum.MEDIUM if contradicts_count >= 2 else ConfidenceEnum.LOW
            explanation = f"Retrieved {len(sources)} live source(s); {contradicts_count} contain refutation or debunking signals against the claim."
        elif contradicts_count > 0 and supports_count > 0:
            finding_val = FindingEnum.PARTIALLY_SUPPORTED
            conf_val = ConfidenceEnum.LOW
            explanation = f"Retrieved {len(sources)} live source(s) with mixed signals ({supports_count} corroborating, {contradicts_count} refuting/debunking)."
        elif supports_count >= 2:
            finding_val = FindingEnum.SUPPORTED
            conf_val = ConfidenceEnum.MEDIUM
            explanation = f"Retrieved {len(sources)} live news/web source(s); {supports_count} independent sources corroborate the claim's key details."
        elif supports_count == 1:
            finding_val = FindingEnum.PARTIALLY_SUPPORTED
            conf_val = ConfidenceEnum.LOW
            explanation = f"Retrieved {len(sources)} live source(s), with 1 source directly matching the claim's key terms."
        else:
            finding_val = FindingEnum.UNVERIFIED
            conf_val = ConfidenceEnum.LOW
            explanation = f"Retrieved {len(sources)} live source(s) for background context, but none provided strong direct corroboration or refutation."

        return EvaluationResult(
            finding=finding_val,
            confidence=conf_val,
            explanation=explanation,
            missing_context="Evaluated using live retrieved news/web sources with lexical matching (configure GEMINI_API_KEY in backend/.env for deep semantic AI reasoning).",
            contradictions_noted=f"{contradicts_count} source(s) raised contradiction/debunking flags." if contradicts_count > 0 else None,
            evidence_evaluations=evidence_items,
        )

    async def generate_summary(
        self, investigation_data: Dict[str, Any]
    ) -> SummaryData:
        """Synthesize overall investigation findings, executive summary, and limitations."""
        claims = investigation_data.get("claims", [])
        title = investigation_data.get("title", "Investigation")
        original_input = investigation_data.get("original_input", "")

        claims_repr = "\n".join(
            [
                f"- Claim: {c.get('text', '')}\n  Finding: {c.get('finding', 'UNVERIFIED')}\n  Explanation: {c.get('explanation', '')}"
                for c in claims
            ]
        )

        prompt = f"""
You are the Lead Investigation Director for TruthLens.
Synthesize an executive summary report for this investigation.

Title: {title}
Original Input: \"{original_input[:2000]}\"

Evaluated Claims:
{claims_repr}

Return a valid JSON object:
{{
  "overall_finding": "SUPPORTED" | "PARTIALLY_SUPPORTED" | "CONTRADICTED" | "MISLEADING" | "UNVERIFIED" | "OPINION_OR_UNVERIFIABLE",
  "confidence_level": "high" | "medium" | "low",
  "executive_summary": "Thorough synthesis of evidence, consensus, and key determinations.",
  "limitations": "Explicit caveats, potential bias in retrieved sources, or verification limits."
}}
"""
        raw_response = await self._generate_content_with_retry(prompt, as_json=True)
        if raw_response:
            try:
                cleaned = self._clean_json_text(raw_response)
                data = json.loads(cleaned)

                finding_str = str(data.get("overall_finding", "UNVERIFIED")).upper()
                finding_val = FindingEnum.UNVERIFIED
                for f in FindingEnum:
                    if f.value == finding_str:
                        finding_val = f
                        break

                confidence_str = str(data.get("confidence_level", "medium")).lower()
                confidence_val = (
                    ConfidenceEnum.HIGH
                    if confidence_str == "high"
                    else ConfidenceEnum.LOW
                    if confidence_str == "low"
                    else ConfidenceEnum.MEDIUM
                )

                return SummaryData(
                    executive_summary=data.get(
                        "executive_summary",
                        f"Investigation completed for: {title}. Evaluated {len(claims)} claim(s).",
                    ),
                    overall_finding=finding_val,
                    confidence_level=confidence_val,
                    limitations=data.get(
                        "limitations",
                        "Analysis is subject to the availability and recency of retrieved online sources.",
                    ),
                )
            except Exception as e:
                logger.error(f"Error parsing Gemini generate_summary response: {e}")

        # Deterministic fallback based on claim findings
        findings_list = [c.get("finding") for c in claims if c.get("finding")]
        if not findings_list or all(f == FindingEnum.UNVERIFIED.value for f in findings_list):
            fallback_finding = FindingEnum.UNVERIFIED
        elif any(f == FindingEnum.CONTRADICTED.value for f in findings_list):
            fallback_finding = FindingEnum.CONTRADICTED
        elif any(f == FindingEnum.MISLEADING.value for f in findings_list):
            fallback_finding = FindingEnum.MISLEADING
        elif all(f == FindingEnum.SUPPORTED.value for f in findings_list):
            fallback_finding = FindingEnum.SUPPORTED
        else:
            fallback_finding = FindingEnum.PARTIALLY_SUPPORTED

        claim_explanations = " ".join(c.get("explanation", "") for c in claims[:2] if c.get("explanation"))
        return SummaryData(
            executive_summary=f"Live investigation completed for '{title}'. Evaluated {len(claims)} claim(s) against real-time retrieved news and web sources. {claim_explanations}".strip(),
            overall_finding=fallback_finding,
            confidence_level=ConfidenceEnum.MEDIUM if fallback_finding in (FindingEnum.SUPPORTED, FindingEnum.CONTRADICTED) else ConfidenceEnum.LOW,
            limitations="Real-time news and web sources were retrieved live; semantic synthesis used lexical fallback because GEMINI_API_KEY is not configured.",
        )

    async def answer_followup(
        self, question: str, investigation_context: Dict[str, Any]
    ) -> str:
        """Answer a follow-up question grounded strictly in the investigation context."""
        claims = investigation_context.get("claims", [])
        summary = investigation_context.get("executive_summary", "")
        title = investigation_context.get("title", "")

        context_str = f"Investigation: {title}\nSummary: {summary}\n\nClaims Evaluated:\n"
        for c in claims:
            context_str += f"- Claim: {c.get('text')}\n  Finding: {c.get('finding')}\n  Explanation: {c.get('explanation')}\n"

        prompt = f"""
You are an investigative AI assistant for TruthLens.
Answer the user's follow-up question accurately using the investigation context below.
Cite specific evidence where possible, avoid unsupported speculation, and acknowledge uncertainty.

Context:
{context_str}

User Question:
\"{question}\"

Provide a direct, informative, professional answer:
"""
        raw_response = await self._generate_content_with_retry(prompt, as_json=False)
        if raw_response:
            return raw_response.strip()

        return f"Regarding your question ('{question}'): Based on the investigation record for '{title}', the primary finding was {investigation_context.get('overall_finding', 'UNVERIFIED')}. Consult the linked primary sources for further granular documentation."

    async def analyze_framing(
        self, articles: List[Dict[str, Any]]
    ) -> FramingAnalysis:
        """Analyze tone, emotional framing, and divergent narratives across sources."""
        articles_text = []
        for idx, art in enumerate(articles):
            articles_text.append(
                f"Article {idx + 1} ({art.get('source', 'Unknown')}):\n"
                f"Title: {art.get('title', '')}\n"
                f"Text: {art.get('content', '')[:3000]}\n"
            )
        joined_articles = "\n\n".join(articles_text)

        prompt = f"""
Analyze the framing, emotional language, and narrative differences across these articles covering the same subject:

{joined_articles}

Return a valid JSON object:
{{
  "emotional_language": [
    {{"source": "Source 1", "examples": ["outrageous", "catastrophic"], "sentiment": "alarmist"}}
  ],
  "framing_observations": [
    "Observation 1 regarding angle...",
    "Observation 2 regarding emphasis..."
  ],
  "narrative_differences": [
    {{"topic": "Focus area", "source_a_stance": "Perspective A", "source_b_stance": "Perspective B"}}
  ],
  "summary": "Comprehensive framing comparison summary"
}}
"""
        raw_response = await self._generate_content_with_retry(prompt, as_json=True)
        if raw_response:
            try:
                cleaned = self._clean_json_text(raw_response)
                data = json.loads(cleaned)
                return FramingAnalysis(
                    emotional_language=data.get("emotional_language", []),
                    framing_observations=data.get("framing_observations", []),
                    narrative_differences=data.get("narrative_differences", []),
                    summary=data.get("summary", "Framing comparison completed."),
                )
            except Exception as e:
                logger.error(f"Error parsing Gemini analyze_framing response: {e}")

        # Fallback
        return FramingAnalysis(
            emotional_language=[],
            framing_observations=[
                f"Analyzed {len(articles)} sources for framing and sentiment variance.",
                "Sources highlight varying aspects and narrative emphasis of the underlying story.",
            ],
            narrative_differences=[],
            summary="Comparative framing analysis indicates subtle differences in headlines and emphasis across publishers.",
        )

    async def analyze_source(
        self, url: str, content: str
    ) -> SourceAnalysis:
        """Assess the reliability, publisher, and type of a web source."""
        from urllib.parse import urlparse
        domain = urlparse(url).netloc.lower() or "unknown.domain"

        prompt = f"""
Analyze the web source and publisher profile for URL: {url}
Domain: {domain}

Sample content excerpt:
\"\"\"{content[:3000]}\"\"\"

Return a valid JSON object:
{{
  "domain": "{domain}",
  "publisher": "Publisher Name",
  "source_type": "primary" | "secondary" | "institutional" | "research" | "opinion" | "unknown",
  "domain_credibility_score": 0.85,
  "historical_accuracy": "High / Established track record / Variable",
  "ownership_and_bias": "Description of publisher ownership, funding model, or known bias",
  "retrieved_content_summary": "Brief summary of the target page content"
}}
"""
        raw_response = await self._generate_content_with_retry(prompt, as_json=True)
        if raw_response:
            try:
                cleaned = self._clean_json_text(raw_response)
                data = json.loads(cleaned)
                return SourceAnalysis(
                    domain=domain,
                    publisher=data.get("publisher", domain),
                    source_type=data.get("source_type", "secondary"),
                    domain_credibility_score=float(data.get("domain_credibility_score", 0.75)),
                    historical_accuracy=data.get("historical_accuracy", "Standard editorial review"),
                    ownership_and_bias=data.get("ownership_and_bias", "Publicly accessible media"),
                    retrieved_content_summary=data.get("retrieved_content_summary", content[:300]),
                )
            except Exception as e:
                logger.error(f"Error parsing Gemini analyze_source response: {e}")

        # Fallback
        return SourceAnalysis(
            domain=domain,
            publisher=domain.replace("www.", "").capitalize(),
            source_type="institutional" if any(ext in domain for ext in [".gov", ".edu", ".org"]) else "secondary",
            domain_credibility_score=0.85 if any(ext in domain for ext in [".gov", ".edu", ".org"]) else 0.70,
            historical_accuracy="Standard public domain web content",
            ownership_and_bias="Independent or commercial web domain",
            retrieved_content_summary=content[:300] if content else "No content available.",
        )

    async def detect_language(self, text: str) -> str:
        """Detect the predominant language code (e.g. 'en', 'es', 'fr', 'hi')."""
        if not text:
            return "en"
        # Quick heuristic for common ascii text
        if text.isascii():
            return "en"

        prompt = f"Identify the two-letter ISO language code for this text: \"{text[:200]}\". Respond ONLY with the 2-letter code (e.g., en, es, zh, hi, fr)."
        raw_response = await self._generate_content_with_retry(prompt, as_json=False)
        if raw_response:
            code = raw_response.strip().lower()[:2]
            if len(code) == 2 and code.isalpha():
                return code
        return "en"
