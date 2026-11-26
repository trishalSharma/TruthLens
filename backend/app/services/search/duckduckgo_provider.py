import asyncio
from typing import List
from duckduckgo_search import DDGS

from app.services.search.base import SearchProvider, SearchResult
from app.utils.logging import logger


class DuckDuckGoProvider(SearchProvider):
    """DuckDuckGo web & news search provider without requiring an API key."""

    def __init__(self, timeout: int = 15):
        self.timeout = timeout

    def _sync_search(self, query: str, num_results: int) -> List[SearchResult]:
        results: List[SearchResult] = []
        seen_urls = set()

        try:
            with DDGS(timeout=self.timeout) as ddgs:
                # 1. Try DuckDuckGo News first for fresh journalism/news coverage
                try:
                    news_results = ddgs.news(query, max_results=max(2, num_results // 2 + 1))
                    if news_results:
                        for item in news_results:
                            title = item.get("title") or "Untitled News Source"
                            url = item.get("url") or item.get("href") or ""
                            body = item.get("body") or item.get("excerpt") or ""
                            publisher = item.get("source") or None
                            pub_date = item.get("date") or None
                            if url and url not in seen_urls:
                                seen_urls.add(url)
                                results.append(
                                    SearchResult(
                                        title=title,
                                        url=url,
                                        excerpt=body,
                                        publisher=publisher,
                                        published_date=pub_date,
                                    )
                                )
                except Exception as news_err:
                    logger.debug(f"DuckDuckGo news search skipped/failed: {news_err}")

                # 2. Supplement with DuckDuckGo Web Search for broader reference/fact-check sources
                remaining = max(2, num_results - len(results))
                ddg_results = ddgs.text(query, max_results=remaining + 2)
                if ddg_results:
                    for item in ddg_results:
                        title = item.get("title") or "Untitled Source"
                        url = item.get("href") or item.get("url") or ""
                        body = item.get("body") or item.get("snippet") or ""
                        if url and url not in seen_urls:
                            seen_urls.add(url)
                            results.append(
                                SearchResult(
                                    title=title,
                                    url=url,
                                    excerpt=body,
                                    publisher=None,
                                    published_date=None,
                                )
                            )
                            if len(results) >= num_results:
                                break
        except Exception as e:
            logger.warning(f"DuckDuckGo search encountered an issue: {e}")

        return results[:num_results]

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
