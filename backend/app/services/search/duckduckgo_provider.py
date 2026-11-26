import asyncio
from typing import List
from duckduckgo_search import DDGS

from app.services.search.base import SearchProvider, SearchResult
from app.utils.logging import logger


class DuckDuckGoProvider(SearchProvider):
    """DuckDuckGo search provider without requiring an API key."""

    def __init__(self, timeout: int = 15):
        self.timeout = timeout

    def _sync_search(self, query: str, num_results: int) -> List[SearchResult]:
        results: List[SearchResult] = []
        try:
            with DDGS(timeout=self.timeout) as ddgs:
                ddg_results = ddgs.text(query, max_results=num_results)
                if ddg_results:
                    for item in ddg_results:
                        title = item.get("title") or "Untitled Source"
                        url = item.get("href") or item.get("url") or ""
                        body = item.get("body") or item.get("snippet") or ""
                        if url:
                            results.append(
                                SearchResult(
                                    title=title,
                                    url=url,
                                    excerpt=body,
                                    publisher=None,
                                    published_date=None,
                                )
                            )
        except Exception as e:
            logger.warning(f"DuckDuckGo search encountered an issue: {e}")
        return results

    async def search(self, query: str, num_results: int = 5) -> List[SearchResult]:
        if not query or not query.strip():
            return []
        loop = asyncio.get_running_loop()
        try:
            return await loop.run_in_executor(
                None, lambda: self._sync_search(query.strip(), num_results)
            )
        except Exception as e:
            logger.error(f"DuckDuckGo search failed for query '{query}': {e}")
            return []
