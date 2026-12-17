import manifestData from "@/generated/asset-manifest.json";

export interface AssetVariant {
  width: number;
  src: string;
}

export interface ProcessedAsset {
  key: string;
  src: string;
  width: number;
  height: number;
  aspectRatio: number;
  blurDataUrl: string;
  colorDna: {
    dominant: string;
    palette: string[];
    luminance: "dark" | "mid" | "light";
  };
  variants: {
    webp: AssetVariant[];
    avif: AssetVariant[];
  };
}

interface ManifestFile {
  generatedAt: string;
  count?: number;
  assets: Record<string, ProcessedAsset>;
}

const manifest = manifestData as unknown as ManifestFile;

export function getAsset(key: string): ProcessedAsset | null {
  return manifest.assets?.[key] ?? null;
}

export function getAssetMap(): Record<string, ProcessedAsset> {
  return manifest.assets ?? {};
}

export function getAllAssets(): ProcessedAsset[] {
  return Object.values(manifest.assets ?? {});
}

export function buildSrcSet(variants: AssetVariant[]): string {
  return variants.map((v) => `${v.src} ${v.width}w`).join(", ");
}
