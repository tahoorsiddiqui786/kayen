import { MACRO_DIMENSIONS, UNIVERSES_REGISTRY } from "@/universes/registry";
import type { DimensionId } from "@/universes/types";
import type { ShaderMode } from "@/components/cinema/ShaderPlate";
import { getAllAssets, getAssetMap } from "./assets";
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

const MASTER_META: Record<
  string,
  { title: string; universeSlug: string; universeCode: string; universeName: string; dimensionId: DimensionId; dimensionName: string; aesthetic: string }
> = {
  "brand/kayen-crest": {
    title: "KAYEN Sculpted Prism Aperture",
    universeSlug: "exoverse",
    universeCode: "U-04",
    universeName: "EXOVERSE 4D",
    dimensionId: "cosmos-exoverse",
    dimensionName: "Cosmos & Outside The Universe",
    aesthetic: "Refractive Obsidian Macro",
  },
  "brand/portal-hero": {
    title: "Omniverse Dimensional Gateway",
    universeSlug: "gotham-anarchy",
    universeCode: "U-01",
    universeName: "KAYEN PORTAL",
    dimensionId: "cosmos-exoverse",
    dimensionName: "Cosmos & Outside The Universe",
    aesthetic: "IMAX Cosmic Portal",
  },
  "brand/medallion-earth": {
    title: "Kashir Silk & Volcanic Basalt Medallion",
    universeSlug: "kashir",
    universeCode: "U-09",
    universeName: "KASHIR LOOM",
    dimensionId: "earth-craft",
    dimensionName: "Earth, Heritage & Raw Reality",
    aesthetic: "Baroque Kashmiri Jewel Macro",
  },
  "brand/medallion-veloce": {
    title: "Veloce Forged Carbon & Chrome Medallion",
    universeSlug: "veloce",
    universeCode: "U-13",
    universeName: "VELOCE MACHINES",
    dimensionId: "speed-couture",
    dimensionName: "Speed, Machine & Couture",
    aesthetic: "Forged Carbon Chiaroscuro",
  },
  "brand/medallion-cinema": {
    title: "Gotham Noir / Acid Chaos Split Medallion",
    universeSlug: "gotham-anarchy",
    universeCode: "U-01",
    universeName: "GOTHAM & ANARCHY",
    dimensionId: "cinema-multiverse",
    dimensionName: "Cinema, Mythos & Chaos",
    aesthetic: "Order vs. Chaos Fracture",
  },
  "brand/medallion-whatif": {
    title: "Liquid Mercury & Inverted Pavilion Medallion",
    universeSlug: "what-if",
    universeCode: "U-06",
    universeName: "WHAT-IF REALITIES",
    dimensionId: "hypothetical-dream",
    dimensionName: "Hypothetical & Dream Realities",
    aesthetic: "Chrome Wave Surrealism",
  },
  "brand/medallion-exoverse": {
    title: "4D Celestial Gold Tesseract Medallion",
    universeSlug: "exoverse",
    universeCode: "U-04",
    universeName: "EXOVERSE 4D",
    dimensionId: "cosmos-exoverse",
    dimensionName: "Cosmos & Outside The Universe",
    aesthetic: "4D Event-Horizon Geometry",
  },
  "universes/gotham-anarchy/knight-order": {
    title: "Gotham Rooftop: Rain & Cobalt Searchlights",
    universeSlug: "gotham-anarchy",
    universeCode: "U-01",
    universeName: "GOTHAM & ANARCHY",
    dimensionId: "cinema-multiverse",
    dimensionName: "Cinema, Mythos & Chaos",
    aesthetic: "Abyssal Noir Blue (IMAX)",
  },
  "universes/gotham-anarchy/jester-chaos": {
    title: "Gotham Fracture: Toxic Emerald & Crimson Chaos",
    universeSlug: "gotham-anarchy",
    universeCode: "U-01",
    universeName: "GOTHAM & ANARCHY",
    dimensionId: "cinema-multiverse",
    dimensionName: "Cinema, Mythos & Chaos",
    aesthetic: "Jester Acid Chaos (Matched Pair)",
  },
};

export function buildPrismCatalog(): PrismPlateItem[] {
  const assetMap = getAssetMap();
  const allAssets = getAllAssets();
  const hero = assetMap["brand/portal-hero"];
  const crest = assetMap["brand/kayen-crest"];

  const items: PrismPlateItem[] = [];

  // 1. All processed bespoke Nano Banana 3 master visuals
  allAssets.forEach((asset, idx) => {
    const meta = MASTER_META[asset.key] ?? {
      title: asset.key,
      universeSlug: "exoverse",
      universeCode: "NB3",
      universeName: "KAYEN VAULT",
      dimensionId: "cosmos-exoverse" as DimensionId,
      dimensionName: "Cosmos & Outside The Universe",
      aesthetic: "Bespoke Nano Banana 3",
    };
    const primaryHex = asset.colorDna.palette[3] ?? asset.colorDna.dominant;

    items.push({
      id: `nb3-${idx}-${asset.key.replace(/\//g, "-")}`,
      ...meta,
      subtitle: "Bespoke Nano Banana 3 Master Plate (AVIF/WebP + Color DNA)",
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

  // 2. All 42 Deep Chapters paired with their Dimension's bespoke Nano Banana medallion & portal visuals
  let counter = 0;
  for (const universe of UNIVERSES_REGISTRY) {
    const dim = MACRO_DIMENSIONS.find((d) => d.id === universe.dimensionId);
    const dimMedallion = dim ? assetMap[dim.medallionKey] : undefined;
    const uHero = universe.heroPlateKey ? assetMap[universe.heroPlateKey] : undefined;
    const uAlt = universe.altPlateKey ? assetMap[universe.altPlateKey] : undefined;
    const visualPool = [uHero, uAlt, dimMedallion, hero, crest].filter(
      (a): a is NonNullable<typeof a> => Boolean(a)
    );

    for (const chapter of universe.chapters) {
      const chosen = visualPool[counter % visualPool.length] ?? hero ?? crest;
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
