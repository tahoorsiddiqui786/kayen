---
description: Permanent engineering, creative ethics, and architecture rules for the KAYEN Omniverse repository.
---

# KAYEN Project Rules

Always follow these non-negotiable standards across every session and commit in this repository:

1. **Exact Session Continuity:** Always read `PROGRESS.md` at the start of a session to resume from the exact previous checkpoint, and update `PROGRESS.md` + `GEMINI_LEARNED.md` whenever completing a milestone.
2. **Creative Ethics Charter (Non-Negotiable):**
   - Never generate, curate, or include imagery, themes, symbols, or prompts that disrespect or hurt any religious sentiments, sacred figures, or beliefs.
   - Strictly zero nudity, sexually explicit, provocative, or obscene visuals anywhere (including `HAUTE`, `ANTIQUITY`, `/lab`, or FastAPI AI endpoints).
3. **Small-File, Reusable & Dynamic Architecture (Next.js + FastAPI):**
   - Avoid monolithic files. Keep components, routers, services, and utilities small and single-responsibility (target **~60–180 lines max** per file).
   - Reuse shared primitives (`KayenHeader`, `KayenFooter`, `ColorDnaDots`, `BespokeImage`) and drive pages dynamically from typed registries (`src/universes/data/*`).
   - Keep pure math, shaders, and canvas rendering out of React UI components (`src/lib/`, `src/shaders/`).
   - Use direct Unicode symbols (`↗`, `→`, `←`, `↻`) in JSX — never HTML5-only named entities like `&nearr;`.
4. **Bespoke Visual Craft & 60 FPS Heavy-Image Discipline:**
   - Generate logos, sculpted medallions, textures, and heavy plates via **Nano Banana 3** in paced batches (3–6 per session) → drop raw masters into git-ignored `raw-masters/` → run `npm run assets:process`.
   - Always dispose Three.js textures, geometries, materials, and renderers on unmount; use cursor/keyset pagination (never `OFFSET`) for database queries.
5. **Stack Separation:**
   - Frontend: **Next.js 16 (App Router) + TypeScript + Tailwind v4 + GSAP + Lenis + Three.js/GLSL** (`/`).
   - AI & Heavy Backend: **Python FastAPI + future Rust `PyO3`** (`services/api/`), with graceful offline fallback in Next.js so pure-frontend `npm run dev` always works.
   - Open-source MIT licensed; enterprise auth/security microservice (e.g., Java Spring Security) is deferred until auth phase.
