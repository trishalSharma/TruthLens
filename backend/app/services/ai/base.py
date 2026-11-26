from abc import ABC, abstractmethod
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

from app.schemas.common import ConfidenceEnum, FindingEnum, RelationshipEnum


class ClaimData(BaseModel):
    id: str
    text: str
    category: str = Field(
        default="factual_claim",
        description="factual_claim, statistical_claim, attribution_claim, historical_claim, scientific_claim, legal_claim, opinion, prediction, question",
    )
    entities: List[str] = Field(default_factory=list)
    search_queries: List[str] = Field(default_factory=list)
    is_verifiable: bool = True
    verifiability_note: Optional[str] = None


class ClaimEvidenceItem(BaseModel):
    source_url: str
    relationship: RelationshipEnum = RelationshipEnum.PROVIDES_CONTEXT
    explanation: str
    relevance_score: float = Field(default=0.8, ge=0.0, le=1.0)


class EvaluationResult(BaseModel):
    finding: FindingEnum
    confidence: ConfidenceEnum
    explanation: str
    missing_context: Optional[str] = None
    contradictions_noted: Optional[str] = None
    evidence_evaluations: List[ClaimEvidenceItem] = Field(default_factory=list)


class SummaryData(BaseModel):
    executive_summary: str
    overall_finding: FindingEnum
    confidence_level: ConfidenceEnum
    limitations: str


class FramingAnalysis(BaseModel):
    emotional_language: List[Dict[str, Any]] = Field(default_factory=list)
    framing_observations: List[str] = Field(default_factory=list)
    narrative_differences: List[Dict[str, Any]] = Field(default_factory=list)
    summary: str


class SourceAnalysis(BaseModel):
    domain: str
    publisher: Optional[str] = None
    source_type: str = "unknown"
    domain_credibility_score: Optional[float] = None
    historical_accuracy: Optional[str] = None
    ownership_and_bias: Optional[str] = None
    retrieved_content_summary: Optional[str] = None


class AIProvider(ABC):
    """Abstract interface for generative AI services in TruthLens."""

    @abstractmethod
    async def extract_claims(
        self, content: str, language: str = "en"
    ) -> List[ClaimData]:
        """Extract verifiable claims, entities, and search queries from input content."""
        pass

    @abstractmethod
    async def evaluate_evidence(
        self, claim: ClaimData, sources: List[Dict[str, Any]]
    ) -> EvaluationResult:
        """Evaluate evidence against a claim based strictly on retrieved sources."""
        pass

    @abstractmethod
    async def generate_summary(
        self, investigation_data: Dict[str, Any]
    ) -> SummaryData:
        """Synthesize overall investigation findings, executive summary, and limitations."""
        pass

    @abstractmethod
    async def answer_followup(
        self, question: str, investigation_context: Dict[str, Any]
    ) -> str:
        """Answer a user follow-up question grounded in the investigation context."""
        pass

    @abstractmethod
    async def analyze_framing(
        self, articles: List[Dict[str, Any]]
    ) -> FramingAnalysis:
        """Analyze tone, emotional framing, and divergent perspectives across sources."""
        pass

    @abstractmethod
    async def analyze_source(
        self, url: str, content: str
    ) -> SourceAnalysis:
        """Assess the reliability, publisher, and type of a web source."""
        pass

    @abstractmethod
    async def detect_language(self, text: str) -> str:
        """Detect language of the given text."""
        pass
