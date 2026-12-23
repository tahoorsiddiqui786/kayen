"use client";

import React, { useEffect, useRef, useState } from "react";
import type { MacroDimension, UniverseDefinition } from "@/universes/types";
import type { ProcessedAsset } from "@/lib/assets";
import { TYPOGRAPHY_PRESETS } from "@/lib/themes";
import { useKayenTheme } from "@/components/ThemeContext";
import { OmniverseCanvas } from "@/components/OmniverseCanvas";
import { KayenHeader } from "@/components/layout/KayenHeader";
import { DepthDiorama } from "@/components/cinema/DepthDiorama";
import { HorizontalRunway } from "@/components/cinema/HorizontalRunway";
import type { ShaderMode } from "@/components/cinema/ShaderPlate";
import { CinemaLightbox } from "@/components/cinema/CinemaLightbox";
import { kayenAudio } from "@/lib/audioEngine";
import { SignatureMechanicStage } from "./SignatureMechanicStage";
import { UniverseJumpNav } from "./UniverseJumpNav";

interface UniverseExperienceProps {
  universe: UniverseDefinition;
  dimension: MacroDimension;
  prevUniverse: UniverseDefinition;
  nextUniverse: UniverseDefinition;
  heroAsset: ProcessedAsset | null;
  altAsset?: ProcessedAsset | null;
  crestAsset: ProcessedAsset | null;
  dimensionMedallion: ProcessedAsset | null;
  allAssets: ProcessedAsset[];
}

export function UniverseExperience({
  universe,
  dimension,
  prevUniverse,
  nextUniverse,
  heroAsset,
  altAsset = null,
  crestAsset,
  dimensionMedallion,
  allAssets,
}: UniverseExperienceProps) {
  const { themeId, theme, typography, setTheme, setTypography } = useKayenTheme();
  const [activeShader, setActiveShader] = useState<ShaderMode>(universe.defaultShader);
  const [isAltPolarity, setIsAltPolarity] = useState(false);
  const [cinemaIndex, setCinemaIndex] = useState<number | null>(null);
  const prevSlugRef = useRef<string | null>(null);

  useEffect(() => {
    setActiveShader(universe.defaultShader);
    setIsAltPolarity(false);
    if (prevSlugRef.current !== null && prevSlugRef.current !== universe.slug) {
      setTheme(universe.defaultTheme, { syncTypography: false, fracture: false });
      setTypography(universe.typography);
    }
    prevSlugRef.current = universe.slug;
  }, [universe, setTheme, setTypography]);

  const togglePolarity = () => {
    if (!universe.altTheme) return;
    const nextAlt = !isAltPolarity;
    setIsAltPolarity(nextAlt);
    setTheme(nextAlt ? universe.altTheme : universe.defaultTheme, { syncTypography: true, fracture: true });
    if (universe.slug === "gotham-anarchy") {
      setActiveShader(nextAlt ? "chaos-fracture" : "teal-orange");
    }
  };

  const activeTypoClass = TYPOGRAPHY_PRESETS[typography].className;
  const focalEmblem = dimensionMedallion ?? crestAsset;
  const activeHero = isAltPolarity && altAsset ? altAsset : heroAsset;
  const plateSrc = activeHero?.src ?? focalEmblem?.src ?? "";
  const primaryPlateSrc = heroAsset?.src ?? focalEmblem?.src ?? "";
  const altPlateSrc = altAsset?.src;
  const loupeSrc = focalEmblem?.src ?? plateSrc;

  return (
    <div
      className="relative min-h-screen pb-24"
      style={activeHero ? ({ "--portal-hero-url": `url(${activeHero.src})` } as React.CSSProperties) : undefined}
    >
      <OmniverseCanvas />

      <KayenHeader
        backHref="/"
        brandTitle={universe.name}
        subtitle={`DIM ${dimension.roman} · ${universe.code}`}
        rightAction={
          universe.altTheme ? (
            <button
              type="button"
              onClick={togglePolarity}
              className="shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.14em] uppercase transition-all hover:scale-105"
              style={{
                borderColor: "var(--k-accent)",
                backgroundColor: isAltPolarity ? "var(--k-accent)" : "transparent",
                color: isAltPolarity ? (theme.polarity === "light" ? "#FFFFFF" : "#050507") : "var(--k-accent)",
                boxShadow: "0 0 22px var(--k-glow)",
              }}
            >
              {isAltPolarity ? "Primary" : "Polarity"}
            </button>
          ) : undefined
        }
      />

      <section className="relative z-10 mx-auto max-w-7xl px-4 pt-14 pb-10 sm:px-8 sm:pt-20">
        <div className="mb-5 flex flex-wrap items-center gap-2.5 font-mono text-[11px] tracking-[0.22em] uppercase">
          <span
            className="rounded-full border px-3.5 py-1 font-bold"
            style={{ borderColor: "var(--k-accent)", color: "var(--k-accent)", backgroundColor: "var(--k-surface)" }}
          >
            {universe.code} // DIM {dimension.roman}: {dimension.name}
          </span>
          <span className="rounded-full border px-3.5 py-1" style={{ borderColor: "var(--k-border)", color: "var(--k-text-muted)" }}>
            Skin: {theme.label}
          </span>
          <span className="rounded-full border px-3.5 py-1" style={{ borderColor: "var(--k-border)", color: "var(--k-text-muted)" }}>
            Text: {TYPOGRAPHY_PRESETS[typography].label}
          </span>
        </div>

        <h1 className={`max-w-5xl transition-all duration-500 ${activeTypoClass}`} style={{ fontSize: "clamp(3rem, 9.5vw, 7.6rem)" }}>
          {universe.name}
        </h1>
        <p className="mt-6 max-w-3xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--k-text-muted)" }}>
          {universe.manifesto}
        </p>

        {plateSrc && (
          <div className="mt-10">
            <DepthDiorama
              backdropSrc={plateSrc}
              foregroundSrc={focalEmblem?.src}
              badge={`${universe.code} // ${themeId.toUpperCase()}`}
              title={universe.tagline}
              subtitle={`Signature Mechanic: ${universe.signatureMechanic}`}
              accentColors={universe.chapters[0]?.paletteHint ?? ["#E5B567", "#38D9F5"]}
            />
          </div>
        )}
      </section>

      {plateSrc && (
        <HorizontalRunway
          universeName={universe.name}
          chapters={universe.chapters}
          plateSrc={plateSrc}
          onSelectShader={(mode) => {
            setActiveShader(mode);
            kayenAudio.playPulse(mode === "chaos-fracture" ? "fracture" : "chime");
            document.getElementById("signature-stage")?.scrollIntoView({ behavior: "smooth" });
          }}
        />
      )}

      <SignatureMechanicStage
        universe={universe}
        plateSrc={primaryPlateSrc}
        altPlateSrc={altPlateSrc}
        loupeSrc={loupeSrc}
        activeShader={activeShader}
        onSelectShader={setActiveShader}
        onOpenCinema={allAssets.length > 0 ? () => setCinemaIndex(0) : undefined}
      />

      <UniverseJumpNav prevUniverse={prevUniverse} nextUniverse={nextUniverse} />

      <CinemaLightbox
        assets={allAssets}
        activeIndex={cinemaIndex}
        onClose={() => setCinemaIndex(null)}
        onChangeIndex={setCinemaIndex}
      />
    </div>
  );
}
