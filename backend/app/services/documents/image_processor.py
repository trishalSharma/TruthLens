import asyncio
import io
import re
from typing import List, Optional
from PIL import Image
from pydantic import BaseModel
import pytesseract

from app.config import settings
from app.services.ai.gemini_provider import GeminiProvider
from app.utils.logging import logger


class ImageContent(BaseModel):
    extracted_text: str = ""
    description: str = ""
    detected_claims: List[str] = []
    error: Optional[str] = None


class ImageProcessor:
    """Processes images using OCR and Gemini multimodal visual inspection."""

    def __init__(self, ai_provider: Optional[GeminiProvider] = None):
        self.ai = ai_provider or GeminiProvider()

    def _run_tesseract_ocr(self, image: Image.Image) -> str:
        """Run standard Tesseract OCR synchronously in worker thread."""
        try:
            # Convert RGBA / P modes to RGB
            if image.mode not in ("L", "RGB"):
                image = image.convert("RGB")
            text = pytesseract.image_to_string(image)
            return text.strip()
        except pytesseract.TesseractNotFoundError:
            logger.info("Tesseract binary not installed on host PATH; continuing to multimodal.")
            return ""
        except Exception as e:
            logger.warning(f"Tesseract OCR extraction failed: {e}")
            return ""

    async def _run_gemini_multimodal(self, image: Image.Image) -> tuple[str, str, List[str]]:
        """Use Gemini multimodal vision to describe the image, extract text, and spot claims."""
        if not self.ai.is_configured:
            return "", "Visual analysis unavailable without Gemini configuration.", []

        prompt = """
You are a forensic document and image verification specialist.
Carefully inspect this image:
1. Extract ALL visible text, including headlines, social media handles, captions, numbers, and watermarks.
2. Provide a neutral, objective description of what the visual elements depict.
3. Identify 1 to 3 distinct factual assertions or claims made by or within this image.

Format your response strictly as:
[TEXT]
<Transcribed visible text here>
[/TEXT]
[DESCRIPTION]
<Visual description here>
[/DESCRIPTION]
[CLAIMS]
- <Claim 1>
- <Claim 2>
[/CLAIMS]
"""
        try:
            loop = asyncio.get_running_loop()
            response = await loop.run_in_executor(
                None,
                lambda: self.ai.model.generate_content([prompt, image]),
            )
            if response and response.text:
                resp_text = response.text

                # Parse sections
                text_match = re.search(r"\[TEXT\](.*?)\[/TEXT\]", resp_text, re.DOTALL | re.IGNORECASE)
                desc_match = re.search(r"\[DESCRIPTION\](.*?)\[/DESCRIPTION\]", resp_text, re.DOTALL | re.IGNORECASE)
                claims_match = re.search(r"\[CLAIMS\](.*?)\[/CLAIMS\]", resp_text, re.DOTALL | re.IGNORECASE)

                extracted_text = text_match.group(1).strip() if text_match else ""
                description = desc_match.group(1).strip() if desc_match else resp_text[:300].strip()

                claims = []
                if claims_match:
                    raw_claims = claims_match.group(1).strip().splitlines()
                    for c in raw_claims:
                        clean_c = re.sub(r"^[\s*\-•\d.]+", "", c).strip()
                        if clean_c:
                            claims.append(clean_c)

                return extracted_text, description, claims
        except Exception as e:
            logger.warning(f"Gemini multimodal processing failed: {e}")

        return "", "", []

    async def process_image_bytes(self, image_bytes: bytes) -> ImageContent:
        """Process an image from raw bytes, combining OCR with multimodal AI."""
        try:
            image = Image.open(io.BytesIO(image_bytes))
        except Exception as e:
            logger.error(f"Failed to open image file: {e}")
            return ImageContent(error=f"Invalid or corrupted image format: {e}")

        loop = asyncio.get_running_loop()
        ocr_text = await loop.run_in_executor(None, lambda: self._run_tesseract_ocr(image))

        mm_text, description, claims = await self._run_gemini_multimodal(image)

        # Merge extracted text, prioritizing multimodal if OCR missed text
        final_text = ocr_text
        if mm_text and len(mm_text) > len(ocr_text):
            final_text = mm_text
        elif mm_text and ocr_text:
            if ocr_text not in mm_text:
                final_text = f"{ocr_text}\n\n[Multimodal Vision Extraction]:\n{mm_text}"

        if not claims and final_text:
            # Generate fallback claims from text
            first_line = final_text.splitlines()[0][:200]
            claims = [first_line]

        return ImageContent(
            extracted_text=final_text.strip(),
            description=description or "Image processed successfully.",
            detected_claims=claims,
            error=None,
        )
