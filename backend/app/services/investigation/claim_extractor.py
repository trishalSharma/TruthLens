from typing import List, Optional
from app.services.ai.base import AIProvider, ClaimData
from app.services.ai.gemini_provider import GeminiProvider
from app.utils.logging import logger


class ClaimExtractor:
    """Extracts discrete verifiable claims from natural language text, articles, or transcripts."""

    def __init__(self, ai_provider: Optional[AIProvider] = None):
        self.ai = ai_provider or GeminiProvider()

    async def extract(self, text: str, language: str = "en", max_claims: int = 10) -> List[ClaimData]:
        """Extract atomic claims using AI provider with deduplication and limit enforcement."""
        if not text or not text.strip():
            return []

        clean_text = text.strip()
        try:
            claims = await self.ai.extract_claims(clean_text, language=language)
            # Filter and deduplicate
            seen_texts = set()
            filtered_claims: List[ClaimData] = []

            for claim in claims:
                normalized = claim.text.lower().strip()
                if normalized and normalized not in seen_texts:
                    seen_texts.add(normalized)
                    filtered_claims.append(claim)
                    if len(filtered_claims) >= max_claims:
                        break

            return filtered_claims
        except Exception as e:
            logger.error(f"Claim extraction encountered an error: {e}")
            return []
