"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { MacroDimension, UniverseDefinition } from "@/universes/types";
import type { ProcessedAsset } from "@/lib/assets";
import { TYPOGRAPHY_PRESETS } from "@/lib/themes";
import { useKayenTheme } from "@/components/ThemeContext";
import { OmniverseCanvas } from "@/components/OmniverseCanvas";
import { AutoMorphBadge } from "@/components/AutoMorphBadge";
import { AudioToggle } from "@/components/cinema/AudioToggle";
import { DepthDiorama } from "@/components/cinema/DepthDiorama";
import { HorizontalRunway } from "@/components/cinema/HorizontalRunway";
import { SHADER_PRESETS, ShaderPlate, type ShaderMode } from "@/components/cinema/ShaderPlate";
import { SplitCurtain } from "@/components/cinema/SplitCurtain";
import { OpticalLoupe } from "@/components/cinema/OpticalLoupe";
import { CinemaLightbox } from "@/components/cinema/CinemaLightbox";
import { kayenAudio } from "@/lib/audioEngine";

interface UniverseExperienceProps {
  universe: UniverseDefinition;
  dimension: MacroDimension;
  prevUniverse: UniverseDefinition;
  nextUniverse: UniverseDefinition;
  heroAsset: ProcessedAsset | null;
  crestAsset: ProcessedAsset | null;
  veloceMedallion: ProcessedAsset | null;
  allAssets: ProcessedAsset[];
}

