# KAYEN — The Million-Image Visual Omniverse (Living Roadmap)

**Upgraded Open-Source Scale Stack (MIT):**
- **Frontend & Motion (`/`):** Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · GSAP (ScrollTrigger, Flip) · Lenis · Three.js / Custom GLSL · Web Audio API
- **Heavy AI & API Backend (`services/api`):** Python **FastAPI** · Pydantic v2 · Creative Ethics Guardrail · Native **Rust `PyO3`** drop-in acceleration hook *(CLIP/SigLIP `pgvector` embeddings & 2D-to-3D AI Depth Maps)*
- **Browser Native Compute:** Rust → WebAssembly (`crates/kayen-wasm` — 100k-particle physics, 4K pixel-sort glitch)
- **Database & Vector AI:** PostgreSQL · Drizzle ORM · `pgvector` (HNSW CLIP semantic & OKLab color-DNA search) · Redis
- **Million-Image Media Engine:** Sharp (Stage 0–1) → **Go Media Microservice (`services/media-go` + `libvips`)** + **Cloudflare R2 Zero-Egress CDN** + **DZI 100MP Deep-Zoom Tiles**
- **Bespoke Visual Craft:** Nano Banana 3 (logos, sculpted medallions, surface textures, matched reality pairs, heavy photography)
- **Future Optional Auth/Security:** Standalone microservice (e.g., Java Spring Security issuing RS256 JWTs) — deferred until post-open-source auth stage.

---

## Creative Ethics & Content Guardrails (Non-Negotiable)
- **Respect for All Faiths:** Never generate, curate, or publish any image, theme, or caption that disrespects or hurts anyone's religious sentiments, sacred symbols, or beliefs. Heritage and sacred architecture are portrayed strictly with dignity and reverence.
- **Zero Nudity / Obscenity:** Strictly no nude, sexually explicit, vulgar, or obscene imagery in any universe (including `HAUTE` fashion editorial, `ANTIQUITY`, or `/lab`). Keep all visuals 100% tasteful, artistic, and clean.
- **Scale Moderation:** Enforce safety/NSFW filtering in the Stage 4 `services/media-go` ingestion pipeline for any future uploads or AI generations.

---

## Clean-Code & Modular Next.js Architecture Rule (Strict)
- **Small, Focused Files Only:** Avoid monolithic components or bloated files. Keep every React component, hook, shader, and utility tight and single-responsibility (target **~80–180 lines max** per file).
- **Reusable & Dynamic First:** Extract shared UI primitives (`KayenHeader`, `UniverseCard`, `ColorDnaStrip`, `ThemeConsole`, `PlateCard`, etc.) into clean feature folders (`src/components/layout/`, `src/components/ui/`, `src/components/cinema/`, `src/components/prism/`, `src/components/universe/`) and drive layouts dynamically from typed registries & data schemas instead of hardcoding JSX blocks.
- **Clean Separation of Concerns:** Keep pure math/logic in `src/lib/`, data/schemas in `src/universes/` & `src/db/`, shaders in `src/shaders/`, and thin page orchestrators in `src/app/`.

---

## Architectural Scale Rules (100 → 1,000,000+ Plates at 60 FPS)
1. **Strict Virtualization:** Max ~30–50 mounted DOM cards & ≤12 live WebGL textures at any time (`texture.dispose()` on exit).
2. **Cursor/Keyset Pagination Only:** Zero `OFFSET` queries — constant-time infinite scroll even at plate #1,000,000.
3. **Zero-Egress Media Delivery:** Local `public/assets` for Stage 0–1 brand assets; **Go Media Engine → Cloudflare R2 Edge CDN** for mass imagery.
4. **3-Tier Progressive Reveal:** Inline BlurDataURL/ThumbHash (0ms) → Responsive AVIF/WebP → 2400w / DZI Deep-Zoom Tiles.
5. **Infinite Plug-in Multiverse:** Every Universe lives under `src/universes/<slug>/` — drop a new crazy world in any daily commit.

---

## Modular Stages (Endless Daily-Commit Flow)

### Stage 0 — Foundation & Bespoke Brand DNA *(DONE — Commit `74ac39a`)*
- [x] Next.js 16 + TypeScript + Tailwind v4 + GSAP + Lenis + Three.js + Drizzle PostgreSQL + Sharp
- [x] Bespoke Nano Banana 3 Brand Crest, Omniverse Hero Panorama & Dimension II Sculpted Medallion
- [x] Automated Sharp AVIF/WebP + BlurDataURL + 5-Color DNA Pipeline (`npm run assets:process`)
- [x] 14 Visual Themes + 8 Kinetic Typography Engines + Reactive Three.js WebGL Portal

