import asyncio
from typing import List
from app.config import settings
from app.services.search.base import SearchProvider, SearchResult
from app.services.search.brave_provider import BraveSearchProvider
from app.services.search.duckduckgo_provider import DuckDuckGoProvider
from app.services.search.google_news_provider import GoogleNewsProvider
from app.services.search.tavily_provider import TavilyProvider
from app.utils.logging import logger


class SearchManager:
    """Orchestrates real-time search provider queries with automatic fallback and deduplication."""

    def __init__(self):
        self.providers: List[tuple[str, SearchProvider]] = []

        # Tavily provider (if key configured)
        if settings.tavily_api_key and settings.tavily_api_key.strip():
            self.providers.append(("tavily", TavilyProvider()))

        # Brave Search provider (if key configured)
        if settings.brave_search_api_key and settings.brave_search_api_key.strip():
            self.providers.append(("brave", BraveSearchProvider()))

        # Real-time free providers (Google News RSS + DuckDuckGo News/Web)
        self.providers.append(("google_news", GoogleNewsProvider()))
        self.providers.append(("duckduckgo", DuckDuckGoProvider()))

        provider_names = [p[0] for p in self.providers]
        logger.info(f"SearchManager initialized with providers in order: {provider_names}")

    async def search(self, query: str, num_results: int = 5) -> List[SearchResult]:
        """Search across providers, combining real-time news and web results with deduplication."""
        if not query or not query.strip():
            return []

        all_results: List[SearchResult] = []

        # If a paid AI search key (Tavily/Brave) is active, try it first
        paid_providers = [(n, p) for n, p in self.providers if n in ("tavily", "brave")]
        free_providers = [(n, p) for n, p in self.providers if n not in ("tavily", "brave")]

        for name, provider in paid_providers:
            try:
                results = await provider.search(query, num_results=num_results)
                if results:
                    all_results.extend(results)
                    logger.info(
                        f"Search succeeded using provider '{name}' for query '{query[:60]}...' ({len(results)} results)"
                    )
                    break
            except Exception as e:
                logger.warning(f"Search provider '{name}' encountered error for query '{query[:60]}...': {e}")

        # If we still need results, query Google News RSS + DuckDuckGo concurrently for real-time news + web evidence
        if len(all_results) < num_results and free_providers:
            tasks = [
                provider.search(query, num_results=max(3, num_results))
                for _, provider in free_providers
            ]
            gathered = await asyncio.gather(*tasks, return_exceptions=True)
            for (name, _), outcome in zip(free_providers, gathered):
                if isinstance(outcome, Exception):
                    logger.warning(f"Search provider '{name}' failed: {outcome}")
                elif outcome:
                    logger.info(f"Search provider '{name}' returned {len(outcome)} live results for '{query[:50]}'")
                    all_results.extend(outcome)

        if not all_results:
            logger.warning(f"All search providers returned no results for query: '{query[:60]}...'")
            return []

        # Deduplicate by normalized URL and normalized title
        seen_urls = set()
        seen_titles = set()
        deduped: List[SearchResult] = []
        for res in all_results:
            clean_url = res.url.rstrip("/")
            clean_title = res.title.strip().lower()
            if clean_url not in seen_urls and clean_title not in seen_titles:
                seen_urls.add(clean_url)
                seen_titles.add(clean_title)
                deduped.append(res)
                if len(deduped) >= num_results:
                    break

        return deduped
