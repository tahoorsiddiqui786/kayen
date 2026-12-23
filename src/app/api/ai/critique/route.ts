import { NextRequest, NextResponse } from "next/server";
import { fetchFastApi } from "@/lib/fastapiClient";
import { hexToOklab } from "@/lib/colorMath";

function hueDeg(a: number, b: number): number {
  const deg = (Math.atan2(b, a) * 180) / Math.PI;
  return deg < 0 ? deg + 360 : deg;
}

export async function POST(request: NextRequest) {
  let body: { title?: string; palette?: string[]; aesthetic?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const title = (body.title ?? "KAYEN Plate").slice(0, 180);
  const palette = Array.isArray(body.palette) && body.palette.length > 0 ? body.palette.slice(0, 8) : ["#050507", "#E5B567"];
  const aesthetic = (body.aesthetic ?? "").slice(0, 120);

  // Prefer Python FastAPI AI Art Director when online
  const fastApiRes = await fetchFastApi<Record<string, unknown>>("/api/v1/ai/critique", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, palette, aesthetic }),
  });
  if (fastApiRes) {
    return NextResponse.json(fastApiRes);
  }

  // Graceful identical OKLab cinematography fallback when FastAPI is offline
  const oklabs = palette.map(hexToOklab);
  const lums = oklabs.map((c) => c.l);
  const chromas = oklabs.map((c) => Math.hypot(c.a, c.b));
  const hues = oklabs.filter((_, i) => chromas[i] >= 0.03).map((c) => hueDeg(c.a, c.b));

  const avgLum = lums.reduce((s, v) => s + v, 0) / lums.length;
  const contrastSpan = Math.max(...lums) - Math.min(...lums);
  const avgChroma = chromas.reduce((s, v) => s + v, 0) / chromas.length;
  const peakChroma = Math.max(...chromas);

  let hueSpread = 0;
  for (let i = 0; i < hues.length; i++) {
    for (let j = i + 1; j < hues.length; j++) {
      const diff = Math.abs(hues[i] - hues[j]);
      hueSpread = Math.max(hueSpread, Math.min(diff, 360 - diff));
    }
  }

  let harmony = "Analogous Editorial Mood";
  let lightingRig = "Feathered softbox key with warm ambient fill & micro-contrast lens";
  let recommendedLut = "natural";
  if (avgChroma < 0.035) {
    harmony = "Silver Gelatin Chiaroscuro";
    lightingRig = "Single-source hard key rim light + negative fill flags";
    recommendedLut = "cinestill-800t";
  } else if (hueSpread > 135) {
    harmony = "Split-Complementary Cinema Tension";
    lightingRig = "Dual opposite-gelled tungsten & cyan/emerald backlight shafts";
    recommendedLut = avgLum > 0.25 ? "teal-orange" : "chaos-fracture";
  } else if (avgChroma > 0.14) {
    harmony = "Hyper-Saturated Spectral Neon";
    lightingRig = "Wet specular bounce + atmospheric volumetric haze + halation prism";
    recommendedLut = hueSpread < 95 ? "aerochrome" : "comic-halftone";
  }

  const keyProfile = avgLum < 0.34 ? "Low-Key Obsidian" : avgLum > 0.68 ? "High-Key Alabaster" : "Balanced Mid-Key";

  return NextResponse.json({
    engine: "nextjs-oklab-fallback",
    title,
    harmony,
    keyProfile,
    lightingRig,
    recommendedLut,
    metrics: {
      avgLightness: Number(avgLum.toFixed(4)),
      contrastSpan: Number(contrastSpan.toFixed(4)),
      avgChroma: Number(avgChroma.toFixed(4)),
      peakChroma: Number(peakChroma.toFixed(4)),
      hueSpreadDeg: Number(hueSpread.toFixed(1)),
    },
    editorialNote: `${title} anchors a ${keyProfile.toLowerCase()} frame with ${Math.round(contrastSpan * 100)}% tonal latitude and ${harmony.toLowerCase()} balance. Peak perceptual chroma (${peakChroma.toFixed(3)} OKLab) draws visual gravity cleanly toward highlights.`,
  });
}
