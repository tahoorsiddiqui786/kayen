<div align="center">

<img src="./public/assets/brand/kayen-crest-480w.webp" alt="KAYEN Sculpted Obsidian Prism Crest" width="136" />

# K A Y E N

### **The Infinite Visual Omniverse**

*Hyper-aesthetic multi-dimensional photography, cinema noir, anarchy, cosmos, 4D exoverse, hypothetical worlds, luxury craftsmanship, GPU shaders, and million-image-scale AI visual architecture.*

<br />

<img src="./public/assets/brand/portal-hero.webp" alt="KAYEN Omniverse Dimensional Gateway" width="100%" />

</div>

---

## What is KAYEN?

**KAYEN** is a living, infinite-expansion visual platform built to showcase extreme photographic and art-direction variation under one unified 60 FPS engine — where **every Dimension and Universe morphs the website's theme, color science, typography physics, WebGL shaders, and ambient soundscape**.

Instead of generic flat UI icons or static galleries, **KAYEN** crafts bespoke sculptural logos, dimension medallions, surface textures, and high-resolution imagery via **Nano Banana 3**, compiled into multi-width **AVIF/WebP + BlurDataURL + 5-Color Hex DNA**.

---

## Highlights Built So Far (Stage 0 & Stage 1)

- **14 Live Visual Themes:** *Obsidian Cinema · Abyssal Noir Blue · Cyber Acid-Neon · Jester Acid Chaos (with screen fracture pulse) · Blinding Alabaster · Spice & Dune Amber · Aerochrome Infrared · Glacial Arctic · Y3K Liquid Chrome · Multiverse Halftone Pop · Kashir Baroque Jewel · Hyperspectral Thermal · VHS Liminal Analog · Pure Exoverse Void.*
- **8 Kinetic Typography Engines:** *Photo-Inside-Text Portal Display · Brutalist Ultra-Condensed Noir · Anarchy Chaos · RGB Chromatic Tear · Luxury Razor Serif · Comic Halftone Pop · Sci-Fi Telemetry HUD · Orbital Non-Euclidean Exoverse.*
- **6-Mode Custom Three.js GLSL Shader Engine (`ShaderPlate`):**
  - Natural + Optical Liquid Glass Hover Ripple
  - Anamorphic Blockbuster Teal & Orange LUT + Horizontal Flare
  - CineStill 800T Neon-Noir Halation + 35mm Grain
  - Kodak Aerochrome Surreal Infrared
  - Voronoi Cracked-Glass Chaos Fracture
  - Spider-Verse Rotated Ben-Day Comic Halftone + Edge Ink
- **Cinema Interaction Arsenal:**
  - **100MP Optical Magnifying Loupe** (`3.2×` zoom + live reticle coordinates)
  - **Reality / Time Split-Curtain Slider** (Order ↔ Chaos, Visible ↔ Infrared, Ruins ↔ Peak Glory)
  - **Fullscreen Darkroom Cinema Theatre Lightbox** (live GLSL LUT switching, click-to-copy Color-DNA hex swatches, keyboard shortcuts `Esc`, `←/→`, `L`, `Z`)
  - **Zero-Bloat Web Audio API Engine** (theme-reactive procedural ambient soundscapes, muted by default)
  - **Standalone `/lab` Sandbox** for ongoing GPU, Rust WASM, and AI visual experiments
- **Automated Heavy-Image Pipeline (`scripts/process-assets.mjs`):** Converts `raw-masters/` into responsive AVIF & WebP variants, BlurDataURLs, and 5-color Hex DNA JSON via `sharp`.

---

## The 5 Macro-Dimensions & 14+ Plug-in Universes

| Dim | Macro-Dimension | Universes Inside | Signature Visual Vibe |
|---|---|---|---|
| **I** | **Earth, Heritage & Raw Reality** | `LENS` · `KASHIR` · `ANTIQUITY` · `MONOLITH` · `TERRA` | Aerochrome Kashmir, 100MP Pashmina macro, triple-state ruins, sacred geometry, bioluminescent abyss |
| **II** | **Speed, Machine & Couture** | `VELOCE` · `HAUTE` | Italian Rosso chiaroscuro, midnight JDM neon, thermal engines, Y3K liquid chrome couture |
| **III** | **Cinema, Mythos & Chaos** | `GOTHAM & ANARCHY` · `TITANS & MULTIVERSE` · `AUTEUR CINEMA` | Rain-soaked vigilante noir vs. toxic Jester chaos, comic halftone shatters, Dune/2049/Pastel/VHS worlds |
| **IV** | **Cosmos & Outside The Universe** | `COSMOS` · `EXOVERSE 4D` | JWST nebulae, gravitational singularities, 4D tesseract cathedrals, white holes & quantum foam |
| **V** | **Hypothetical & Dream Realities** | `WHAT-IF REALITIES` · `AETHER & DREAMCORE` | Reversed gravity, 3000 AD ancient empires, liquid-mercury seas, solid-music cathedrals, liminal poolrooms |
| **∞** | **Unification & Sandbox** | `PRISM` · `/lab` | Cross-universe Color-DNA vault, Pick-5 Moodboard Poster Studio, Rust WASM glitch & particle shatter |

