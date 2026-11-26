from datetime import datetime, timezone
from fastapi import APIRouter
from app.config import settings

router = APIRouter()


@router.get("/health", summary="Service health status")
async def get_health():
    """Retrieve operational health, AI configuration state, and active search providers."""
    return {
        "status": "healthy",
        "version": "1.0.0",
        "ai_configured": settings.is_ai_configured,
        "search_providers": settings.active_search_providers,
        "demo_mode": settings.demo_mode,
        "environment": settings.environment,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
