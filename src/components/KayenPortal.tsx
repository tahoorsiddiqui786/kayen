"use client";

import React, { useState } from "react";
import type { ThemeId } from "@/lib/themes";
import type { DimensionId } from "@/universes/types";
import type { ProcessedAsset } from "@/lib/assets";
import { useKayenTheme } from "./ThemeContext";
import { OmniverseCanvas } from "./OmniverseCanvas";
import { KayenHeader, type HeaderNavItem } from "./layout/KayenHeader";
import { KayenFooter } from "./layout/KayenFooter";
import { PortalHero } from "./portal/PortalHero";
import { ThemeConsole } from "./portal/ThemeConsole";
import { DimensionGrid } from "./portal/DimensionGrid";
import { UniverseGrid } from "./portal/UniverseGrid";
import { AssetVaultSection } from "./portal/AssetVaultSection";
import { StageOneDeck } from "./cinema/StageOneDeck";
import { CinemaLightbox } from "./cinema/CinemaLightbox";

const PORTAL_NAV: HeaderNavItem[] = [
  { label: "Themes", href: "#theme-console" },
  { label: "GLSL", href: "#cinema-core" },
  { label: "Universes", href: "#universes" },
  { label: "PRISM ↗", href: "/prism", accent: true },
  { label: "/lab", href: "/lab" },
];

interface KayenPortalProps {
  assetMap: Record<string, ProcessedAsset>;
  allAssets: ProcessedAsset[];
}

export function KayenPortal({ assetMap, allAssets }: KayenPortalProps) {
  const crestAsset = assetMap["brand/kayen-crest"] ?? null;
  const heroAsset = assetMap["brand/portal-hero"] ?? null;
  const veloceMedallion = assetMap["brand/medallion-veloce"] ?? null;
  const gothamOrderAsset = assetMap["universes/gotham-anarchy/knight-order"] ?? null;
  const gothamChaosAsset = assetMap["universes/gotham-anarchy/jester-chaos"] ?? null;
  const { themeId, setTheme } = useKayenTheme();
  const [activeDimension, setActiveDimension] = useState<DimensionId | "all">("all");
  const [cinemaIndex, setCinemaIndex] = useState<number | null>(null);

  const openCinemaByKey = (key: string) => {
    const idx = allAssets.findIndex((a) => a.key === key);
    if (idx !== -1) setCinemaIndex(idx);
  };

  const toggleOrderChaos = () => {
    const next: ThemeId = themeId === "jester-anarchy" ? "abyssal-blue" : "jester-anarchy";
    setTheme(next, { syncTypography: true, fracture: true });
  };

  return (
    <div
      className="relative min-h-screen"
      style={
        heroAsset
          ? ({ "--portal-hero-url": `url(${heroAsset.src})` } as React.CSSProperties)
          : undefined
      }
    >
      <OmniverseCanvas />

      <KayenHeader
        fixed
        subtitle="Omniverse // S3"
        crestSrc={crestAsset?.src}
        navItems={PORTAL_NAV}
        rightAction={
          <button
            type="button"
            onClick={toggleOrderChaos}
            className="shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.16em] uppercase transition-all duration-300 hover:scale-105"
            style={{
              borderColor: "var(--k-accent)",
              color: themeId === "jester-anarchy" ? "#050507" : "var(--k-accent)",
              backgroundColor: themeId === "jester-anarchy" ? "var(--k-accent)" : "transparent",
              boxShadow: "0 0 24px var(--k-glow)",
            }}
          >
            {themeId === "jester-anarchy" ? "Noir Order" : "Chaos"}
          </button>
        }
      />

      <PortalHero crestAsset={crestAsset} heroAsset={heroAsset} />
      <ThemeConsole />
      <StageOneDeck
        heroAsset={heroAsset}
        crestAsset={crestAsset}
        veloceMedallion={veloceMedallion}
        gothamOrderAsset={gothamOrderAsset}
        gothamChaosAsset={gothamChaosAsset}
        onOpenCinema={openCinemaByKey}
      />
      <DimensionGrid
        activeDimension={activeDimension}
        onSelectDimension={setActiveDimension}
        assetMap={assetMap}
      />
      <UniverseGrid activeDimension={activeDimension} />
      <AssetVaultSection assets={allAssets} onOpenIndex={setCinemaIndex} />
      <KayenFooter />

      <CinemaLightbox
        assets={allAssets}
        activeIndex={cinemaIndex}
        onClose={() => setCinemaIndex(null)}
        onChangeIndex={setCinemaIndex}
      />
    </div>
  );
}
