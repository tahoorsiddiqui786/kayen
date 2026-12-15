"""Loads processed bespoke plates from the shared Asset Manifest for FastAPI queries."""

from __future__ import annotations
import json
from typing import Any
from app.core.config import settings


def load_manifest_plates() -> list[dict[str, Any]]:
    manifest_file = settings.repo_root / "src" / "generated" / "asset-manifest.json"
    if not manifest_file.exists():
        return []

    try:
        raw = json.loads(manifest_file.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return []

    assets: dict[str, Any] = raw.get("assets", {})
    plates: list[dict[str, Any]] = []
    for idx, (key, item) in enumerate(assets.items()):
        palette = item.get("colorDna", {}).get("palette", [])
        plates.append(
            {
                "id": f"fastapi-nb3-{idx}-{key.replace('/', '-')}",
                "key": key,
                "src": item.get("src", ""),
                "width": item.get("width", 1024),
                "height": item.get("height", 1024),
                "aspectRatio": item.get("aspectRatio", 1.0),
                "blurDataUrl": item.get("blurDataUrl", ""),
                "palette": palette,
                "luminance": item.get("colorDna", {}).get("luminance", "dark"),
            }
        )
    return plates
