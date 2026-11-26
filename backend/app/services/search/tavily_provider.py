from typing import List, Optional
import httpx

from app.config import settings
from app.services.search.base import SearchProvider, SearchResult
from app.utils.logging import logger


class TavilyProvider(SearchProvider):
    """Tavily AI Search API provider."""

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or settings.tavily_api_key
        self.endpoint = "https://api.tavily.com/search"

    @property
    def is_configured(self) -> bool:
        return bool(self.api_key and self.api_key.strip())

    async def search(self, query: str, num_results: int = 5) -> List[SearchResult]:
        if not self.is_configured:
            return []

        payload = {
            "api_key": self.api_key,
            "query": query,
            "search_depth": "basic",
            "include_answer": False,
            "max_results": num_results,
        }

        try:
            async with httpx.AsyncClient(timeout=float(settings.request_timeout_seconds)) as client:
                response = await client.post(self.endpoint, json=payload)
                response.raise_for_status()
                data = response.json()

                results: List[SearchResult] = []
                for item in data.get("results", []):
                    url = item.get("url")
                    if url:
                        results.append(
                            SearchResult(
                                title=item.get("title", "Untitled Source"),
                                url=url,
                                excerpt=item.get("content", ""),
                                publisher=None,
                                published_date=item.get("published_date"),
                            )
                        )
                return results
        except Exception as e:
            logger.warning(f"Tavily search API failed for query '{query}': {e}")
            return []
