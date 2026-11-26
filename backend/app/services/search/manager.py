from typing import List, Optional
from app.config import settings
from app.services.search.base import SearchProvider, SearchResult
from app.services.search.brave_provider import BraveSearchProvider
from app.services.search.duckduckgo_provider import DuckDuckGoProvider
from app.services.search.tavily_provider import TavilyProvider
from app.utils.logging import logger


class SearchManager:
    """Orchestrates search provider queries with automatic fallback and deduplication."""

    def __init__(self):
        self.providers: List[tuple[str, SearchProvider]] = []

        # Tavily provider (if key configured)
        if settings.tavily_api_key and settings.tavily_api_key.strip():
            self.providers.append(("tavily", TavilyProvider()))

        # Brave Search provider (if key configured)
        if settings.brave_search_api_key and settings.brave_search_api_key.strip():
            self.providers.append(("brave", BraveSearchProvider()))

        # DuckDuckGo as fallback / primary free provider
        self.providers.append(("duckduckgo", DuckDuckGoProvider()))

        provider_names = [p[0] for p in self.providers]
        logger.info(f"SearchManager initialized with providers in order: {provider_names}")

    async def search(self, query: str, num_results: int = 5) -> List[SearchResult]:
        """Search across providers in priority order, returning deduplicated results."""
        if not query or not query.strip():
            return []

        all_results: List[SearchResult] = []
        used_provider: Optional[str] = None

        for name, provider in self.providers:
            try:
                results = await provider.search(query, num_results=num_results)
                if results:
                    used_provider = name
                    all_results.extend(results)
                    logger.info(
                        f"Search succeeded using provider '{name}' for query '{query[:60]}...' ({len(results)} results)"
                    )
                    break
            except Exception as e:
                logger.warning(f"Search provider '{name}' encountered error for query '{query[:60]}...': {e}")
                continue

        if not all_results:
            logger.warning(f"All search providers returned no results for query: '{query[:60]}...'")
            return []

        # Deduplicate by URL normalized
        seen_urls = set()
        deduped: List[SearchResult] = []
        for res in all_results:
            clean_url = res.url.rstrip("/")
            if clean_url not in seen_urls:
                seen_urls.add(clean_url)
                deduped.append(res)
                if len(deduped) >= num_results:
                    break

        return deduped
