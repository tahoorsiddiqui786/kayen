/**
 * KAYEN Automated Heavy-Image Pipeline
 * Scans `raw-masters/` recursively and generates:
 *  - Responsive AVIF + WebP plates (480w, 960w, 1600w, 2400w — never upscaling)
 *  - Tiny inline WebP blurDataURL placeholder for zero-layout-shift progressive reveals
 *  - Automatic 5-color Color-DNA hex palette extraction + luminance classification
 *  - Typed JSON manifest at `src/generated/asset-manifest.json`
 *
 * Usage: npm run assets:process
 */

import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, "raw-masters");
const OUT_DIR = path.join(ROOT, "public", "assets");
const MANIFEST_PATH = path.join(ROOT, "src", "generated", "asset-manifest.json");
const TARGET_WIDTHS = [480, 960, 1600, 2400];

const VALID_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".tiff"]);

function rgbToHex(r, g, b) {
  return (
    "#" +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

async function extractColorDna(filePath) {
  // Sample a 24x24 resized grid to pick distinct dominant & accent swatches quickly
  const { data, info } = await sharp(filePath)
    .resize(24, 24, { fit: "cover" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const buckets = new Map();
  let totalLum = 0;
  const pixelCount = info.width * info.height;

  for (let i = 0; i < data.length; i += 3) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    totalLum += 0.2126 * r + 0.7152 * g + 0.0722 * b;

    // Quantize to 32-step color buckets
    const qr = Math.round(r / 32) * 32;
    const qg = Math.round(g / 32) * 32;
    const qb = Math.round(b / 32) * 32;
    const key = `${qr},${qg},${qb}`;
    const prev = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
    prev.count += 1;
    prev.r += r;
    prev.g += g;
    prev.b += b;
    buckets.set(key, prev);
  }

  const sorted = [...buckets.values()]
    .map((entry) => {
      const r = entry.r / entry.count;
      const g = entry.g / entry.count;
      const b = entry.b / entry.count;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const sat = max === 0 ? 0 : (max - min) / max;
      // Weight colorful accents slightly higher so vibrant highlights surface alongside darks
      const score = entry.count * (1 + sat * 1.35);
      return { r, g, b, score, hex: rgbToHex(r, g, b) };
    })
    .sort((a, b) => b.score - a.score);

  const picked = [];
  for (const candidate of sorted) {
    const tooClose = picked.some((p) => {
      const dist = Math.hypot(p.r - candidate.r, p.g - candidate.g, p.b - candidate.b);
      return dist < 44;
    });
    if (!tooClose) picked.push(candidate);
    if (picked.length === 5) break;
  }

  while (picked.length < 5 && sorted.length > 0) {
    picked.push(sorted[picked.length % sorted.length]);
  }

  const avgLum = totalLum / Math.max(1, pixelCount);
  const luminance = avgLum < 85 ? "dark" : avgLum > 175 ? "light" : "mid";

  return {
    dominant: picked[0]?.hex ?? "#050507",
    palette: picked.map((p) => p.hex),
    luminance,
  };
}

async function walkFiles(dir) {
  const results = [];
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        results.push(...(await walkFiles(fullPath)));
      } else if (VALID_EXT.has(path.extname(entry.name).toLowerCase())) {
        results.push(fullPath);
      }
    }
  } catch {
    return [];
  }
  return results;
}

async function processAll() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.mkdir(path.dirname(MANIFEST_PATH), { recursive: true });

  const files = await walkFiles(RAW_DIR);
  if (files.length === 0) {
    console.log("[KAYEN assets] No master files found in raw-masters/. Writing empty manifest.");
    await fs.writeFile(MANIFEST_PATH, JSON.stringify({ generatedAt: new Date().toISOString(), assets: {} }, null, 2));
    return;
  }

  const assets = {};
  for (const filePath of files) {
    const rel = path.relative(RAW_DIR, filePath);
    const parsed = path.parse(rel);
    const key = path.join(parsed.dir, parsed.name).replace(/\\/g, "/");
    const targetSubDir = path.join(OUT_DIR, parsed.dir);
    await fs.mkdir(targetSubDir, { recursive: true });

    const meta = await sharp(filePath).metadata();
    const origWidth = meta.width ?? 1600;
    const origHeight = meta.height ?? 900;

    // Generate responsive widths (always include original capped width so nothing upscales)
    const widths = [...new Set([...TARGET_WIDTHS.filter((w) => w < origWidth), Math.min(origWidth, 2400)])].sort(
      (a, b) => a - b
    );

    const webpVariants = [];
    const avifVariants = [];

    for (const w of widths) {
      const webpName = `${parsed.name}-${w}w.webp`;
      const avifName = `${parsed.name}-${w}w.avif`;
      const webpOut = path.join(targetSubDir, webpName);
      const avifOut = path.join(targetSubDir, avifName);

      await sharp(filePath)
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: 86, effort: 5 })
        .toFile(webpOut);

      await sharp(filePath)
        .resize({ width: w, withoutEnlargement: true })
        .avif({ quality: 68, effort: 4 })
        .toFile(avifOut);

      const urlPrefix = `/assets/${parsed.dir ? parsed.dir.replace(/\\/g, "/") + "/" : ""}`;
      webpVariants.push({ width: w, src: `${urlPrefix}${webpName}` });
      avifVariants.push({ width: w, src: `${urlPrefix}${avifName}` });
    }

    // Also emit one canonical primary WebP for simple <img src> & CSS mask-image usage
    const canonicalWebpName = `${parsed.name}.webp`;
    await sharp(filePath)
      .resize({ width: Math.min(origWidth, 1920), withoutEnlargement: true })
      .webp({ quality: 88, effort: 5 })
      .toFile(path.join(targetSubDir, canonicalWebpName));

    // Tiny blurDataURL (20px wide)
    const blurBuf = await sharp(filePath)
      .resize({ width: 20 })
      .webp({ quality: 45 })
      .toBuffer();
    const blurDataUrl = `data:image/webp;base64,${blurBuf.toString("base64")}`;

    const colorDna = await extractColorDna(filePath);
    const urlPrefix = `/assets/${parsed.dir ? parsed.dir.replace(/\\/g, "/") + "/" : ""}`;

    assets[key] = {
      key,
      src: `${urlPrefix}${canonicalWebpName}`,
      width: origWidth,
      height: origHeight,
      aspectRatio: Number((origWidth / origHeight).toFixed(3)),
      blurDataUrl,
      colorDna,
      variants: {
        webp: webpVariants,
        avif: avifVariants,
      },
    };

    console.log(`[KAYEN assets] Processed ${key} (${origWidth}x${origHeight}) -> dominant ${colorDna.dominant}`);
  }

  await fs.writeFile(
    MANIFEST_PATH,
    JSON.stringify({ generatedAt: new Date().toISOString(), count: Object.keys(assets).length, assets }, null, 2)
  );
  console.log(`[KAYEN assets] Manifest updated with ${Object.keys(assets).length} bespoke plates.`);
}

processAll().catch((err) => {
  console.error("[KAYEN assets] Failed:", err);
  process.exit(1);
});
