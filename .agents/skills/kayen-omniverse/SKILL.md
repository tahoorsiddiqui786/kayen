---
name: kayen-omniverse
description: >-
  Project workflow runbook for building, expanding, and maintaining the KAYEN Infinite
  Visual Omniverse (Next.js 16 frontend, FastAPI AI backend, Nano Banana 3 bespoke imagery,
  GLSL shaders, PRISM OKLab vault, and daily-commit session continuity). Use whenever adding
  new Universes, generating Nano Banana 3 plates, extending FastAPI/Rust PyO3 endpoints,
  or resuming daily commits in this workspace.
---

# KAYEN Omniverse — Developer & AI Agent Runbook

## 1. Resume Every Session Cleanly
1. Read `PROGRESS.md` first to confirm the exact checkpoint and queued tasks.
2. Read `ROADMAP.md` for long-term architectural stages and `GEMINI_LEARNED.md` to avoid past pitfalls.
3. Enforce `GEMINI.md` rules on every file created (strict Creative Ethics Charter + small reusable files ~60–180 lines max).

## 2. Adding a New Universe Plug-in
1. Choose the Macro-Dimension file under `src/universes/data/` (`cinema.ts`, `cosmos.ts`, `hypothetical.ts`, `earth.ts`, `speed.ts`) — or create a new dimension module and register it in `src/universes/registry.ts`.
2. Define `defaultTheme`, optional `altTheme`, `typography`, `defaultShader`, `mechanicKind` (`split-curtain` | `optical-loupe` | `glsl-stage`), and 3+ richly authored `chapters` with `paletteHint` hex codes.
3. Because `src/app/universe/[slug]/page.tsx` uses `generateStaticParams()`, every registered Universe automatically receives an SSG page, Command Palette (`Ctrl+K`) entry, Portal card, and PRISM Vault indexing.

## 3. Nano Banana 3 Bespoke Asset Workflow
1. Always verify prompts respect the **Creative Ethics Charter** (zero religious disrespect, zero nudity/obscenity).
2. Pace generation **sequentially (1 image at a time), up to 3 high-impact masters per 5-hour session** to avoid 2-second burst limits and HTTP 429 cooldowns.
3. Copy raw generated images into git-ignored `raw-masters/<folder>/<name>.jpg`.
4. Run the Sharp optimization & Color-DNA pipeline:
   ```powershell
   npm run assets:process
   ```
5. Commit only optimized AVIF/WebP plates in `public/assets/` + `src/generated/asset-manifest.json` (never commit `raw-masters/`).

## 4. Extending the FastAPI AI Backend (`services/api`)
1. Follow small-file modularity:
   - Routes in `services/api/app/routers/<feature>.py`
   - Business/AI/Rust-PyO3 logic in `services/api/app/services/<module>.py`
   - Register routers inside `services/api/app/main.py`
2. Pass all user-supplied AI prompts and metadata through `check_prompt_ethics()` in `app/services/ethics_guard.py`.
3. Bridge into Next.js via `fetchFastApi()` (`src/lib/fastapiClient.ts`) with a graceful offline fallback so open-source contributors running only `npm run dev` never hit errors.
4. Run backend locally:
   ```powershell
   cd services/api
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   uvicorn app.main:app --reload --port 8000
   ```

## 5. Verification & Daily Commit Checklist
1. Type-check Next.js: `npx tsc --noEmit`
2. Verify FastAPI syntax/imports: `python -m py_compile services/api/app/main.py`
3. Verify production Next.js SSG build: `npm run build` *(on Windows, run outside sandbox due to Turbopack NTFS junction creation for `pg` + Google Font fetch)*.
4. Update `PROGRESS.md` (next exact resume point) and `GEMINI_LEARNED.md` (new technical lessons) before committing and pushing to `origin/main`.
