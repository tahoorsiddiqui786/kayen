from fastapi import APIRouter, Query
from app.services.catalog import load_manifest_plates
from app.services.color_math import palette_match_score

router = APIRouter(prefix="/api/v1/plates", tags=["plates"])


@router.get("")
async def list_plates(
    cursor: int = Query(default=0, ge=0),
    limit: int = Query(default=18, ge=1, le=48),
    hex_color: str = Query(default="", alias="hex"),
    q: str = Query(default=""),
):
    plates = load_manifest_plates()

    if q.strip():
        needle = q.strip().lower()
        plates = [p for p in plates if needle in p["key"].lower()]

    if hex_color.strip():
        target = hex_color.strip()
        if not target.startswith("#"):
            target = f"#{target}"
        for plate in plates:
            plate["matchScore"] = palette_match_score(target, plate.get("palette", []))
        plates.sort(key=lambda p: p.get("matchScore", 0), reverse=True)

    total = len(plates)
    page = plates[cursor : cursor + limit]
    next_cursor = str(cursor + limit) if cursor + limit < total else None

    return {
        "source": "fastapi-manifest",
        "totalMatching": total,
        "limit": limit,
        "nextCursor": next_cursor,
        "items": page,
    }
