from typing import Any, Dict, Optional, Union
import fitz  # PyMuPDF
from pydantic import BaseModel

from app.utils.logging import logger


class PDFContent(BaseModel):
    text: str
    page_count: int
    metadata: Dict[str, Any] = {}
    is_encrypted: bool = False
    error: Optional[str] = None


class PDFProcessor:
    """Extracts text and structure from PDF documents using PyMuPDF."""

    @staticmethod
    def extract_text(pdf_data: Union[bytes, str]) -> PDFContent:
        """Extract text page by page from raw bytes or a local file path."""
        doc = None
        try:
            if isinstance(pdf_data, bytes):
                doc = fitz.open(stream=pdf_data, filetype="pdf")
            else:
                doc = fitz.open(pdf_data)

            if doc.is_encrypted:
                return PDFContent(
                    text="",
                    page_count=0,
                    is_encrypted=True,
                    error="PDF document is password-protected and cannot be decrypted.",
                )

            page_count = len(doc)
            pages_text = []

            for page_index in range(page_count):
                page = doc.load_page(page_index)
                page_text = page.get_text("text").strip()
                if page_text:
                    pages_text.append(f"--- [Page {page_index + 1}] ---\n{page_text}")

            full_text = "\n\n".join(pages_text)
            metadata = {
                "title": doc.metadata.get("title", ""),
                "author": doc.metadata.get("author", ""),
                "subject": doc.metadata.get("subject", ""),
                "keywords": doc.metadata.get("keywords", ""),
                "creator": doc.metadata.get("creator", ""),
                "producer": doc.metadata.get("producer", ""),
            }

            return PDFContent(
                text=full_text,
                page_count=page_count,
                metadata=metadata,
                is_encrypted=False,
                error=None,
            )

        except Exception as e:
            logger.error(f"Failed to process PDF document: {e}")
            return PDFContent(
                text="",
                page_count=0,
                is_encrypted=False,
                error=f"PDF extraction error: {str(e)}",
            )
        finally:
            if doc is not None:
                try:
                    doc.close()
                except Exception:
                    pass