export function UniverseExperience({
  universe,
  dimension,
  prevUniverse,
  nextUniverse,
  heroAsset,
  crestAsset,
  veloceMedallion,
  allAssets,
}: UniverseExperienceProps) {
  const { themeId, theme, typography, setTheme, setTypography } = useKayenTheme();
  const [activeShader, setActiveShader] = useState<ShaderMode>(universe.defaultShader);
  const [isAltPolarity, setIsAltPolarity] = useState(false);
  const [cinemaIndex, setCinemaIndex] = useState<number | null>(null);
  const prevSlugRef = useRef<string | null>(null);

  // Apply Universe theme when navigating between universes, while preserving random-on-refresh!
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
    setTheme(nextAlt ? universe.altTheme : universe.defaultTheme, {
      syncTypography: true,
      fracture: true,
    });
    if (nextAlt && universe.slug === "gotham-anarchy") {
      setActiveShader("chaos-fracture");
    } else if (!nextAlt && universe.slug === "gotham-anarchy") {
      setActiveShader("teal-orange");
    }
  };

  const activeTypoClass = TYPOGRAPHY_PRESETS[typography].className;
  const focalEmblem =
    universe.dimensionId === "speed-couture" && veloceMedallion
      ? veloceMedallion
      : crestAsset;
  const plateSrc = heroAsset?.src ?? focalEmblem?.src ?? "";
  const loupeSrc = focalEmblem?.src ?? plateSrc;

  return (
    <div
      className="relative min-h-screen pb-24"
      style={
        heroAsset
          ? ({ "--portal-hero-url": `url(${heroAsset.src})` } as React.CSSProperties)
          : undefined
      }
    >
      <OmniverseCanvas />

      {/* Top Universe HUD */}
      <header
        className="sticky top-0 z-50 border-b backdrop-blur-xl transition-colors duration-500"
        style={{
          backgroundColor: "var(--k-surface)",
          borderColor: "var(--k-border)",
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-[0.16em] uppercase transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)]"
              style={{ borderColor: "var(--k-border)" }}
            >
              &larr; Portal
            </Link>
            <div className="hidden flex-col sm:flex">
              <span className="font-mono text-[10px] font-bold tracking-[0.22em] uppercase" style={{ color: "var(--k-accent)" }}>
                DIM {dimension.roman} &bull; {universe.code}
              </span>
              <span className="font-[var(--font-display)] text-sm font-extrabold tracking-[0.16em]">
                {universe.name}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <AutoMorphBadge />
            <AudioToggle />

            {universe.altTheme && (
              <button
                type="button"
                onClick={togglePolarity}
                className="cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.16em] uppercase transition-all hover:scale-105"
                style={{
                  borderColor: "var(--k-accent)",
                  backgroundColor: isAltPolarity ? "var(--k-accent)" : "transparent",
                  color:
                    isAltPolarity
                      ? theme.polarity === "light"
                        ? "#FFFFFF"
                        : "#050507"
                      : "var(--k-accent)",
                  boxShadow: "0 0 22px var(--k-glow)",
                }}
              >
                {isAltPolarity ? "Restore Primary" : "Flip Polarity"}
              </button>
            )}

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("kayen:open-palette"))}
              className="hidden shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase transition hover:border-[var(--k-accent)] sm:inline-flex"
              style={{ borderColor: "var(--k-border)", color: "var(--k-text-muted)" }}
            >
              Ctrl+K
            </button>
          </div>
        </div>
      </header>

      {/* ============================================================
          UNIVERSE MONUMENTAL HERO
      ============================================================ */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pt-14 pb-10 sm:px-8 sm:pt-20">
        <div className="mb-5 flex flex-wrap items-center gap-2.5 font-mono text-[11px] tracking-[0.22em] uppercase">
          <span
            className="rounded-full border px-3.5 py-1 font-bold"
            style={{
              borderColor: "var(--k-accent)",
              color: "var(--k-accent)",
              backgroundColor: "var(--k-surface)",
            }}
          >
            {universe.code} // DIM {dimension.roman}: {dimension.name}
          </span>
          <span
            className="rounded-full border px-3.5 py-1"
            style={{
              borderColor: "var(--k-border)",
              color: "var(--k-text-muted)",
            }}
          >
            Active Skin: {theme.label}
          </span>
          <span
            className="rounded-full border px-3.5 py-1"
            style={{
              borderColor: "var(--k-border)",
              color: "var(--k-text-muted)",
            }}
          >
            Text: {TYPOGRAPHY_PRESETS[typography].label}
          </span>
        </div>

        <h1
          className={`max-w-5xl transition-all duration-500 ${activeTypoClass}`}
          style={{ fontSize: "clamp(3rem, 9.5vw, 7.6rem)" }}
        >
          {universe.name}
        </h1>

        <p
          className="mt-6 max-w-3xl text-base leading-relaxed sm:text-lg"
          style={{ color: "var(--k-text-muted)" }}
        >
          {universe.manifesto}
        </p>

        {/* Multi-Layer 3D Depth Parallax Diorama Showcase */}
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

      {/* ============================================================
          HORIZONTAL EDITORIAL RUNWAY (DEEP SUB-CHAPTERS)
      ============================================================ */}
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

      {/* ============================================================
          UNIVERSE SIGNATURE INTERACTIVE MECHANIC STAGE
      ============================================================ */}
      <section
        id="signature-stage"
        className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-8"
      >
        <div
          className="overflow-hidden rounded-3xl border backdrop-blur-xl"
          style={{
            borderColor: "var(--k-border)",
            backgroundColor: "var(--k-surface)",
          }}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-4"
            style={{ borderColor: "var(--k-border)" }}
          >
            <div>
              <span
                className="font-mono text-[10px] tracking-[0.24em] uppercase"
                style={{ color: "var(--k-accent)" }}
              >
                SIGNATURE MECHANIC // {universe.mechanicKind.toUpperCase()}
              </span>
              <h2 className="mt-0.5 font-[var(--font-display)] text-xl font-bold sm:text-2xl">
                {universe.signatureMechanic}
              </h2>
            </div>

            {allAssets.length > 0 && (
              <button
                type="button"
                onClick={() => setCinemaIndex(0)}
                className="cursor-pointer rounded-full border px-4 py-1.5 font-mono text-[10px] font-bold tracking-[0.16em] uppercase transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)]"
                style={{ borderColor: "var(--k-border)" }}
              >
                Fullscreen Theatre ↗
              </button>
            )}
          </div>

          {universe.mechanicKind === "split-curtain" && plateSrc && (
            <SplitCurtain
              leftSrc={plateSrc}
              alt={universe.name}
              leftLabel={universe.mechanicConfig.leftLabel ?? "REALITY A"}
              rightLabel={universe.mechanicConfig.rightLabel ?? "REALITY B"}
              className="aspect-[16/9] max-h-[560px] w-full"
            />
          )}

          {universe.mechanicKind === "optical-loupe" && loupeSrc && (
            <OpticalLoupe
              src={loupeSrc}
              alt={`${universe.name} Macro Inspection`}
              zoom={3.4}
              lensSize={210}
              label={universe.mechanicConfig.loupeLabel ?? "100MP MACRO LOUPE"}
              className="aspect-[16/9] max-h-[560px] w-full"
            />
          )}

          {universe.mechanicKind === "glsl-stage" && plateSrc && (
            <>
              <ShaderPlate
                src={plateSrc}
                alt={`${universe.name} GLSL Stage`}
                mode={activeShader}
                className="aspect-[16/9] max-h-[560px] w-full"
              />
              <div
                className="flex flex-wrap items-center justify-between gap-2 border-t px-6 py-4"
                style={{ borderColor: "var(--k-border)" }}
              >
                <div className="flex flex-wrap gap-2">
                  {SHADER_PRESETS.map((preset) => {
                    const active = activeShader === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setActiveShader(preset.id);
                          kayenAudio.playPulse(
                            preset.id === "chaos-fracture" ? "fracture" : "chime"
                          );
                        }}
                        className="cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.14em] uppercase transition"
                        style={{
                          borderColor: active ? "var(--k-accent)" : "var(--k-border)",
                          backgroundColor: active ? "var(--k-accent)" : "transparent",
                          color: active ? "#050507" : "var(--k-text)",
                        }}
                      >
                        {preset.shortLabel}
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono text-[11px]" style={{ color: "var(--k-text-muted)" }}>
                  Dedicated Nano Banana 3 plate drop slots wired &amp; ready
                </span>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ============================================================
          SEAMLESS PORTAL JUMP: PREV / NEXT UNIVERSE
      ============================================================ */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pt-8 sm:px-8">
        <div className="grid gap-4 md:grid-cols-2">
          <Link
            href={`/universe/${prevUniverse.slug}`}
            className="group flex flex-col justify-between rounded-2xl border p-6 backdrop-blur-xl transition-all hover:-translate-y-1 hover:border-[var(--k-accent)]"
            style={{
              borderColor: "var(--k-border)",
              backgroundColor: "var(--k-surface)",
            }}
          >
            <span className="font-mono text-[10px] tracking-[0.22em] uppercase" style={{ color: "var(--k-text-muted)" }}>
              &larr; Previous Universe ({prevUniverse.code})
            </span>
            <span className="mt-2 font-[var(--font-display)] text-2xl font-extrabold group-hover:text-[var(--k-accent)] transition-colors">
              {prevUniverse.name}
            </span>
            <span className="mt-1 text-xs" style={{ color: "var(--k-text-muted)" }}>
              {prevUniverse.tagline}
            </span>
          </Link>

          <Link
            href={`/universe/${nextUniverse.slug}`}
            className="group flex flex-col justify-between rounded-2xl border p-6 text-right backdrop-blur-xl transition-all hover:-translate-y-1 hover:border-[var(--k-accent)]"
            style={{
              borderColor: "var(--k-border)",
              backgroundColor: "var(--k-surface)",
            }}
          >
            <span className="font-mono text-[10px] tracking-[0.22em] uppercase" style={{ color: "var(--k-text-muted)" }}>
              Next Portal Jump ({nextUniverse.code}) &rarr;
            </span>
            <span className="mt-2 font-[var(--font-display)] text-2xl font-extrabold group-hover:text-[var(--k-accent)] transition-colors">
              {nextUniverse.name}
            </span>
            <span className="mt-1 text-xs" style={{ color: "var(--k-text-muted)" }}>
              {nextUniverse.tagline}
            </span>
          </Link>
        </div>
      </section>

      <CinemaLightbox
        assets={allAssets}
        activeIndex={cinemaIndex}
        onClose={() => setCinemaIndex(null)}
        onChangeIndex={setCinemaIndex}
      />
    </div>
  );
}
