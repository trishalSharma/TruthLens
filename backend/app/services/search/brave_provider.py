from typing import List, Optional
import httpx

from app.config import settings
from app.services.search.base import SearchProvider, SearchResult
from app.utils.logging import logger


class BraveSearchProvider(SearchProvider):
    """Brave Search API integration."""

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or settings.brave_search_api_key
        self.endpoint = "https://api.search.brave.com/res/v1/web/search"

    @property
    def is_configured(self) -> bool:
        return bool(self.api_key and self.api_key.strip())

    async def search(self, query: str, num_results: int = 5) -> List[SearchResult]:
        if not self.is_configured:
            return []

        headers = {
            "Accept": "application/json",
            "X-Subscription-Token": self.api_key,
        }
        params = {
            "q": query,
            "count": min(num_results, 20),
        }

        try:
            async with httpx.AsyncClient(timeout=float(settings.request_timeout_seconds)) as client:
                response = await client.get(self.endpoint, headers=headers, params=params)
                response.raise_for_status()
                data = response.json()

                web_results = data.get("web", {}).get("results", [])
                results: List[SearchResult] = []
                for item in web_results:
                    url = item.get("url")
                    if url:
                        results.append(
                            SearchResult(
                                title=item.get("title", "Untitled Source"),
                                url=url,
                                excerpt=item.get("description", ""),
                                publisher=None,
                                published_date=item.get("page_age"),
                            )
                        )
                return results
        except Exception as e:
            logger.warning(f"Brave search API failed for query '{query}': {e}")
            return []
