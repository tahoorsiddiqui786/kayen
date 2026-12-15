/**
 * KAYEN Perceptual OKLab Color-DNA Engine
 * Converts hex/sRGB colors into Bjorn Ottosson's OKLab perceptual space so
 * Color-DNA similarity matching across 1,000,000+ plates matches human vision.
 */

export interface OklabColor {
  l: number;
  a: number;
  b: number;
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [0, 0, 0];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function srgbChannelToLinear(c: number): number {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

export function hexToOklab(hex: string): OklabColor {
  const [r8, g8, b8] = hexToRgb(hex);
  const r = srgbChannelToLinear(r8);
  const g = srgbChannelToLinear(g8);
  const b = srgbChannelToLinear(b8);

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

export function oklabDistance(c1: OklabColor, c2: OklabColor): number {
  const dl = c1.l - c2.l;
  const da = c1.a - c2.a;
  const db = c1.b - c2.b;
  return Math.sqrt(dl * dl + da * da + db * db);
}

/**
 * Returns best perceptual match score [0..100] between a target hex and a plate's hex palette.
 */
export function paletteMatchScore(targetHex: string, palette: string[]): number {
  if (!palette.length) return 0;
  const target = hexToOklab(targetHex);
  let bestDist = Infinity;
  for (const hex of palette) {
    const d = oklabDistance(target, hexToOklab(hex));
    if (d < bestDist) bestDist = d;
  }
  // OKLab perceptual distance typically ranges 0.0 (identical) to ~0.75 (opposite)
  const score = Math.max(0, Math.min(100, Math.round((1 - bestDist / 0.58) * 100)));
  return score;
}

export const SIGNATURE_SWATCHES = [
  { name: "Obsidian Void", hex: "#050507" },
  { name: "Abyssal Cyan", hex: "#00D4FF" },
  { name: "Jester Acid", hex: "#00FF66" },
  { name: "Cyber Magenta", hex: "#FF007F" },
  { name: "Aerochrome Rose", hex: "#FF2E63" },
  { name: "Kashir Saffron", hex: "#E09F3E" },
  { name: "Spice Ochre", hex: "#EA580C" },
  { name: "Comic Pop Yellow", hex: "#FFE600" },
  { name: "Y3K Acid Lime", hex: "#CCFF00" },
  { name: "Chaos Violet", hex: "#7B2CBF" },
  { name: "Royal Cobalt", hex: "#1D4ED8" },
  { name: "Alabaster Ivory", hex: "#F6F3EC" },
];
