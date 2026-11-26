from datetime import datetime, timezone
from enum import Enum
from typing import Generic, List, Optional, TypeVar
from pydantic import BaseModel, ConfigDict, Field

T = TypeVar("T")


class FindingEnum(str, Enum):
    SUPPORTED = "SUPPORTED"
    PARTIALLY_SUPPORTED = "PARTIALLY_SUPPORTED"
    CONTRADICTED = "CONTRADICTED"
    MISLEADING = "MISLEADING"
    UNVERIFIED = "UNVERIFIED"
    OPINION_OR_UNVERIFIABLE = "OPINION_OR_UNVERIFIABLE"


class ConfidenceEnum(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class InvestigationModeEnum(str, Enum):
    QUICK_SCAN = "quick_scan"
    DEEP = "deep"


class InputTypeEnum(str, Enum):
    TEXT_CLAIM = "text_claim"
    NEWS_HEADLINE = "news_headline"
    ARTICLE = "article"
    URL = "url"
    SOCIAL_POST = "social_post"
    IMAGE = "image"
    PDF = "pdf"


class SourceTypeEnum(str, Enum):
    PRIMARY = "primary"
    SECONDARY = "secondary"
    INSTITUTIONAL = "institutional"
    RESEARCH = "research"
    OPINION = "opinion"
    UNKNOWN = "unknown"


class RelationshipEnum(str, Enum):
    SUPPORTS = "supports"
    CONTRADICTS = "contradicts"
    PROVIDES_CONTEXT = "provides_context"


class PaginationParams(BaseModel):
    page: int = Field(default=1, ge=1, description="Page number, 1-indexed")
    limit: int = Field(default=20, ge=1, le=100, description="Items per page")


class PaginatedResponse(BaseModel, Generic[T]):
    items: List[T]
    total: int
    page: int
    limit: int
    total_pages: int

    model_config = ConfigDict(from_attributes=True)


class ErrorResponse(BaseModel):
    detail: str
    code: Optional[str] = "ERROR"
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class SuccessResponse(BaseModel):
    success: bool = True
    message: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
