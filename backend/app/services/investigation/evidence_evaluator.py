from typing import Any, Dict, List, Optional
from app.services.ai.base import AIProvider, ClaimData, EvaluationResult
from app.services.ai.gemini_provider import GeminiProvider
from app.services.search.base import SearchResult
from app.utils.logging import logger


class EvidenceEvaluator:
    """Evaluates corroborating and contradicting evidence against extracted claims."""

    def __init__(self, ai_provider: Optional[AIProvider] = None):
        self.ai = ai_provider or GeminiProvider()

    async def evaluate(
        self, claim: ClaimData, search_results: List[SearchResult]
    ) -> EvaluationResult:
        """Evaluate a claim strictly against the retrieved search results."""
        sources_payload: List[Dict[str, Any]] = [
            {
                "url": res.url,
                "title": res.title,
                "publisher": res.publisher or res.domain,
                "excerpt": res.excerpt,
                "domain": res.domain,
            }
            for res in search_results
        ]

        try:
            return await self.ai.evaluate_evidence(claim, sources_payload)
        except Exception as e:
            logger.error(f"Evidence evaluation failed for claim '{claim.text[:50]}': {e}")
            from app.schemas.common import ConfidenceEnum, FindingEnum
            return EvaluationResult(
                finding=FindingEnum.UNVERIFIED,
                confidence=ConfidenceEnum.LOW,
                explanation="Evaluation error occurred while analyzing sources.",
                missing_context=None,
                contradictions_noted=None,
                evidence_evaluations=[],
            )
