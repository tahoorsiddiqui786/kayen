import { getAllAssets, getAsset } from "@/lib/assets";
import { KayenPortal } from "@/components/KayenPortal";

export default function HomePage() {
  const crestAsset = getAsset("brand/kayen-crest");
  const heroAsset = getAsset("brand/portal-hero");
  const veloceMedallion = getAsset("brand/medallion-veloce");
  const allAssets = getAllAssets();

  return (
    <KayenPortal
      crestAsset={crestAsset}
      heroAsset={heroAsset}
      veloceMedallion={veloceMedallion}
      allAssets={allAssets}
    />
  );
}
