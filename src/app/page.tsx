import { getAllAssets, getAssetMap } from "@/lib/assets";
import { KayenPortal } from "@/components/KayenPortal";

export default function HomePage() {
  const assetMap = getAssetMap();
  const allAssets = getAllAssets();

  return <KayenPortal assetMap={assetMap} allAssets={allAssets} />;
}
