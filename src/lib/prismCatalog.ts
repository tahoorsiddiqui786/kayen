import { MACRO_DIMENSIONS, UNIVERSES_REGISTRY } from "@/universes/registry";
import type { DimensionId } from "@/universes/types";
import type { ShaderMode } from "@/components/cinema/ShaderPlate";
import { getAllAssets, getAsset } from "./assets";
import { hexToOklab, type OklabColor } from "./colorMath";

export interface PrismPlateItem {
  id: string;
  title: string;
  subtitle: string;
  universeSlug: string;
  universeCode: string;
  universeName: string;
  dimensionId: DimensionId;
  dimensionName: string;
  aesthetic: string;
  cameraSpec: string;
  shaderMode: ShaderMode;
  aspectClass: "aspect-[3/4]" | "aspect-[4/3]" | "aspect-[1/1]" | "aspect-[16/10]";
  src: string;
  blurDataUrl?: string;
  palette: string[];
  oklabPrimary: OklabColor;
  isBespokeMaster: boolean;
}

const ASPECT_CYCLE: PrismPlateItem["aspectClass"][] = [
  "aspect-[3/4]",
  "aspect-[16/10]",
  "aspect-[1/1]",
  "aspect-[4/3]",
];

/**
 * Builds the unified cross-universe PRISM visual index.
 * Combines bespoke Nano Banana 3 master assets + all 42 authored chapter specimens across 14 Universes.
 * Serves as the instant fallback dataset until PostgreSQL is seeded with 1M+ plates.
 */
export function buildPrismCatalog(): PrismPlateItem[] {
  const hero = getAsset("brand/portal-hero");
  const crest = getAsset("brand/kayen-crest");
  const veloce = getAsset("brand/medallion-veloce");
  const allAssets = getAllAssets();

  const items: PrismPlateItem[] = [];

  // 1. Bespoke Nano Banana 3 Stage 0 Masters first
  allAssets.forEach((asset, idx) => {
    const isVeloce = asset.key.includes("veloce");
    const isCrest = asset.key.includes("crest");
    const primaryHex = asset.colorDna.palette[3] ?? asset.colorDna.dominant;

    items.push({
      id: `nb3-${idx}-${asset.key.replace(/\//g, "-")}`,
      title: isCrest
        ? "KAYEN Sculpted Prism Aperture"
        : isVeloce
          ? "Veloce Forged Carbon Medallion"
          : "Omniverse Dimensional Gateway",
      subtitle: "Bespoke Nano Banana 3 Master Plate (AVIF/WebP + Color DNA)",
      universeSlug: isVeloce ? "veloce" : isCrest ? "exoverse" : "gotham-anarchy",
      universeCode: isVeloce ? "U-13" : isCrest ? "U-04" : "U-01",
      universeName: isVeloce ? "VELOCE MACHINES" : isCrest ? "EXOVERSE 4D" : "KAYEN PORTAL",
      dimensionId: isVeloce ? "speed-couture" : "cosmos-exoverse",
      dimensionName: isVeloce ? "Speed, Machine & Couture" : "Cosmos & Outside The Universe",
      aesthetic: isVeloce ? "Forged Carbon Chiaroscuro" : isCrest ? "Refractive Obsidian Macro" : "IMAX Cosmic Portal",
      cameraSpec: `Hasselblad 100MP · ${asset.width}x${asset.height} · ${asset.variants.avif.length} AVIF sizes`,
      shaderMode: "natural",
      aspectClass: asset.aspectRatio > 1.3 ? "aspect-[16/10]" : "aspect-[1/1]",
      src: asset.src,
      blurDataUrl: asset.blurDataUrl,
      palette: asset.colorDna.palette,
      oklabPrimary: hexToOklab(primaryHex),
      isBespokeMaster: true,
    });
  });

  // 2. All 42 Deep Chapters across all 14 Universes
  let counter = 0;
  for (const universe of UNIVERSES_REGISTRY) {
    const dim = MACRO_DIMENSIONS.find((d) => d.id === universe.dimensionId);
    for (const chapter of universe.chapters) {
      const visualPool =
        universe.dimensionId === "speed-couture" && veloce
          ? [veloce, hero, crest]
          : universe.dimensionId === "cosmos-exoverse" && crest
            ? [hero, crest, veloce]
            : [hero, crest, veloce];
      const chosen = visualPool[counter % visualPool.length] ?? hero ?? crest ?? veloce;
      const accentHex = chapter.paletteHint[1] ?? chapter.paletteHint[0] ?? "#E5B567";

      items.push({
        id: `${universe.slug}-ch-${counter}`,
        title: chapter.title,
        subtitle: chapter.story,
        universeSlug: universe.slug,
        universeCode: universe.code,
        universeName: universe.name,
        dimensionId: universe.dimensionId,
        dimensionName: dim?.name ?? universe.dimensionId,
        aesthetic: chapter.aesthetic,
        cameraSpec: chapter.cameraSpec,
        shaderMode: chapter.shaderPreset,
        aspectClass: ASPECT_CYCLE[counter % ASPECT_CYCLE.length],
        src: chosen?.src ?? "/assets/brand/portal-hero.webp",
        blurDataUrl: chosen?.blurDataUrl,
        palette: chapter.paletteHint,
        oklabPrimary: hexToOklab(accentHex),
        isBespokeMaster: false,
      });
      counter += 1;
    }
  }

  return items;
}
