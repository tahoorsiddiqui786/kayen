# KAYEN FastAPI Backend (`services/api`)

Modular Python FastAPI backend powering KAYEN's Heavy AI pipelines, perceptual OKLab color science (with native **Rust `PyO3`** drop-in acceleration), Creative Ethics guardrails, and future `pgvector` CLIP visual search & 2D-to-3D AI Depth Maps.

## Quick Start

```powershell
cd services/api
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

## Endpoints
- `GET /docs` — Interactive OpenAPI Swagger UI
- `GET /api/v1/health` — Runtime, Rust PyO3 & DB status
- `GET /api/v1/plates` — Cursor-paginated plates with OKLab hex similarity ranking
- `GET/POST /api/v1/moodboards` — Moodboard curation API with Ethics Charter validation
- `POST /api/v1/ai/color-dna` — Perceptual OKLab color-space math
- `POST /api/v1/ai/ethics-check` — KAYEN Creative Ethics Charter validator
- `GET /api/v1/ai/capabilities` — Active AI & Rust PyO3 pipeline status
