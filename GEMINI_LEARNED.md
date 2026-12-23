# GEMINI_LEARNED.md — Engineering Journal & Living AI Learnings

> A living technical notebook maintained by Gemini throughout the **KAYEN** build. Every session logs real bugs solved, visual/shader techniques mastered, architectural insights, and art-direction discoveries so each daily commit compounds in quality.

---

## Session 1–2 Learnings (Days 1 & 2 — Commits `74ac39a` → `144bbbe`)

### 1. Next.js 16 (Turbopack) on Windows + Native Server Packages (`pg`)
- **What Happened:** Running `next build` (Next.js 16.5.1 Turbopack default) inside a restricted Windows sandbox threw `TurbopackInternalError: failed to create junction point ... .next/node_modules/pg-* (Access is denied, os error 5)`.
- **What I Learned:** Turbopack creates Windows NTFS junction points inside `.next/node_modules/` for external server packages like `pg`, and `next/font/google` fetches Google Fonts over the network at build time.
- **Takeaway:** Always verify TypeScript offline first (`npx tsc --noEmit`), and run production `next build` with full filesystem/network permissions on Windows.

### 2. Automated Heavy-Image Pipeline (`sharp` + Color-DNA Extraction)
- **What I Learned:** Raw AI-generated 1024px–1344px+ masters shouldn't be committed directly into Git or served raw. By building `scripts/process-assets.mjs` with `sharp`:
  - Every raw file in git-ignored `raw-masters/` compiles into multi-width **AVIF** (`quality: 68`) + **WebP** (`quality: 86`) variants (`480w`, `960w`, `1600w`, `2400w` without upscaling).
  - Generating a tiny `20px` WebP base64 `blurDataUrl` eliminates Cumulative Layout Shift (CLS) on heavy dark galleries.
  - **Color-DNA Quantization Insight:** Naive pixel frequency picks only dark greys/blacks on moody dark imagery (`#030303`). Weighting quantized buckets by saturation (`count * (1 + sat * 1.35)`) with a minimum Euclidean RGB distance (`44`) surfaces genuine visual accents (like molten gold `#DDBC9C` and cosmic cyan `#3D627C` on `portal-hero`) alongside deep blacks.
  - **Future Scale Upgrade:** For Stage 3–4 (millions of images), migrate color-DNA math from RGB distance to perceptual **OKLab vectors** stored in `pgvector` HNSW indexes.

### 3. GPU-Accelerated GLSL Shaders (`ShaderPlate.tsx`)
- **Aspect-Ratio Cover Mapping in GLSL:** Standard UV coordinates stretch non-square textures onto arbitrary containers. Computing a `coverUv(vUv, uResolution, uTexSize)` transform directly inside the fragment shader mimics CSS `object-fit: cover` cleanly on GPU.
- **6 Distinct Cinematic Looks in One Pass:**
  - *Liquid Ripple:* Radial sine wave attenuated by exponential falloff `exp(-dist * 5.2)` driven by smooth-lerped pointer coordinates.
  - *Anamorphic Teal-Orange:* Luminance-blended shadow/highlight split + horizontal Gaussian-style flare aligned to pointer Y (`exp(-abs(vUv.y - uMouse.y) * 32.0)`).
  - *CineStill 800T Halation:* Multi-tap highlight sampling pushing bright areas into red-orange bloom + animated hash film grain.
  - *Voronoi Chaos Glass Fracture:* 3×3 cell-neighborhood Voronoi distance difference (`secondDist - minDist`) creates sharp glowing glass shard cracks + per-cell UV displacement + amplified RGB chromatic split.
  - *Spider-Verse Halftone Pop:* Rotated Ben-Day dot screen (`0.52 rad`) + finite-difference luminance edge detection for graphic-novel ink outlines.
- **Million-Image Memory Rule:** Always guard async `TextureLoader` callbacks with a `disposed` boolean so fast route switches never leak unmounted GPU textures, and explicitly call `texture.dispose()`, `geometry.dispose()`, `material.dispose()`, and `renderer.dispose()` on unmount.

### 4. Dynamic Multi-Theme & Kinetic Typography Choreography
- **What I Learned:** Switching 14 radically different visual polarities (from pitch obsidian to blinding alabaster white, VHS CRT scanlines, Comic Halftone dots, and Jester Acid Chaos) stays lag-free when driven by CSS custom properties (`--k-bg`, `--k-accent`, etc.) on `<html>` + a live Three.js `Color.lerp()` loop in `OmniverseCanvas.tsx`.
- **Lenis + GSAP Sync:** Driving `lenis.raf()` directly inside `gsap.ticker` with `gsap.ticker.lagSmoothing(0)` keeps ScrollTrigger pinning and scroll-velocity CSS variables (`--scroll-velocity`) locked to the exact same animation frame.

