from pydantic import BaseModel, Field
from fastapi import APIRouter
from app.services.color_math import RUST_ACCEL, hex_to_oklab, palette_match_score
from app.services.ethics_guard import check_prompt_ethics

router = APIRouter(prefix="/api/v1/ai", tags=["ai-lab"])


class ColorCompareRequest(BaseModel):
    target_hex: str = Field(..., min_length=3, max_length=7)
    palette: list[str] = Field(..., min_length=1, max_length=16)


class EthicsCheckRequest(BaseModel):
    prompt: str = Field(..., min_length=1, max_length=1000)


@router.post("/color-dna")
async def analyze_color_dna(payload: ColorCompareRequest):
    l_val, a_val, b_val = hex_to_oklab(payload.target_hex)
    return {
        "engine": "rust-pyo3" if RUST_ACCEL else "python-oklab",
        "oklab": {"l": round(l_val, 5), "a": round(a_val, 5), "b": round(b_val, 5)},
        "matchScore": palette_match_score(payload.target_hex, payload.palette),
    }


@router.post("/ethics-check")
async def verify_prompt_ethics(payload: EthicsCheckRequest):
    verdict = check_prompt_ethics(payload.prompt)
    return {"allowed": verdict.allowed, "reason": verdict.reason}


@router.get("/capabilities")
async def ai_capabilities():
    return {
        "rust_pyo3": RUST_ACCEL,
        "pipelines": {
            "oklab_color_dna": "active",
            "ethics_guardrail": "active",
            "clip_pgvector_embeddings": "ready-for-stage-3b",
            "depth_anything_3d_maps": "ready-for-stage-3b",
            "nano_banana_live_studio": "ready-for-gemini-key",
        },
    }
