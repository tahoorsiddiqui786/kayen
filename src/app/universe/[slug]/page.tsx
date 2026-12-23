import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  MACRO_DIMENSIONS,
  UNIVERSES_REGISTRY,
  getDimensionById,
  getUniverseBySlug,
} from "@/universes/registry";
import { getAllAssets, getAsset } from "@/lib/assets";
import { UniverseExperience } from "@/components/universe/UniverseExperience";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return UNIVERSES_REGISTRY.map((u) => ({ slug: u.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const universe = getUniverseBySlug(slug);
  if (!universe) {
    return { title: "Universe Not Found — KAYEN" };
  }
  return {
    title: `${universe.name} (${universe.code}) — KAYEN Omniverse`,
    description: universe.manifesto,
  };
}

export default async function UniversePage({ params }: PageProps) {
  const { slug } = await params;
  const idx = UNIVERSES_REGISTRY.findIndex((u) => u.slug === slug);
  if (idx === -1) notFound();

  const universe = UNIVERSES_REGISTRY[idx];
  const dimension = getDimensionById(universe.dimensionId) ?? MACRO_DIMENSIONS[0];
  const prevUniverse =
    UNIVERSES_REGISTRY[(idx - 1 + UNIVERSES_REGISTRY.length) % UNIVERSES_REGISTRY.length];
  const nextUniverse = UNIVERSES_REGISTRY[(idx + 1) % UNIVERSES_REGISTRY.length];

  const heroAsset = getAsset("brand/portal-hero");
  const crestAsset = getAsset("brand/kayen-crest");
  const dimensionMedallion = getAsset(dimension.medallionKey);
  const universeHero = universe.heroPlateKey ? getAsset(universe.heroPlateKey) : null;
  const universeAlt = universe.altPlateKey ? getAsset(universe.altPlateKey) : null;
  const allAssets = getAllAssets();

  return (
    <UniverseExperience
      universe={universe}
      dimension={dimension}
      prevUniverse={prevUniverse}
      nextUniverse={nextUniverse}
      heroAsset={universeHero ?? heroAsset}
      altAsset={universeAlt}
      crestAsset={crestAsset}
      dimensionMedallion={dimensionMedallion}
      allAssets={allAssets}
    />
  );
}
