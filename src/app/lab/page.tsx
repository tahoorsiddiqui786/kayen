import { getAllAssets, getAsset } from "@/lib/assets";
import { LabClient } from "@/components/cinema/LabClient";

export const metadata = {
  title: "KAYEN // Experimental /lab",
  description:
    "Live GLSL shader workbench, 100MP optical loupe, reality split-curtain, Web Audio soundscapes, and experimental visual sandbox.",
};

export default function LabPage() {
  const heroAsset = getAsset("brand/portal-hero");
  const crestAsset = getAsset("brand/kayen-crest");
  const veloceMedallion = getAsset("brand/medallion-veloce");
  const allAssets = getAllAssets();

  return (
    <LabClient
      heroAsset={heroAsset}
      crestAsset={crestAsset}
      veloceMedallion={veloceMedallion}
      allAssets={allAssets}
    />
  );
}
