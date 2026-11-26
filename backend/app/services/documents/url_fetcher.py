from typing import Optional
from bs4 import BeautifulSoup
import httpx
from pydantic import BaseModel

from app.config import settings
from app.utils.logging import logger
from app.utils.security import is_safe_url


class URLContent(BaseModel):
    url: str
    title: str = ""
    text_content: str = ""
    word_count: int = 0
    fetch_error: Optional[str] = None


class URLFetcher:
    """Safely fetches and parses web article content."""

    def __init__(self, timeout: int = settings.request_timeout_seconds, max_chars: int = settings.max_article_size_chars):
        self.timeout = timeout
        self.max_chars = max_chars
        self.headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 TruthLens/1.0",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
        }

    async def fetch(self, url: str) -> URLContent:
        if not is_safe_url(url):
            return URLContent(
                url=url,
                fetch_error="URL blocked: Forbidden internal, local, or non-HTTP scheme address.",
            )

        try:
            async with httpx.AsyncClient(
                timeout=float(self.timeout),
                follow_redirects=True,
                headers=self.headers,
            ) as client:
                response = await client.get(url)
                response.raise_for_status()

                # Basic content-type validation
                content_type = response.headers.get("content-type", "").lower()
                if "text/html" not in content_type and "application/xhtml" not in content_type and "text/plain" not in content_type:
                    return URLContent(
                        url=url,
                        fetch_error=f"Unsupported content type: {content_type}",
                    )

                html_text = response.text
                if not html_text:
                    return URLContent(url=url, fetch_error="Empty response from server.")

                soup = BeautifulSoup(html_text, "lxml" if "lxml" in BeautifulSoup.__module__ else "html.parser")

                # Remove non-content elements
                for element in soup(["script", "style", "nav", "footer", "header", "aside", "noscript", "svg"]):
                    element.decompose()

                title = ""
                if soup.title and soup.title.string:
                    title = soup.title.string.strip()

                # Try main article content first
                main_article = soup.find("article") or soup.find("main") or soup.find("div", {"class": lambda c: c and any(k in c.lower() for k in ["article", "content", "story", "post"])})
                
                if main_article:
                    text_content = main_article.get_text(separator="\n", strip=True)
                else:
                    text_content = soup.get_text(separator="\n", strip=True)

                # Clean multiple empty lines
                cleaned_lines = [line.strip() for line in text_content.splitlines() if line.strip()]
                joined_text = "\n".join(cleaned_lines)

                # Enforce size limits
                if len(joined_text) > self.max_chars:
                    joined_text = joined_text[: self.max_chars] + "\n...[Content truncated]"

                words = joined_text.split()
                return URLContent(
                    url=url,
                    title=title or "Retrieved Web Document",
                    text_content=joined_text,
                    word_count=len(words),
                    fetch_error=None,
                )

        except httpx.TimeoutException:
            logger.warning(f"Timeout fetching URL {url}")
            return URLContent(url=url, fetch_error="Request timed out while connecting to the source.")
        except httpx.HTTPStatusError as e:
            logger.warning(f"HTTP error {e.response.status_code} fetching URL {url}")
            return URLContent(url=url, fetch_error=f"Server returned HTTP status {e.response.status_code}.")
        except Exception as e:
            logger.error(f"Error fetching URL {url}: {e}")
            return URLContent(url=url, fetch_error=f"Failed to fetch content: {str(e)}")
