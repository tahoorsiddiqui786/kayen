import { getAllAssets, getAssetMap } from "@/lib/assets";
import { LabClient } from "@/components/cinema/LabClient";

export const metadata = {
  title: "KAYEN // Experimental /lab",
  description:
    "WebGL 40k-particle photo shatter, GLSL shader workbench, 100MP optical loupe, reality split-curtain, and FastAPI AI Ethics & OKLab console.",
};

export default function LabPage() {
  const assetMap = getAssetMap();
  const allAssets = getAllAssets();

  return <LabClient assetMap={assetMap} allAssets={allAssets} />;
}
