from fastapi import APIRouter, HTTPException, status
from urllib.parse import urlparse

from app.schemas.investigation import SourceAnalyzeRequest, SourceAnalyzeResponse
from app.services.ai.gemini_provider import GeminiProvider
from app.services.documents.url_fetcher import URLFetcher
from app.utils.security import is_safe_url

router = APIRouter(prefix="/source", tags=["source"])
ai_provider = GeminiProvider()
url_fetcher = URLFetcher()


@router.post("/analyze", response_model=SourceAnalyzeResponse)
async def analyze_source_profile(request: SourceAnalyzeRequest):
    """Analyze a web source's credibility profile, publisher characteristics, and content."""
    url = request.url.strip()
    if not is_safe_url(url):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="URL is blocked: forbidden local, private, or non-HTTP scheme address.",
        )

    # Fetch document content
    fetched = await url_fetcher.fetch(url)
    if fetched.fetch_error:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Unable to retrieve content from target URL: {fetched.fetch_error}",
        )

    # Analyze source metadata and bias
    analysis = await ai_provider.analyze_source(url, fetched.text_content)
    domain = urlparse(url).netloc.lower()

    return SourceAnalyzeResponse(
        url=url,
        domain=domain,
        publisher=analysis.publisher or domain,
        source_type=analysis.source_type,
        domain_credibility_score=analysis.domain_credibility_score,
        historical_accuracy=analysis.historical_accuracy,
        ownership_and_bias=analysis.ownership_and_bias,
        retrieved_content_summary=analysis.retrieved_content_summary or fetched.text_content[:300],
    )