### 5. Zero-Bloat Procedural Web Audio API
- **What I Learned:** Loading large ambient MP3 loops bloats page payloads. A dual-oscillator harmonic drone + filtered brown-ish noise generator + slow breathing LFO built directly with native `AudioContext` weighs ~3KB of TypeScript, uses zero bandwidth, respects browser autoplay policies (starts muted), and smoothly morphs frequencies (`setTargetAtTime`) whenever the user switches between any of the 14 themes.

### 6. Nano Banana 3 Art Direction & Quota Pacing
- **What Worked Best:** Specifying concrete optical physics (`Hasselblad X2D 100MP`, `IMAX 70mm anamorphic`, `105mm focus-stacked macro`), pitch-black `#050507` studio void backgrounds for sculpted medallions, and `"zero text"` yields clean museum-grade logos and emblems that blend naturally into dark UIs.
- **Quota Lesson:** Generating 7 high-res images in rapid parallel burst hit HTTP `429 RESOURCE_EXHAUSTED` (~5h cooldown) after 3 masters.
- **Better Daily Rhythm:** Pace Nano Banana 3 batches to **3–6 focused masters per session** (e.g., 1 chapter + 1 medallion drop per day) so daily commits stay steady without quota stalls.

### 7. Architecture Lessons for Million-Image Scale
- Never use `OFFSET` pagination in PostgreSQL at 1M+ rows — always use indexed cursor/keyset pagination `(created_at, id)`.
- Keep Git lean: brand assets in Git, mass imagery in **Cloudflare R2** (\$0 egress) fed by a concurrent **Go (`libvips`) Media Service** with pHash deduplication and DZI pyramidal tiles for 100MP deep zoom.
- **Rust → WebAssembly (`crates/kayen-wasm`)** beats Go for browser-side compute (100KB vs 2–10MB binaries), making it ideal for 100k-particle photo shatter and real-time 4K pixel-sort glitching inside `/lab`.

### 8. Creative Ethics & Respectful Direction
- Baked strict **Zero Religious Disrespect** and **Zero Nudity / Obscenity** guardrails permanently into `ROADMAP.md`, `PROGRESS.md`, and future Stage 4 automated moderation pipelines — keeping every visual universe dignified, inclusive, and museum-grade.

---

## Session 3 Learnings (Day 3 — Stage 2 Modular 14-Universe Engine & Command Palette)

### 9. Static Generation (`generateStaticParams`) Across Multi-Theme Client Universes
- **What I Learned:** Pre-rendering all 14 `/universe/[slug]` routes at build time via `generateStaticParams` makes switching between universes (e.g., *Gotham & Anarchy* → *Exoverse 4D* → *Kashir Loom*) feel instant like a native app while still giving every universe custom SEO `<title>` and `<meta description>` via async `generateMetadata`.
- **Theme-Sync Pattern:** Passing the server-resolved `UniverseDefinition` into `<UniverseExperience />` and syncing `setTheme` + `setTypography` cleanly in `useEffect` lets the global WebGL `OmniverseCanvas` smoothly `Color.lerp()` between universes without unmounting or recreating the WebGL context!

### 10. Multi-Plane CSS 3D Depth Diorama Without Extra WebGL Context Overhead
- **GPU Context Budget Insight:** Browsers cap active WebGL contexts (~8–16 per tab). Since a Universe page already runs `OmniverseCanvas` + `HorizontalRunway` chapter `ShaderPlate`s, building `DepthDiorama` with hardware-accelerated CSS `perspective: 1200px` + `transform-style: preserve-3d` + `translate3d(..., Z)` delivers smooth multi-layer 3D depth parallax at **zero extra WebGL context cost**!
- **Million-Image Lesson Reinforced:** In Stage 3–4 when a page can display dozens of shader cards, we will consolidate per-card WebGL renderers into a **single shared full-viewport Three.js scissor/canvas pass** (like Lenis + Curtains.js / WebGL DOM-sync) so even 50 visible shader cards use only **1 WebGL context total**!

### 11. Global `Ctrl+K` Command Palette Across Nested App Router Routes
- **Clean Decoupling:** Mounting `<CommandPalette />` once inside `src/app/layout.tsx` and listening for both `Ctrl+K` / `Cmd+K` AND a lightweight custom DOM event (`kayen:open-palette`) lets any header button on `/`, `/lab`, or `/universe/[slug]` trigger the spotlight jumper without prop-drilling or extra React context re-renders.

---

## Session 4 Learnings (Day 4 — `PRISM` OKLab Color-DNA Vault, Cursor APIs & 1600×2000 Poster Studio)