---

## Tech Stack (Open-Source · Engineered for 1,000,000+ Heavy Images at 60 FPS)

- **Frontend (`/`):** Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · GSAP (ScrollTrigger, Flip) · Lenis Smooth Scroll · Three.js · Custom GLSL Shaders · Web Audio API
- **Heavy AI & API Backend (`services/api`):** Python **FastAPI** · Pydantic v2 · OKLab Color-DNA + **Ethics Charter Guardrail** · Native **Rust `PyO3`** drop-in acceleration hook *(CLIP/SigLIP `pgvector` embeddings & 2D-to-3D AI Depth Maps ready)*
- **Browser Native Compute *(Stage 3b)*:** Rust → WebAssembly (`crates/kayen-wasm`) for 100k-particle shatter & 4K pixel-sort glitching
- **Database & Cache:** PostgreSQL · Drizzle ORM · `pgvector` HNSW *(Stage 3b)* · Redis *(Stage 4)*
- **Mass Media Scale *(Stage 4)*:** Sharp *(Stage 0–1)* → Go Media Ingestion Service (`services/media-go` + `libvips` + DZI Deep-Zoom Tiler + pHash dedup) + Cloudflare R2 Zero-Egress CDN
- **License:** Open-Source **MIT** ([LICENSE](./LICENSE))

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure PostgreSQL (optional for Stage 0–1 preview; required for Stage 2+ persistence)
cp .env.example .env.local

# 3. Process any raw Nano Banana masters placed in raw-masters/
npm run assets:process

# 4. Run Next.js Frontend (works standalone with graceful FastAPI fallback!)
npm run dev

# 5. (Optional / Heavy AI) Run Modular FastAPI Backend on :8000
cd services/api
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Open:
- **`http://localhost:3000`** — KAYEN Omniverse Portal (auto-morphs random theme on refresh & every 5m!)
- **`http://localhost:3000/prism`** — PRISM Cross-Universe OKLab Color-DNA Vault & 1600×2000 Moodboard Poster Studio
- **`http://localhost:3000/universe/gotham-anarchy`** *(and 13 other `/universe/[slug]` worlds!)* — Deep SSG Universe Experiences
- **`http://localhost:3000/lab`** — Dedicated Infinite Visual Laboratory
- **`http://127.0.0.1:8000/docs`** — Interactive FastAPI Swagger / OpenAPI Docs
- **`http://localhost:3000/api/health`** · **`/api/plates`** · **`/api/moodboards`** — Runtime, FastAPI Bridge & Persistence APIs

### Database Commands (Drizzle ORM + PostgreSQL)

```bash
npm run db:push      # Push schema to PostgreSQL
npm run db:generate  # Generate SQL migration files
npm run db:studio    # Launch Drizzle Studio
```

---

## Creative Ethics & Content Charter

KAYEN follows a strict, non-negotiable creative standard across all generated artwork, curation, and future upload pipelines:
1. **Respect for All Faiths:** Zero imagery, themes, or captions that disrespect or hurt anyone's religious sentiments, sacred figures, or beliefs. Heritage and historic architecture are portrayed strictly with dignity.
2. **Zero Nudity / Obscenity:** Strictly no nude, sexually explicit, vulgar, or obscene imagery in any universe — 100% clean, tasteful, museum-grade visual craft.

---

## Project Documents & AI Agent Customizations

- **[ROADMAP.md](./ROADMAP.md)** — Full million-image-scale modular architecture & stages
- **[PROGRESS.md](./PROGRESS.md)** — Exact daily commit log & next-session resume checkpoint
- **[GEMINI_LEARNED.md](./GEMINI_LEARNED.md)** — Living AI engineering journal & technical lessons learned
- **[GEMINI.md](./GEMINI.md)** — Always-on repository coding, ethics & modular architecture rules
- **[.agents/skills/kayen-omniverse/SKILL.md](./.agents/skills/kayen-omniverse/SKILL.md)** — Official Antigravity workspace skill & developer runbook
- **[services/api/README.md](./services/api/README.md)** — FastAPI Heavy-AI backend documentation
- **[LICENSE](./LICENSE)** — MIT Open-Source License
