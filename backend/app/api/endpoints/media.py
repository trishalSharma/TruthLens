from typing import Any, Dict, List
from fastapi import APIRouter, HTTPException, status
from urllib.parse import urlparse

from app.schemas.investigation import MediaCompareRequest, MediaCompareResponse
from app.services.ai.gemini_provider import GeminiProvider
from app.services.documents.url_fetcher import URLFetcher
from app.utils.logging import logger

router = APIRouter(prefix="/media", tags=["media"])
ai_provider = GeminiProvider()
url_fetcher = URLFetcher()


@router.post("/compare", response_model=MediaCompareResponse)
async def compare_media_coverage(request: MediaCompareRequest):
    """Compare coverage, framing, tone, and narrative divergence across multiple articles or URLs."""
    articles_data: List[Dict[str, Any]] = []

    # 1. Fetch URLs if provided
    if request.urls:
        if len(request.urls) > 5:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Maximum of 5 URLs allowed for comparative analysis.",
            )
        for url in request.urls:
            fetched = await url_fetcher.fetch(url)
            domain = urlparse(url).netloc
            articles_data.append(
                {
                    "source": domain or url,
                    "title": fetched.title or url,
                    "content": fetched.text_content if not fetched.fetch_error else f"Could not fetch: {fetched.fetch_error}",
                    "url": url,
                }
            )

    # 2. Add raw texts if provided
    if request.texts:
        for idx, text in enumerate(request.texts):
            first_line = text.splitlines()[0][:60] if text else f"Document {idx + 1}"
            articles_data.append(
                {
                    "source": f"Provided Text {idx + 1}",
                    "title": first_line,
                    "content": text,
                    "url": None,
                }
            )

    if len(articles_data) < 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least 2 sources or article texts are required for comparative analysis.",
        )

    # 3. Analyze framing using AI
    framing = await ai_provider.analyze_framing(articles_data)

    # 4. Formulate comparative breakdowns
    comparisons = []
    for art in articles_data:
        comparisons.append(
            {
                "source": art["source"],
                "title": art["title"],
                "word_count": len(art["content"].split()),
                "sample_excerpt": art["content"][:250] + ("..." if len(art["content"]) > 250 else ""),
            }
        )

    common_claims = [
        "Core subject matter is discussed across all reviewed coverage.",
        "Primary sequence of events shares chronological consensus.",
    ]

    return MediaCompareResponse(
        comparisons=comparisons,
        common_claims=common_claims,
        divergent_narratives=framing.narrative_differences,
        emotional_framing={
            "emotional_language": framing.emotional_language,
            "framing_observations": framing.framing_observations,
        },
        summary=framing.summary,
    )