### 12. Why Perceptual OKLab Beats Naive RGB Distance for Color Search
- **What I Learned:** Computing color similarity in raw sRGB (`Math.hypot(dr, dg, db)`) produces visually wrong matches (e.g., matching muddy brown to dark purple) because human vision is non-linear across hue and luminance. Converting hex → Linear RGB → Bjorn Ottosson's **OKLab** (`L, a, b`) space makes Euclidean distance match true human perception across all 14 Universes.
- **Database Scale Alignment:** Storing `oklab_l`, `oklab_a`, `oklab_b` directly on `plates` alongside a composite `(created_at, id)` B-tree index means our PostgreSQL schema is ready for constant-time keyset cursor pagination AND direct migration to `pgvector` HNSW indexes at 1,000,000+ plates.

### 13. Graceful DB-Optional API Architecture (`postgresql` ↔ `omniverse-catalog`)
- **What I Learned:** Designing `/api/plates` and `/api/moodboards` so they run seamlessly against PostgreSQL when `DATABASE_URL` is live AND fall back cleanly to our typed catalog / `localStorage` archive when running locally without Postgres removes setup friction while preserving the exact same API contract for production scale.

### 14. Client-Side 1600×2000 Editorial Poster Generation on Canvas2D
- **What I Learned:** By writing an adaptive 1-to-5-slot asymmetric magazine grid calculator + `drawCoverImage` (computing `sx/sy/sw/sh` aspect-cover crops inside `ctx.roundRect` clip paths) on a 1600×2000 `<canvas>`, users can compose and download print-ready high-res moodboard PNGs with unified Color-DNA swatch strips instantaneously at **zero server CPU/bandwidth cost**.

### 15. JSX Entity Gotcha (`&nearr;`) & Single-Line Luxury Header Discipline
- **What Happened:** HTML5 named entity `&nearr;` is not decoded by JSX compilers and rendered literally as `&NEARR;` under Tailwind `uppercase`, while adding multiple HUD pills caused wrapping onto two cramped lines.
- **Takeaway:** Always use direct Unicode symbols (`↗`, `→`, `←`, `↻`) in JSX instead of HTML5-only named entities, and lock every top-bar button/link with `shrink-0 whitespace-nowrap` + fixed header height (`h-16`) so the HUD stays razor-sharp on a single line across all viewport widths.

### 16. Strict Modular Architecture — Small, Reusable & Dynamic Components
- **User Architecture Standard Locked:** Avoid large monolithic `.tsx` files in Next.js. Target **~80–180 lines max** per file, extract shared reusable primitives (like a single dynamic `<KayenHeader />`, `<UniverseCard />`, `<ColorDnaStrip />`), keep pure logic/canvas/shader math out of React UI files (`src/lib/`, `src/shaders/`), and drive pages dynamically from typed registries.
- **Action Queued for Day 5:** Refactor Stage 0–3 larger components (`KayenPortal.tsx`, `PrismVault.tsx`, `PosterComposerModal.tsx`) into clean micro-modules before scaling further.

---

## Session 5 Learnings (Day 5 — FastAPI Heavy-AI Backend, Rust PyO3 Pattern & Antigravity Workspace Skills)

### 17. Polyglot Clarity: Why Rust Fits Inside FastAPI (`PyO3`) While Go/Java Belong in Separate Microservices
- **What I Learned:** Rust compiles to a zero-runtime native C-extension (`PyO3` + `Maturin`) that imports directly inside Python/FastAPI with zero GC clash — making a transparent `try: import kayen_rust_core ... except ImportError` fallback pattern super clean. Go (`cgo`) and Java (JVM) carry their own runtimes/GCs, so in production they should always live as separate HTTP/gRPC microservices (e.g., future `services/media-go` or optional `services/auth-java`) rather than embedded inside Python.

### 18. Zero-Friction Open-Source Frontend ↔ Backend Bridging
- **Resilient Bridge Pattern:** Using a short `AbortController` timeout (750ms) in `src/lib/fastapiClient.ts` lets Next.js automatically upgrade to FastAPI (enforcing server-side Ethics Charter checks & heavy AI pipelines) whenever `uvicorn` is running on `:8000`, while remaining 100% playable offline via pure `npm run dev` for any open-source contributor.

### 19. Antigravity Official Workspace Customizations (`GEMINI.md` + `.agents/skills/`)
- **Progressive Disclosure Spec:** Putting concise always-on rules in root `GEMINI.md` (Creative Ethics Charter, small-file modular rule, 60 FPS WebGL hygiene) and detailed procedural runbooks inside `.agents/skills/kayen-omniverse/SKILL.md` (with lowercase hyphenated `name` and third-person `description` frontmatter) means any future Antigravity session in this repository automatically enforces KAYEN's standards without bloating context.

---

## Session 6 Learnings (Day 6 — Nano Banana 3 Quota Pacing, Dynamic Medallion Wiring & 40k GPU Particles)

