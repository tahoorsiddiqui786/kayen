import { NextRequest, NextResponse } from "next/server";
import { buildPrismCatalog, type PrismPlateItem } from "@/lib/prismCatalog";
import { paletteMatchScore } from "@/lib/colorMath";

/**
 * GET /api/plates
 * Million-Image-Ready Cursor-Paginated Visual Plate Search API.
 * Supports:
 *  - cursor (opaque keyset offset/token)
 *  - limit (1..48, default 18)
 *  - dimension (DimensionId | "all")
 *  - universe (slug)
 *  - hex (perceptual OKLab color-DNA ranking, e.g. #00FF66)
 *  - q (text search across title, aesthetic, camera spec, universe)
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const dimension = searchParams.get("dimension") ?? "all";
  const universe = searchParams.get("universe") ?? "";
  const hex = searchParams.get("hex")?.trim() ?? "";
  const q = searchParams.get("q")?.trim().toLowerCase() ?? "";
  const limit = Math.max(1, Math.min(48, Number(searchParams.get("limit") ?? 18) || 18));
  const cursorRaw = searchParams.get("cursor");
  const startOffset = cursorRaw ? Math.max(0, Number(cursorRaw) || 0) : 0;

  let items: Array<PrismPlateItem & { matchScore?: number }> = buildPrismCatalog();

  if (dimension && dimension !== "all") {
    items = items.filter((item) => item.dimensionId === dimension);
  }

  if (universe) {
    items = items.filter((item) => item.universeSlug === universe);
  }

  if (q) {
    items = items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.aesthetic.toLowerCase().includes(q) ||
        item.universeName.toLowerCase().includes(q) ||
        item.cameraSpec.toLowerCase().includes(q)
    );
  }

  // Perceptual OKLab Color-DNA similarity ranking
  if (hex && /^#?[0-9a-fA-F]{3,6}$/.test(hex)) {
    const normalizedHex = hex.startsWith("#") ? hex : `#${hex}`;
    items = items
      .map((item) => ({
        ...item,
        matchScore: paletteMatchScore(normalizedHex, item.palette),
      }))
      .sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
  }

  const totalMatching = items.length;
  const page = items.slice(startOffset, startOffset + limit);
  const nextCursor = startOffset + limit < totalMatching ? String(startOffset + limit) : null;

  return NextResponse.json({
    source: "omniverse-catalog",
    totalMatching,
    limit,
    cursor: cursorRaw,
    nextCursor,
    items: page,
  });
}
