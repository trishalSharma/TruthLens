from abc import ABC, abstractmethod
from typing import List, Optional
from urllib.parse import urlparse
from pydantic import BaseModel, Field


class SearchResult(BaseModel):
    title: str
    url: str
    excerpt: str = ""
    publisher: Optional[str] = None
    published_date: Optional[str] = None
    domain: Optional[str] = None

    def model_post_init(self, __context) -> None:
        if not self.domain and self.url:
            try:
                self.domain = urlparse(self.url).netloc.lower()
            except Exception:
                self.domain = ""


class SearchProvider(ABC):
    """Abstract base class for search provider implementations."""

    @abstractmethod
    async def search(self, query: str, num_results: int = 5) -> List[SearchResult]:
        """Execute web search and return structured search results."""
        pass
