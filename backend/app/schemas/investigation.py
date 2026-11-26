from datetime import datetime
import json
from typing import Any, Dict, List, Optional, Union
from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.common import (
    ConfidenceEnum,
    FindingEnum,
    InputTypeEnum,
    InvestigationModeEnum,
    RelationshipEnum,
    SourceTypeEnum,
)


# --- Request Models ---

class QuickScanRequest(BaseModel):
    text: str = Field(..., min_length=3, max_length=5000, description="The text claim to verify quickly")
    session_id: Optional[str] = Field(default=None, description="Optional client session identifier")


class DeepInvestigationRequest(BaseModel):
    content: Optional[str] = Field(default=None, max_length=100000, description="Article or text content")
    input_type: InputTypeEnum = Field(default=InputTypeEnum.TEXT_CLAIM, description="Type of source input")
    url: Optional[str] = Field(default=None, description="URL of article or page to investigate")
    session_id: Optional[str] = Field(default=None, description="Optional client session identifier")
    language: str = Field(default="en", description="Target language code")


class FollowUpRequest(BaseModel):
    question: str = Field(..., min_length=2, max_length=1000, description="Follow-up question about the investigation")


class MediaCompareRequest(BaseModel):
    urls: Optional[List[str]] = Field(default=None, description="List of 2-5 URLs covering the same topic")
    texts: Optional[List[str]] = Field(default=None, description="List of 2-5 article texts to compare")


class SourceAnalyzeRequest(BaseModel):
    url: str = Field(..., description="Target source URL to analyze")


# --- Response Models ---

class SourceSchema(BaseModel):
    id: str
    title: str
    publisher: Optional[str] = None
    url: str
    published_at: Optional[datetime] = None
    retrieved_at: datetime
    source_type: SourceTypeEnum = SourceTypeEnum.UNKNOWN
    excerpt: Optional[str] = None
    domain: str
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class ClaimEvidenceSchema(BaseModel):
    id: str
    claim_id: str
    source_id: str
    relationship: RelationshipEnum
    explanation: Optional[str] = None
    relevance_score: Optional[float] = None
    created_at: Optional[datetime] = None
    source: Optional[SourceSchema] = None

    model_config = ConfigDict(from_attributes=True)


class ClaimSchema(BaseModel):
    id: str
    investigation_id: str
    text: str
    category: str
    finding: Optional[FindingEnum] = None
    explanation: Optional[str] = None
    confidence: Optional[ConfidenceEnum] = None
    entities: Optional[List[str]] = None
    search_queries: Optional[List[str]] = None
    is_verifiable: bool = True
    created_at: Optional[datetime] = None
    evidence_links: List[ClaimEvidenceSchema] = []

    model_config = ConfigDict(from_attributes=True)

    @field_validator("entities", "search_queries", mode="before")
    @classmethod
    def parse_json_fields(cls, v: Any) -> Optional[List[str]]:
        if isinstance(v, str):
            try:
                parsed = json.loads(v)
                if isinstance(parsed, list):
                    return [str(item) for item in parsed]
                return [str(parsed)]
            except Exception:
                return [v]
        return v


class TimelineEventSchema(BaseModel):
    id: str
    investigation_id: str
    event_date: Optional[str] = None
    event_date_confidence: str = "approximate"
    event_description: str
    source_id: Optional[str] = None
    claim_id: Optional[str] = None
    created_at: Optional[datetime] = None
    source: Optional[SourceSchema] = None

    model_config = ConfigDict(from_attributes=True)


class FollowUpResponse(BaseModel):
    id: str
    question: str
    answer: Optional[str] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class InvestigationSummarySchema(BaseModel):
    id: str
    session_id: str
    title: str
    input_type: str
    investigation_mode: str
    overall_finding: Optional[str] = None
    confidence_level: Optional[str] = None
    status: str
    is_demo: bool = False
    created_at: datetime
    updated_at: datetime
    claims_count: int = 0
    sources_count: int = 0

    model_config = ConfigDict(from_attributes=True)


class InvestigationDetailSchema(BaseModel):
    id: str
    session_id: str
    title: str
    input_type: str
    original_input: str
    language: str
    investigation_mode: str
    overall_finding: Optional[str] = None
    confidence_level: Optional[str] = None
    executive_summary: Optional[str] = None
    limitations: Optional[str] = None
    status: str
    error_message: Optional[str] = None
    is_demo: bool = False
    created_at: datetime
    updated_at: datetime
    claims: List[ClaimSchema] = []
    timeline_events: List[TimelineEventSchema] = []
    follow_ups: List[FollowUpResponse] = []

    model_config = ConfigDict(from_attributes=True)


# --- Graph Models ---

class GraphNodeSchema(BaseModel):
    id: str
    label: str
    node_type: str = Field(..., description="'investigation', 'claim', or 'source'")
    metadata: Optional[Dict[str, Any]] = None


class GraphEdgeSchema(BaseModel):
    id: str
    source: str
    target: str
    relationship: str
    label: Optional[str] = None
    weight: Optional[float] = None


class GraphDataSchema(BaseModel):
    nodes: List[GraphNodeSchema]
    edges: List[GraphEdgeSchema]


# --- Media & Source Analysis Models ---

class MediaCompareResponse(BaseModel):
    comparisons: List[Dict[str, Any]]
    common_claims: List[str]
    divergent_narratives: List[Dict[str, Any]]
    emotional_framing: Dict[str, Any]
    summary: str


class SourceAnalyzeResponse(BaseModel):
    url: str
    domain: str
    publisher: Optional[str] = None
    source_type: str = "unknown"
    domain_credibility_score: Optional[float] = None
    historical_accuracy: Optional[str] = None
    ownership_and_bias: Optional[str] = None
    retrieved_content_summary: Optional[str] = None


# --- Analytics & Demo Models ---

class AnalyticsSchema(BaseModel):
    total_investigations: int
    completed_investigations: int
    total_claims: int
    findings_breakdown: Dict[str, int]
    confidence_breakdown: Dict[str, int]
    average_claims_per_investigation: float
    top_domains: List[Dict[str, Any]]


class DemoCaseSchema(BaseModel):
    id: str
    title: str
    category: str
    description: str
    sample_input: str
    expected_finding: str
    expected_confidence: str
    detail: Optional[InvestigationDetailSchema] = None
