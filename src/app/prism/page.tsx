import { buildPrismCatalog } from "@/lib/prismCatalog";
import { PrismVault } from "@/components/prism/PrismVault";

export const metadata = {
  title: "KAYEN // PRISM — Cross-Universe Color-DNA Vault & Moodboard Studio",
  description:
    "Search across all 14 KAYEN Universes by perceptual OKLab Color-DNA and export 1600x2000 editorial moodboard posters.",
};

export default function PrismPage() {
  const fullCatalog = buildPrismCatalog();
  const initialItems = fullCatalog.slice(0, 18);
  const initialNextCursor = fullCatalog.length > 18 ? "18" : null;

  return (
    <PrismVault
      initialItems={initialItems}
      initialNextCursor={initialNextCursor}
      totalCount={fullCatalog.length}
    />
  );
}
