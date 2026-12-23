"""Optional PostgreSQL connection helper for KAYEN FastAPI backend."""

from __future__ import annotations
from app.core.config import settings

try:
    import psycopg  # type: ignore[import-not-found]
    PSYCOPG_AVAILABLE = True
except ImportError:
    psycopg = None
    PSYCOPG_AVAILABLE = False


def check_db_status() -> str:
    """Returns 'connected', 'unconfigured', or 'unreachable' without crashing startup."""
    if not settings.database_url:
        return "unconfigured"
    if not PSYCOPG_AVAILABLE or psycopg is None:
        return "driver-missing"

    try:
        with psycopg.connect(settings.database_url, connect_timeout=2) as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT 1")
                cur.fetchone()
        return "connected"
    except Exception:
        return "unreachable"
