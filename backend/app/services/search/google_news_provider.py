from email.utils import parsedate_to_datetime
import re
from typing import List, Optional
from urllib.parse import quote_plus
import xml.etree.ElementTree as ET

from bs4 import BeautifulSoup
import httpx

from app.services.search.base import SearchProvider, SearchResult
from app.utils.logging import logger


class GoogleNewsProvider(SearchProvider):
    """Real-time news search provider using Google News RSS feeds (no API key required)."""

    RSS_URL = "https://news.google.com/rss/search?q={query}&hl=en-US&gl=US&ceid=US:en"

    def __init__(self, timeout: int = 12):
        self.timeout = timeout
        self.headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
            "Accept": "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
        }

    def _clean_html(self, raw_html: Optional[str]) -> str:
        if not raw_html:
            return ""
        soup = BeautifulSoup(raw_html, "html.parser")
        text = soup.get_text(separator=" ", strip=True)
        return re.sub(r"\s+", " ", text).strip()

    async def search(self, query: str, num_results: int = 5) -> List[SearchResult]:
        if not query or not query.strip():
            return []

        encoded_query = quote_plus(query.strip())
        url = self.RSS_URL.format(query=encoded_query)
        results: List[SearchResult] = []

        try:
            async with httpx.AsyncClient(
                timeout=float(self.timeout),
                follow_redirects=True,
                headers=self.headers,
            ) as client:
                response = await client.get(url)
                response.raise_for_status()

            root = ET.fromstring(response.text)
            items = root.findall(".//item")

            for item in items[: num_results * 2]:
                raw_title = (item.findtext("title") or "").strip()
                link = (item.findtext("link") or "").strip()
                pub_date_raw = (item.findtext("pubDate") or "").strip()
                description = self._clean_html(item.findtext("description"))

                source_el = item.find("source")
                publisher = source_el.text.strip() if source_el is not None and source_el.text else None
                source_url = source_el.attrib.get("url") if source_el is not None else None

                # Strip trailing " - Publisher" from Google News title if present
                title = raw_title
                if publisher and raw_title.endswith(f" - {publisher}"):
                    title = raw_title[: -len(f" - {publisher}")].strip()

                published_date = None
                if pub_date_raw:
                    try:
                        published_date = parsedate_to_datetime(pub_date_raw).isoformat()
                    except Exception:
                        published_date = pub_date_raw

                excerpt = description
                if not excerpt or excerpt == raw_title:
                    excerpt = f"Reported by {publisher or 'news outlet'}"
                    if pub_date_raw:
                        excerpt += f" on {pub_date_raw}"
                    excerpt += f": {title}"

                domain = None
                if source_url:
                    from urllib.parse import urlparse
                    domain = urlparse(source_url).netloc.replace("www.", "")
                elif publisher:
                    domain = publisher.lower().replace(" ", "") + ".news"

                if link and title:
                    results.append(
                        SearchResult(
                            title=title,
                            url=link,
                            excerpt=excerpt[:600],
                            publisher=publisher,
                            published_date=published_date,
                            domain=domain or "news.google.com",
                        )
                    )
                    if len(results) >= num_results:
                        break

        except Exception as e:
            logger.warning(f"Google News RSS search failed for '{query[:60]}': {e}")

        return results
