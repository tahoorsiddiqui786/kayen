/**
 * KAYEN Browser Pixel-Sort & Chaos Glitch Engine
 * Pure Uint8ClampedArray luminance-band pixel sorter + RGB slice displacement.
 * Mirrors the exact luminance-sorting kernel implemented in `crates/kayen-core/src/lib.rs`.
 */

export interface PixelSortConfig {
  direction: "horizontal" | "vertical";
  minLuma: number; // 0..255
  maxLuma: number; // 0..255
  rgbShift: number; // 0..28 px
  scanlines: boolean;
  reverseSort: boolean;
}

function luma(r: number, g: number, b: number): number {
  return (r * 54 + g * 183 + b * 19) >> 8;
}

function sortSpan(
  data: Uint8ClampedArray,
  indices: number[],
  reverse: boolean
) {
  const n = indices.length;
  if (n < 2) return;

  const pixels = new Array<{ r: number; g: number; b: number; a: number; l: number }>(n);
  for (let i = 0; i < n; i++) {
    const off = indices[i];
    const r = data[off];
    const g = data[off + 1];
    const b = data[off + 2];
    pixels[i] = { r, g, b, a: data[off + 3], l: luma(r, g, b) };
  }

  pixels.sort((a, b) => (reverse ? b.l - a.l : a.l - b.l));

  for (let i = 0; i < n; i++) {
    const off = indices[i];
    const px = pixels[i];
    data[off] = px.r;
    data[off + 1] = px.g;
    data[off + 2] = px.b;
    data[off + 3] = px.a;
  }
}

export function applyPixelSortAndGlitch(
  source: ImageData,
  config: PixelSortConfig
): ImageData {
  const { width, height } = source;
  const out = new ImageData(new Uint8ClampedArray(source.data), width, height);
  const d = out.data;

  const minL = Math.min(config.minLuma, config.maxLuma);
  const maxL = Math.max(config.minLuma, config.maxLuma);

  if (config.direction === "horizontal") {
    for (let y = 0; y < height; y++) {
      let span: number[] = [];
      for (let x = 0; x <= width; x++) {
        let inBand = false;
        let off = 0;
        if (x < width) {
          off = (y * width + x) * 4;
          const lum = luma(d[off], d[off + 1], d[off + 2]);
          inBand = lum >= minL && lum <= maxL;
        }
        if (inBand) {
          span.push(off);
        } else if (span.length > 1) {
          sortSpan(d, span, config.reverseSort);
          span = [];
        } else {
          span.length = 0;
        }
      }
    }
  } else {
    for (let x = 0; x < width; x++) {
      let span: number[] = [];
      for (let y = 0; y <= height; y++) {
        let inBand = false;
        let off = 0;
        if (y < height) {
          off = (y * width + x) * 4;
          const lum = luma(d[off], d[off + 1], d[off + 2]);
          inBand = lum >= minL && lum <= maxL;
        }
        if (inBand) {
          span.push(off);
        } else if (span.length > 1) {
          sortSpan(d, span, config.reverseSort);
          span = [];
        } else {
          span.length = 0;
        }
      }
    }
  }

  // RGB Chromatic Channel Shift
  if (config.rgbShift > 0) {
    const snap = new Uint8ClampedArray(d);
    const shift = Math.round(config.rgbShift);
    for (let y = 0; y < height; y++) {
      const rowOffset = y * width;
      for (let x = 0; x < width; x++) {
        const dst = (rowOffset + x) * 4;
        const rx = Math.min(width - 1, x + shift);
        const bx = Math.max(0, x - shift);
        d[dst] = snap[(rowOffset + rx) * 4];
        d[dst + 2] = snap[(rowOffset + bx) * 4 + 2];
      }
    }
  }

  // Optional Analog CRT Scanlines
  if (config.scanlines) {
    for (let y = 0; y < height; y += 3) {
      const rowStart = y * width * 4;
      for (let x = 0; x < width * 4; x += 4) {
        d[rowStart + x] = Math.round(d[rowStart + x] * 0.72);
        d[rowStart + x + 1] = Math.round(d[rowStart + x + 1] * 0.72);
        d[rowStart + x + 2] = Math.round(d[rowStart + x + 2] * 0.78);
      }
    }
  }

  return out;
}
