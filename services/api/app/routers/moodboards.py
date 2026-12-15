from datetime import datetime, timezone
from pydantic import BaseModel, Field
from fastapi import APIRouter, HTTPException
from app.services.ethics_guard import check_prompt_ethics

router = APIRouter(prefix="/api/v1/moodboards", tags=["moodboards"])

# In-memory store until PostgreSQL DATABASE_URL is attached
_MEMORY_BOARDS: list[dict] = []


class MoodboardCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=140)
    description: str | None = Field(default=None, max_length=400)
    themeId: str = Field(default="obsidian-cinema", max_length=64)
    accentColors: list[str] = Field(default_factory=list, max_length=10)


@router.get("")
async def list_moodboards():
    return {"storage": "fastapi-memory", "moodboards": _MEMORY_BOARDS[:24]}


@router.post("", status_code=201)
async def create_moodboard(payload: MoodboardCreate):
    verdict = check_prompt_ethics(f"{payload.title} {payload.description or ''}")
    if not verdict.allowed:
        raise HTTPException(status_code=422, detail=verdict.reason)

    slug = (
        "".join(c if c.isalnum() else "-" for c in payload.title.lower()).strip("-")[:60]
        or "moodboard"
    )
    record = {
        "id": len(_MEMORY_BOARDS) + 1,
        "slug": f"{slug}-{len(_MEMORY_BOARDS) + 1}",
        "title": payload.title.strip(),
        "description": payload.description,
        "themeId": payload.themeId,
        "accentColors": payload.accentColors,
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }
    _MEMORY_BOARDS.insert(0, record)
    return {"storage": "fastapi-memory", "moodboard": record}