### 20. Nano Banana 3 Exact Quota Rhythm (Sequential > Parallel!)
- **What Happened:** Launching 2 parallel `image-generator` subagents triggered a transient 2-second burst `429`, while calling 1 image sequentially succeeded cleanly until hitting the 5-hour rolling window cap right after the **3rd generated master** (`medallion-earth`, `medallion-whatif`, `medallion-cinema`).
- **Operational Rule Updated:** Always generate Nano Banana 3 masters **sequentially (1 at a time), capped at 3 high-impact masters per 5-hour session** — zero wasted retries, predictable daily drops.

### 21. GPU ~38,000-Particle Photo Disintegration (`ParticleShatter.tsx`)
- **Offscreen Canvas → GPU Vertex Attributes:** Sampling an image on a 220-column offscreen Canvas2D, culling near-black studio void pixels (`r + g + b < 0.065`), and packing `position`, `aColor`, and `aRandom` into `Float32BufferAttribute`s lets Three.js `THREE.Points` animate ~30k–40k crisp 3D color photons at silky 60 FPS with a single draw call and zero per-frame CPU loop!
- **Dynamic Asset Map Architecture:** Replacing per-prop asset arguments (`veloceMedallion`) with `getAssetMap()` (`Record<string, ProcessedAsset>`) driven by `dim.medallionKey` means dropping `medallion-exoverse.jpg` into `raw-masters/brand/` on Day 7 and running `npm run assets:process` will automatically light up Dimension IV across Portal, Universes, `/prism`, and `/lab` with **zero component code changes**!

---

## Session 7 Learnings (Day 7 — Pixel-Aligned Nano Banana Image-to-Image Reality Pairs & 5/5 Medallions)

### 22. Creating True Pixel-Aligned Split-Curtain Pairs via Nano Banana 3 Reference Editing
- **What Worked Insanely Well:** Generating `knight-order.jpg` first as a clean symmetrical architectural establishing plate, and then passing its exact saved file path into a sequential `image-generator` edit call for `jester-chaos.jpg` (instructing exact camera angle, gargoyle spire, puddle ledge, and skyline lock while transforming lighting, volumetric street fog, and searchlight spectrum) produced a **pixel-aligned Order ↔ Chaos pair**.
- **UX Impact:** Passing both `leftSrc` and `rightSrc` into `<SplitCurtain />` with `leftFilter="none"` completely removes fake CSS hue-rotate grading and makes dragging the reality curtain feel like tearing a literal portal between two universes!
- **Repeatable Pattern:** Reuse this exact 2-step sequential generation + reference-edit recipe for `ANTIQUITY` (*Ruins ↔ Peak Glory*), `COSMOS` (*Visible ↔ Infrared*), and `MONOLITH` (*Day ↔ Night*)!

### 23. Zero-429 3-Master Sequential Pace Confirmed
- Running strictly **1 `image-generator` subagent at a time** across 3 high-impact masters (`medallion-exoverse` → `knight-order` → `jester-chaos`) succeeded **3 for 3 with zero HTTP 429 burst errors** — confirming our Day 6 pacing rule!

---

## Session 8 Learnings (Day 8 — Native Rust Kernel `crates/kayen-core`, Pixel-Sort Glitch & AI Art Director)

### 24. Zero-Dependency Core Rust Crate (`crates/kayen-core`) on Windows
- **What I Learned:** Even optional dependencies in `Cargo.toml` cause `cargo` to query crates.io when generating `Cargo.lock`; keeping `crates/kayen-core` pure zero-dependency lets `cargo check --offline --tests` verify the borrow-checker, types, and unit tests in **0.17s** completely offline. On Windows, native `x86_64-pc-windows-msvc` binary linking (`cargo test` / `maturin`) additionally requires Microsoft C++ Build Tools (`link.exe`) or the `wasm32-unknown-unknown` target for browser WASM.

### 25. Algorithmic Parity Across TypeScript, Python & Rust
- Mirroring the exact luminance weight formula (`(r * 54 + g * 183 + b * 19) >> 8`) and Bjorn Ottosson OKLab matrices identically across `src/lib/`, `services/api/app/services/`, and `crates/kayen-core/src/lib.rs` guarantees zero visual drift whether a user runs Next.js standalone, FastAPI Python, or native Rust PyO3/WASM!

---

## Next Learning Targets (Day 9+)
- [ ] Generating dedicated Hero/Macro plates for `EXOVERSE 4D`, `WHAT-IF`, `KASHIR`, and `ANTIQUITY` (Ruins ↔ Glory matched pair).
- [ ] Consolidating multiple per-card `ShaderPlate` WebGL canvases into a single shared viewport WebGL pass (crucial for million-image DOM/GPU virtualization!).
- [ ] Wiring real PostgreSQL + Drizzle migrations + `pgvector` HNSW CLIP visual similarity queries via FastAPI.
- [ ] Compiling `crates/kayen-core` to live PyO3 (`maturin`) & Browser WASM (`wasm-pack`).
