import platform
from datetime import datetime, timezone
from fastapi import APIRouter
from app.core.config import settings
from app.db.database import check_db_status
from app.services.color_math import RUST_ACCEL

router = APIRouter(prefix="/api/v1", tags=["health"])


@router.get("/health")
async def health_check():
    return {
        "brand": "KAYEN",
        "service": settings.app_name,
        "version": settings.app_version,
        "runtime": f"Python {platform.python_version()}",
        "rust_pyo3": "active" if RUST_ACCEL else "python-fallback",
        "database": check_db_status(),
        "ai_studio": "configured" if bool(settings.gemini_api_key) else "ready-for-key",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