### Stage 1 — Cinema Motion, GLSL Shaders & Spatial Audio *(COMPLETED!)*
- [x] **ALL 5/5 Nano Banana 3 Dimension Sculpted Medallions LIVE** (`earth`, `veloce`, `cinema`, `exoverse`, `whatif`) + dynamic `getAssetMap()` wiring
- [x] Fullscreen Darkroom Cinema Theatre Lightbox (`CinemaLightbox`: live 6-mode GLSL shaders, click-to-copy Color-DNA, keyboard controls `Esc`/`←`/`→`/`L`/`Z`)
- [x] Custom Three.js GLSL Shaders (`ShaderPlate`: Liquid Hover Ripple, Anamorphic Teal-Orange, CineStill 800T Halation, Kodak Aerochrome IR, Voronoi Chaos Glass Fracture, Spider-Verse Comic Halftone) + 38k-Particle GPU `ParticleShatter`
- [x] Interactive Comparison & Zoom Kit (`SplitCurtain` with true pixel-aligned Reality Pairs, `OpticalLoupe` 3.2× Micro-Inspection) + `/lab` Sandbox + `SystemTelemetryBar`
- [x] Zero-Bloat Web Audio API Reactive Ambient Soundscape Controller (`AudioToggle` synced to all 14 themes)

### Stage 2 — Endless Deep Universe Drops (5 Macro-Dimensions, 14+ Universes) *(Day 3 Engine LIVE!)*
- [x] Modular `/universe/[slug]` dynamic SSG renderer (all 14 Universes pre-rendered with auto-morphing Theme/Typography, Polarity Flip, 3D `DepthDiorama`, `HorizontalRunway`, Signature Mechanic Stage, & Global `Ctrl+K` Omniverse Command Palette)
- [ ] Bespoke Nano Banana 3 Chapter Plate Drops + PostgreSQL seed/sync:
  - **Dimension III (Cinema & Chaos):** `GOTHAM & ANARCHY` · `TITANS & MULTIVERSE` · `AUTEUR CINEMA`
  - **Dimension IV (Cosmos & Beyond):** `EXOVERSE 4D (Outside the Universe)` · `COSMOS`
  - **Dimension V (Hypothetical & Dream):** `WHAT-IF REALITIES` · `AETHER & DREAMCORE`
  - **Dimension I (Earth & Craft):** `LENS` · `KASHIR` · `ANTIQUITY` · `MONOLITH` · `TERRA`
  - **Dimension II (Speed & Couture):** `VELOCE` · `HAUTE`

### Stage 3 — `PRISM` Vault, FastAPI Heavy-AI Backend & Rust (`PyO3` / `WASM`) *(Day 4–5 LIVE!)*
- [x] Upgraded PostgreSQL `plates` schema with `pHash` deduplication, perceptual OKLab coordinates (`oklab_l/a/b`), and composite `(created_at, id)` cursor-pagination indexes + `scripts/seed-db.mjs`
- [x] Cursor-paginated `/api/plates` (perceptual OKLab color ranking + dimension/universe/text search) & `/api/moodboards` REST endpoints
- [x] Launched **`/prism` Cross-Universe Color-DNA Vault** (12 signature swatches + custom hex color wheel + Portal Roulette + Masonry Grid + **"Pick 5 → 1600×2000 High-Res PNG Editorial Poster Studio"**)
- [x] Bootstrapped **Modular FastAPI Backend (`services/api`)** with OKLab engine (Rust `PyO3` drop-in hook), KAYEN Ethics Guardrail, AI Art Director Critic (`/api/v1/ai/critique`), PostgreSQL health ping (`app/db/database.py`), OpenAPI docs, resilient Next.js bridge (`fastapiClient.ts`), MIT `LICENSE`, `GEMINI.md`, & `.agents/skills/kayen-omniverse/SKILL.md`
- [x] Created & borrow-checked **`crates/kayen-core`** (Zero-dep Native Rust OKLab Color-DNA + in-place luminance pixel-sorting, `cargo check --offline --tests` verified) + launched **4 live `/lab` Experiments** (38k-Particle Photo Shatter, Real-Time Pixel-Sort & Chaos Glitch Studio with photo upload & PNG export, AI Art Director Critic, and Ethics/OKLab Console)
- [ ] Enable `pgvector` HNSW CLIP semantic embeddings + Depth Anything V2 3D maps in `services/api` once PostgreSQL is attached
- [ ] Compile `crates/kayen-core` to both Browser WASM (`wasm-pack`) & FastAPI PyO3 (`maturin develop --features python`)

### Stage 4 — Million-Image Scale (`services/media-go` + Cloudflare R2 + Redis)
- [ ] Build `services/media-go` (Go + `libvips` goroutine workers): bulk ingestion, pHash deduplication, AVIF/WebP + ThumbHash + DZI 100MP Deep-Zoom Tiler
- [ ] Integrate **Cloudflare R2** zero-egress object storage + Edge CDN + **Redis** hot feed & vector caching
- [ ] Partition PostgreSQL `plates` table for multi-million row performance
- [ ] Open `/lab` Experimental Playground (Audio-Reactive Shaders, 3D Cylinder Gallery, Live Nano Banana Studio, Kiosk Mode)
