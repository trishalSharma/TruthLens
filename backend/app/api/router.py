from fastapi import APIRouter

from app.api.endpoints import (
    analytics,
    demo,
    files,
    health,
    investigations,
    media,
    source,
)

api_router = APIRouter()

# Mount all endpoint routers
api_router.include_router(health.router)
api_router.include_router(investigations.router)
api_router.include_router(media.router)
api_router.include_router(source.router)
api_router.include_router(files.router)
api_router.include_router(analytics.router)
api_router.include_router(demo.router)
