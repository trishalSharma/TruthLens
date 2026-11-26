from typing import List, Tuple
from app.schemas.common import ConfidenceEnum, FindingEnum
from app.services.ai.base import EvaluationResult


class InvestigationClassifier:
    """Synthesizes multiple claim evaluations into an overall investigation classification."""

    @staticmethod
    def aggregate_findings(
        evaluations: List[EvaluationResult],
    ) -> Tuple[FindingEnum, ConfidenceEnum]:
        """Compute the overall finding and confidence from individual claim evaluations."""
        if not evaluations:
            return FindingEnum.UNVERIFIED, ConfidenceEnum.LOW

        findings = [ev.finding for ev in evaluations]
        confidences = [ev.confidence for ev in evaluations]

        # Overall verdict synthesis logic
        if any(f == FindingEnum.CONTRADICTED for f in findings):
            overall = FindingEnum.CONTRADICTED
        elif any(f == FindingEnum.MISLEADING for f in findings):
            overall = FindingEnum.MISLEADING
        elif any(f == FindingEnum.PARTIALLY_SUPPORTED for f in findings):
            overall = FindingEnum.PARTIALLY_SUPPORTED
        elif all(f == FindingEnum.SUPPORTED for f in findings):
            overall = FindingEnum.SUPPORTED
        elif all(f == FindingEnum.OPINION_OR_UNVERIFIABLE for f in findings):
            overall = FindingEnum.OPINION_OR_UNVERIFIABLE
        else:
            overall = FindingEnum.UNVERIFIED

        # Confidence synthesis
        if any(c == ConfidenceEnum.HIGH for c in confidences):
            overall_conf = ConfidenceEnum.HIGH
        elif any(c == ConfidenceEnum.MEDIUM for c in confidences):
            overall_conf = ConfidenceEnum.MEDIUM
        else:
            overall_conf = ConfidenceEnum.LOW

        return overall, overall_conf
