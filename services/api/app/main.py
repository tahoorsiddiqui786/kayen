from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.routers import ai_lab, health, moodboards, plates


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description="Heavy AI, OKLab/pgvector search, Ethics Charter moderation & Rust PyO3 backend for KAYEN.",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(health.router)
    app.include_router(plates.router)
    app.include_router(moodboards.router)
    app.include_router(ai_lab.router)
    return app


app = create_app()
