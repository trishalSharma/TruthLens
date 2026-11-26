from fastapi import APIRouter, File, HTTPException, UploadFile, status
from pydantic import BaseModel
from typing import Any, Dict, List, Optional

from app.config import settings
from app.services.documents.image_processor import ImageProcessor
from app.services.documents.pdf_processor import PDFProcessor

router = APIRouter(prefix="/files", tags=["files"])
image_processor = ImageProcessor()
pdf_processor = PDFProcessor()

ALLOWED_PDF_TYPES = {"application/pdf"}
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/bmp", "image/tiff"}


class FileUploadResponse(BaseModel):
    filename: str
    file_type: str
    size_bytes: int
    extracted_text: str
    description: Optional[str] = None
    detected_claims: List[str] = []
    metadata: Dict[str, Any] = {}


@router.post("/upload", response_model=FileUploadResponse)
async def upload_document_or_image(
    file: UploadFile = File(..., description="PDF document or image file to verify"),
):
    """Upload a PDF or image file, extract text via OCR/PyMuPDF, and detect claims."""
    content_type = file.content_type.lower() if file.content_type else ""
    filename = file.filename or "uploaded_file"

    # Read bytes and check size limit
    file_bytes = await file.read()
    file_size_bytes = len(file_bytes)
    max_bytes = settings.max_file_size_mb * 1024 * 1024

    if file_size_bytes > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Uploaded file exceeds maximum permitted size of {settings.max_file_size_mb} MB.",
        )

    # Handle PDF
    if content_type in ALLOWED_PDF_TYPES or filename.lower().endswith(".pdf"):
        pdf_res = pdf_processor.extract_text(file_bytes)
        if pdf_res.error:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=pdf_res.error,
            )

        # Detect rudimentary claims from first few lines if available
        first_lines = [l.strip() for l in pdf_res.text.splitlines() if len(l.strip()) > 20][:3]

        return FileUploadResponse(
            filename=filename,
            file_type="pdf",
            size_bytes=file_size_bytes,
            extracted_text=pdf_res.text,
            description=f"PDF document containing {pdf_res.page_count} pages.",
            detected_claims=first_lines,
            metadata=pdf_res.metadata,
        )

    # Handle Images
    elif content_type in ALLOWED_IMAGE_TYPES or any(
        filename.lower().endswith(ext) for ext in [".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tiff"]
    ):
        img_res = await image_processor.process_image_bytes(file_bytes)
        if img_res.error:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=img_res.error,
            )

        return FileUploadResponse(
            filename=filename,
            file_type="image",
            size_bytes=file_size_bytes,
            extracted_text=img_res.extracted_text,
            description=img_res.description,
            detected_claims=img_res.detected_claims,
            metadata={"format": content_type},
        )

    else:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Unsupported file type '{content_type}'. TruthLens accepts PDF documents and image files (PNG, JPEG, WebP, TIFF).",
        )
