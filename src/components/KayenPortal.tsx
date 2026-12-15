"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  THEME_LIST,
  TYPOGRAPHY_LIST,
  TYPOGRAPHY_PRESETS,
  type ThemeId,
} from "@/lib/themes";
import { MACRO_DIMENSIONS, UNIVERSES_REGISTRY } from "@/universes/registry";
import type { DimensionId } from "@/universes/types";
import type { ProcessedAsset } from "@/lib/assets";
import { useKayenTheme } from "./ThemeContext";
import { OmniverseCanvas } from "./OmniverseCanvas";
import { BespokeImage } from "./BespokeImage";
import { AutoMorphBadge } from "./AutoMorphBadge";
import { AudioToggle } from "./cinema/AudioToggle";
import { StageOneDeck } from "./cinema/StageOneDeck";
import { CinemaLightbox } from "./cinema/CinemaLightbox";

gsap.registerPlugin(ScrollTrigger);

interface KayenPortalProps {
  crestAsset: ProcessedAsset | null;
  heroAsset: ProcessedAsset | null;
  veloceMedallion: ProcessedAsset | null;
  allAssets: ProcessedAsset[];
}

export function KayenPortal({
  crestAsset,
  heroAsset,
  veloceMedallion,
  allAssets,
}: KayenPortalProps) {
  const { themeId, theme, typography, setTheme, setTypography } = useKayenTheme();
  const [activeDimension, setActiveDimension] = useState<DimensionId | "all">("all");
  const [heroTilt, setHeroTilt] = useState({ x: 0, y: 0 });
  const [cinemaIndex, setCinemaIndex] = useState<number | null>(null);
  const heroBgRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const openCinemaByKey = (key: string) => {
    const idx = allAssets.findIndex((a) => a.key === key);
    if (idx !== -1) setCinemaIndex(idx);
  };

  const visibleUniverses = useMemo(() => {
    if (activeDimension === "all") return UNIVERSES_REGISTRY;
    return UNIVERSES_REGISTRY.filter((u) => u.dimensionId === activeDimension);
  }, [activeDimension]);

  const activeTypoClass = TYPOGRAPHY_PRESETS[typography].className;

  // GSAP scroll parallax on full-bleed Nano Banana hero panorama
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (heroBgRef.current) {
        gsap.to(heroBgRef.current, {
          yPercent: 18,
          scale: 1.12,
          ease: "none",
          scrollTrigger: {
            trigger: "#portal-hero",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    });
    return () => ctx.revert();
  }, []);

  // GSAP subtle entrance whenever active dimension changes
  useEffect(() => {
    if (!gridRef.current) return;
    const cards = gridRef.current.querySelectorAll(".universe-card");
    gsap.fromTo(
      cards,
      { opacity: 0, y: 28 },
      {
        opacity: 1,
        y: 0,
        duration: 0.65,
        stagger: 0.055,
        ease: "power3.out",
        overwrite: "auto",
      }
    );
  }, [activeDimension]);

  const handleHeroPointerMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroTilt({ x: nx * 16, y: ny * 10 });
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
      {/* Live Three.js WebGL Dimensional Aurora */}
      <OmniverseCanvas />

      {/* Top Glass HUD Navigation */}
      <header
        className="fixed top-0 right-0 left-0 z-50 border-b backdrop-blur-xl transition-colors duration-500"
        style={{
          backgroundColor: "var(--k-surface)",
          borderColor: "var(--k-border)",
        }}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a href="#portal-hero" className="group flex shrink-0 items-center gap-3">
            {crestAsset && (
              <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-white/20 bg-black shadow-[0_0_24px_var(--k-glow)] transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
                <img
                  src={crestAsset.src}
                  alt="KAYEN Sculpted Obsidian Prism Crest"
                  className="h-full w-full scale-110 object-cover"
                />
              </div>
            )}
            <div className="flex flex-col leading-none">
              <span className="whitespace-nowrap font-[var(--font-display)] text-sm font-extrabold tracking-[0.28em] sm:text-base">
                KAYEN
              </span>
              <span
                className="mt-1 whitespace-nowrap font-mono text-[9px] tracking-[0.22em] uppercase"
                style={{ color: "var(--k-text-muted)" }}
              >
                Omniverse // S3
              </span>
            </div>
          </a>

          <nav className="hidden items-center gap-5 whitespace-nowrap font-mono text-[11px] tracking-[0.16em] uppercase lg:flex">
            <a href="#theme-console" className="shrink-0 opacity-80 transition hover:opacity-100">
              Themes
            </a>
            <a href="#cinema-core" className="shrink-0 opacity-80 transition hover:opacity-100">
              GLSL
            </a>
            <a href="#universes" className="shrink-0 opacity-80 transition hover:opacity-100">
              Universes
            </a>
            <Link
              href="/prism"
              className="shrink-0 font-bold transition hover:opacity-100"
              style={{ color: "var(--k-accent)" }}
            >
              PRISM ↗
            </Link>
            <Link
              href="/lab"
              className="shrink-0 opacity-80 transition hover:opacity-100"
            >
              /lab
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <AutoMorphBadge />
            <button
              type="button"
              title="Omniverse Command Palette (Ctrl+K)"
              onClick={() => window.dispatchEvent(new CustomEvent("kayen:open-palette"))}
              className="hidden shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.14em] uppercase transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)] sm:inline-flex"
              style={{ borderColor: "var(--k-border)", color: "var(--k-text-muted)" }}
            >
              Ctrl+K
            </button>
            <AudioToggle />
            <button
              type="button"
              onClick={toggleOrderChaos}
              className="shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.16em] uppercase transition-all duration-300 hover:scale-105"
              style={{
                borderColor: "var(--k-accent)",
                color: themeId === "jester-anarchy" ? "#050507" : "var(--k-accent)",
                backgroundColor:
                  themeId === "jester-anarchy" ? "var(--k-accent)" : "transparent",
                boxShadow: "0 0 24px var(--k-glow)",
              }}
            >
              {themeId === "jester-anarchy" ? "Noir Order" : "Chaos"}
            </button>
          </div>
        </div>
      </header>

      {/* ============================================================
          HERO PORTAL STAGE
      ============================================================ */}
      <section
        id="portal-hero"
        onMouseMove={handleHeroPointerMove}
        className="relative z-10 flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 pt-24 pb-16 sm:px-8"
      >
        {/* Full-Bleed Bespoke Nano Banana 3 Omniverse Panorama */}
        {heroAsset && (
          <div
            ref={heroBgRef}
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
          >
            <div
              className="h-full w-full transition-transform duration-700 ease-out"
              style={{
                transform: `translate3d(${-heroTilt.x}px, ${-heroTilt.y}px, 0) scale(1.06)`,
              }}
            >
              <BespokeImage
                asset={heroAsset}
                alt="KAYEN Omniverse Dimensional Gateway"
                sizes="100vw"
                priority
                className="h-full w-full"
                imgClassName={theme.polarity === "light" ? "opacity-30 contrast-125" : "opacity-65"}
              />
            </div>
            {/* Atmospheric Theme Vignette */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  theme.polarity === "light"
                    ? "radial-gradient(circle at 50% 45%, transparent 12%, var(--k-bg) 88%)"
                    : "radial-gradient(circle at 50% 42%, rgba(5,5,7,0.18) 0%, var(--k-bg) 86%)",
              }}
            />
          </div>
        )}

        {/* Sculpted Nano Banana Brand Crest Centerpiece */}
        <div className="mb-6 flex flex-col items-center gap-4">
          {crestAsset && (
            <div
              className="relative h-24 w-24 overflow-hidden rounded-full border p-1 sm:h-28 sm:w-28"
              style={{
                borderColor: "var(--k-border)",
                backgroundColor: "#050507",
                boxShadow: "0 0 60px var(--k-glow)",
              }}
            >
              <img
                src={crestAsset.src}
                alt="KAYEN Bespoke Obsidian Crystal Aperture Crest"
                className="h-full w-full rounded-full object-cover"
              />
            </div>
          )}

          <div
            className="flex flex-wrap items-center justify-center gap-2 rounded-full border px-4 py-1.5 font-mono text-[11px] tracking-[0.22em] uppercase backdrop-blur-md"
            style={{
              borderColor: "var(--k-border)",
              backgroundColor: "var(--k-surface)",
              color: "var(--k-accent)",
            }}
          >
            <span>5 Macro-Dimensions</span>
            <span className="opacity-40">•</span>
            <span>14+ Deep Universes</span>
            <span className="opacity-40">•</span>
            <span>Active: {theme.label}</span>
          </div>
        </div>

        {/* Monumental Kinetic Headline (Live Morph across 8 Typography Engines) */}
        <h1
          className={`select-none text-center transition-all duration-500 ${activeTypoClass}`}
          style={{
            fontSize: "clamp(4.4rem, 16.5vw, 14.5rem)",
          }}
        >
          KAYEN
        </h1>

        <p
          className="mt-5 max-w-2xl text-center text-sm leading-relaxed sm:text-base md:text-lg"
          style={{ color: "var(--k-text-muted)" }}
        >
          The Infinite Visual Omniverse — where{" "}
          <span style={{ color: "var(--k-text)" }} className="font-semibold">
            Gotham Noir &amp; Jester Chaos, Superhero Multiverses, 4D Outside-The-Universe Exoverse,
            Hypothetical What-If Realities, Luxury Kashir Craft, and Hyper-Photography
          </span>{" "}
          collide inside one 60 FPS WebGL &amp; Nano Banana 3 engine.
        </p>

        {/* Hero Action Bar */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#universes"
            className="rounded-full px-7 py-3 font-mono text-xs font-bold tracking-[0.2em] uppercase transition-transform duration-300 hover:scale-105"
            style={{
              backgroundColor: "var(--k-accent)",
              color: theme.polarity === "light" ? "#FFFFFF" : "#050507",
              boxShadow: "0 10px 35px var(--k-glow)",
            }}
          >
            Explore 14 Universes
          </a>
          <Link
            href="/prism"
            className="rounded-full border px-7 py-3 font-mono text-xs font-bold tracking-[0.2em] uppercase backdrop-blur-md transition-colors hover:border-[var(--k-accent)] hover:text-[var(--k-accent)]"
            style={{
              borderColor: "var(--k-border)",
              backgroundColor: "var(--k-surface)",
            }}
          >
            Open PRISM Vault ↗
          </Link>
          <a
            href="#theme-console"
            className="rounded-full border px-6 py-3 font-mono text-xs tracking-[0.2em] uppercase backdrop-blur-md transition-colors hover:border-[var(--k-accent)]"
            style={{
              borderColor: "var(--k-border)",
              backgroundColor: "var(--k-surface)",
            }}
          >
            Themes &amp; Text
          </a>
        </div>
      </section>

      {/* ============================================================
          SECTION 1: LIVE 14-THEME & 8-TYPOGRAPHY PLAYGROUND CONSOLE
      ============================================================ */}
      <section
        id="theme-console"
        className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-8"
      >
        <div
          className="rounded-3xl border p-6 backdrop-blur-xl sm:p-10"
          style={{
            borderColor: "var(--k-border)",
            backgroundColor: "var(--k-surface)",
          }}
        >
          <div className="flex flex-col justify-between gap-4 border-b pb-6 md:flex-row md:items-end" style={{ borderColor: "var(--k-border)" }}>
            <div>
              <p
                className="font-mono text-xs tracking-[0.24em] uppercase"
                style={{ color: "var(--k-accent)" }}
              >
                01 // Live Aesthetic &amp; Typography Matrix
              </p>
              <h2 className="mt-2 font-[var(--font-display)] text-2xl font-bold sm:text-4xl">
                14 Visual Skins &times; 8 Crazy Text Engines
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed sm:text-sm" style={{ color: "var(--k-text-muted)" }}>
              Click any theme below to live-morph the WebGL shader aurora, color polarity, atmospheric overlays (halftone dots / VHS scanlines), and kinetic typography across the entire Omniverse.
            </p>
          </div>

          {/* 14 Themes Grid */}
          <div className="mt-6">
            <div className="mb-3 font-mono text-[11px] tracking-[0.2em] uppercase" style={{ color: "var(--k-text-muted)" }}>
              Visual Themes ({THEME_LIST.length})
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
              {THEME_LIST.map((item) => {
                const active = item.id === themeId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTheme(item.id, { syncTypography: true })}
                    className="group cursor-pointer rounded-xl border p-2.5 text-left transition-all duration-300 hover:-translate-y-0.5"
                    style={{
                      borderColor: active ? item.tokens.accent : "var(--k-border)",
                      backgroundColor: active ? item.tokens.bgElevated : "transparent",
                      boxShadow: active ? `0 0 24px ${item.tokens.glow}` : "none",
                    }}
                  >
                    <div className="mb-2 flex items-center gap-1">
                      <span
                        className="h-3 w-3 rounded-full border border-white/25"
                        style={{ backgroundColor: item.tokens.bg }}
                      />
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: item.tokens.accent }}
                      />
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: item.tokens.accentAlt }}
                      />
                    </div>
                    <div className="truncate font-mono text-[10px] font-bold tracking-[0.14em] uppercase">
                      {item.shortLabel}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 8 Typography Modes */}
          <div className="mt-8">
            <div className="mb-3 font-mono text-[11px] tracking-[0.2em] uppercase" style={{ color: "var(--k-text-muted)" }}>
              Kinetic Typography Engines ({TYPOGRAPHY_LIST.length}) — Try mixing with any theme!
            </div>
            <div className="flex flex-wrap gap-2">
              {TYPOGRAPHY_LIST.map((preset) => {
                const active = preset.id === typography;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setTypography(preset.id)}
                    className="cursor-pointer rounded-full border px-4 py-2 font-mono text-xs tracking-[0.12em] uppercase transition-all"
                    style={{
                      borderColor: active ? "var(--k-accent)" : "var(--k-border)",
                      backgroundColor: active ? "var(--k-accent)" : "transparent",
                      color:
                        active
                          ? theme.polarity === "light"
                            ? "#FFFFFF"
                            : "#050507"
                          : "var(--k-text)",
                    }}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Live Typography Preview Banner */}
            <div
              className="mt-6 flex flex-col items-center justify-center overflow-hidden rounded-2xl border px-6 py-10 text-center"
              style={{
                borderColor: "var(--k-border)",
                backgroundColor: "var(--k-bg-elevated)",
              }}
            >
              <span
                className="mb-3 font-mono text-[10px] tracking-[0.28em] uppercase"
                style={{ color: "var(--k-text-muted)" }}
              >
                LIVE SPECIMEN // {TYPOGRAPHY_PRESETS[typography].label} — {TYPOGRAPHY_PRESETS[typography].vibe}
              </span>
              <div
                className={`transition-all duration-300 ${activeTypoClass}`}
                style={{ fontSize: "clamp(2.2rem, 7vw, 5.5rem)" }}
              >
                BEYOND REALITY
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 1.5: STAGE 1 CINEMA & GLSL SHADER CORE
      ============================================================ */}
      <StageOneDeck
        heroAsset={heroAsset}
        crestAsset={crestAsset}
        veloceMedallion={veloceMedallion}
        onOpenCinema={openCinemaByKey}
      />

      {/* ============================================================
          SECTION 2: THE 5 MACRO-DIMENSIONS (WITH NANO BANANA MEDALLIONS)
      ============================================================ */}
      <section id="dimensions" className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p
              className="font-mono text-xs tracking-[0.24em] uppercase"
              style={{ color: "var(--k-accent)" }}
            >
              02 // Architectural Pillars
            </p>
            <h2 className="mt-2 font-[var(--font-display)] text-3xl font-bold sm:text-5xl">
              5 Macro-Dimensions
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setActiveDimension("all")}
            className="w-fit cursor-pointer rounded-full border px-4 py-2 font-mono text-xs tracking-[0.16em] uppercase transition"
            style={{
              borderColor: activeDimension === "all" ? "var(--k-accent)" : "var(--k-border)",
              color: activeDimension === "all" ? "var(--k-accent)" : "var(--k-text-muted)",
            }}
          >
            Show All 14 Universes
          </button>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-5">
          {MACRO_DIMENSIONS.map((dim) => {
            const isSelected = activeDimension === dim.id;
            const hasBespokeMedallion = dim.id === "speed-couture" && veloceMedallion;

            return (
              <button
                key={dim.id}
                type="button"
                onClick={() => {
                  setActiveDimension(isSelected ? "all" : dim.id);
                  setTheme(dim.accentTheme, { syncTypography: true });
                }}
                className="group velocity-reactive flex cursor-pointer flex-col justify-between rounded-2xl border p-5 text-left backdrop-blur-xl transition-all duration-400 hover:-translate-y-1.5"
                style={{
                  borderColor: isSelected ? dim.accentHex : "var(--k-border)",
                  backgroundColor: "var(--k-surface)",
                  boxShadow: isSelected ? `0 0 36px ${dim.accentHex}33` : "none",
                }}
              >
                <div>
                  {/* Bespoke Sculpted Medallion Slot */}
                  <div className="mb-5 flex items-center justify-between">
                    <div
                      className="relative h-16 w-16 overflow-hidden rounded-full border bg-black"
                      style={{
                        borderColor: `${dim.accentHex}66`,
                        boxShadow: `0 0 28px ${dim.accentHex}30`,
                      }}
                    >
                      {hasBespokeMedallion ? (
                        <img
                          src={veloceMedallion.src}
                          alt={`${dim.name} Sculpted Nano Banana Medallion`}
                          className="h-full w-full scale-110 object-cover transition-transform duration-700 group-hover:scale-125 group-hover:rotate-12"
                        />
                      ) : crestAsset ? (
                        <>
                          <img
                            src={crestAsset.src}
                            alt={`${dim.name} Emblem Frame`}
                            className="h-full w-full object-cover opacity-55 transition-transform duration-700 group-hover:scale-120"
                          />
                          <div
                            className="absolute inset-0 mix-blend-color"
                            style={{ backgroundColor: dim.accentHex }}
                          />
                        </>
                      ) : null}
                    </div>

                    <span
                      className="font-mono text-xs font-bold tracking-[0.25em]"
                      style={{ color: dim.accentHex }}
                    >
                      DIM {dim.roman}
                    </span>
                  </div>

                  <h3 className="font-[var(--font-display)] text-lg font-bold leading-snug">
                    {dim.name}
                  </h3>
                  <p
                    className="mt-2 text-xs leading-relaxed"
                    style={{ color: "var(--k-text-muted)" }}
                  >
                    {dim.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t pt-3 font-mono text-[10px] tracking-[0.16em] uppercase" style={{ borderColor: "var(--k-border)" }}>
                  <span style={{ color: dim.accentHex }}>
                    {hasBespokeMedallion ? "NB3 Medallion Live" : "NB3 Medallion Queued"}
                  </span>
                  <span className="opacity-60 group-hover:translate-x-1 transition-transform">
                    &rarr;
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ============================================================
          SECTION 3: MODULAR UNIVERSE REGISTRY (14 PLUG-IN WORLDS)
      ============================================================ */}
      <section id="universes" className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p
              className="font-mono text-xs tracking-[0.24em] uppercase"
              style={{ color: "var(--k-accent)" }}
            >
              03 // Infinite Plug-in Registry
            </p>
            <h2 className="mt-2 font-[var(--font-display)] text-3xl font-bold sm:text-5xl">
              {activeDimension === "all"
                ? "All 14 Planned Universes"
                : MACRO_DIMENSIONS.find((d) => d.id === activeDimension)?.name}
            </h2>
          </div>
          <p className="font-mono text-xs uppercase tracking-[0.16em]" style={{ color: "var(--k-text-muted)" }}>
            Showing {visibleUniverses.length} of {UNIVERSES_REGISTRY.length} modular universes
          </p>
        </div>

        <div ref={gridRef} className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleUniverses.map((u) => (
            <article
              key={u.slug}
              className="universe-card velocity-reactive group flex flex-col justify-between rounded-2xl border p-6 backdrop-blur-xl transition-all duration-300 hover:border-[var(--k-accent)]"
              style={{
                borderColor: "var(--k-border)",
                backgroundColor: "var(--k-surface)",
              }}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className="rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-[0.18em]"
                    style={{
                      borderColor: "var(--k-border)",
                      color: "var(--k-accent)",
                    }}
                  >
                    {u.code}
                  </span>
                  <span
                    className="font-mono text-[10px] tracking-[0.18em] uppercase"
                    style={{ color: "var(--k-text-muted)" }}
                  >
                    {u.typography}
                  </span>
                </div>

                <h3 className="mt-4 font-[var(--font-display)] text-2xl font-extrabold tracking-tight">
                  {u.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--k-text-muted)" }}>
                  {u.tagline}
                </p>

                {/* Signature Mechanic Pill */}
                <div
                  className="mt-4 rounded-xl border p-3"
                  style={{
                    borderColor: "var(--k-border)",
                    backgroundColor: "var(--k-bg-elevated)",
                  }}
                >
                  <div
                    className="font-mono text-[9px] tracking-[0.22em] uppercase"
                    style={{ color: "var(--k-accent)" }}
                  >
                    Signature Mechanic
                  </div>
                  <div className="mt-1 text-xs font-medium">{u.signatureMechanic}</div>
                </div>

                {/* Deep Sub-Chapters Preview */}
                <div className="mt-4 space-y-2">
                  {u.chapters.map((ch) => (
                    <div
                      key={ch.title}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="truncate opacity-90">{ch.title}</span>
                      <div className="flex shrink-0 items-center gap-1">
                        {ch.paletteHint.map((hex) => (
                          <span
                            key={hex}
                            className="h-2.5 w-2.5 rounded-full border border-white/20"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t pt-4" style={{ borderColor: "var(--k-border)" }}>
                <Link
                  href={`/universe/${u.slug}`}
                  className="rounded-full px-4 py-1.5 font-mono text-[10px] font-bold tracking-[0.16em] uppercase transition hover:scale-105"
                  style={{
                    backgroundColor: "var(--k-accent)",
                    color: theme.polarity === "light" ? "#FFFFFF" : "#050507",
                  }}
                >
                  Enter Universe &rarr;
                </Link>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTheme(u.defaultTheme, { syncTypography: false, fracture: u.slug === "gotham-anarchy" });
                      setTypography(u.typography);
                    }}
                    className="cursor-pointer rounded-full border px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.14em] uppercase transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)]"
                    style={{ borderColor: "var(--k-border)" }}
                  >
                    Vibe
                  </button>
                  {u.altTheme && (
                    <button
                      type="button"
                      onClick={() => setTheme(u.altTheme!, { syncTypography: true, fracture: true })}
                      className="cursor-pointer font-mono text-[10px] tracking-[0.14em] uppercase opacity-75 transition hover:opacity-100"
                      style={{ color: "var(--k-accent-alt)" }}
                    >
                      Alt
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ============================================================
          SECTION 4: NANO BANANA 3 BESPOKE ASSET & COLOR-DNA PIPELINE
      ============================================================ */}
      <section id="pipeline" className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-8">
        <div className="mb-10">
          <p
            className="font-mono text-xs tracking-[0.24em] uppercase"
            style={{ color: "var(--k-accent)" }}
          >
            04 // 60 FPS Heavy-Image Pipeline (Sharp AVIF/WebP + Color DNA)
          </p>
          <h2 className="mt-2 font-[var(--font-display)] text-3xl font-bold sm:text-5xl">
            Stage 0 Bespoke Nano Banana 3 Vault
          </h2>
          <p className="mt-2 max-w-2xl text-sm" style={{ color: "var(--k-text-muted)" }}>
            Every raw Nano Banana master dropped into <code className="font-mono text-xs">raw-masters/</code> automatically compiles into multi-width AVIF &amp; WebP plates, BlurDataURLs, and 5-color Hex DNA via <code className="font-mono text-xs">npm run assets:process</code>.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {allAssets.map((asset, idx) => (
            <button
              key={asset.key}
              type="button"
              onClick={() => setCinemaIndex(idx)}
              className="group cursor-pointer overflow-hidden rounded-2xl border text-left backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[var(--k-accent)]"
              style={{
                borderColor: "var(--k-border)",
                backgroundColor: "var(--k-surface)",
              }}
            >
              <div className="relative">
                <BespokeImage
                  asset={asset}
                  alt={asset.key}
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="aspect-[4/3] w-full bg-black"
                  imgClassName="transition-transform duration-700 group-hover:scale-105"
                  showColorDna
                />
                <div className="pointer-events-none absolute top-3 right-3 rounded-full border border-white/20 bg-black/75 px-3 py-1 font-mono text-[9px] font-bold tracking-[0.18em] text-white uppercase opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100">
                  Open Theatre ↗
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="font-bold">{asset.key}</span>
                  <span style={{ color: "var(--k-accent)" }}>
                    {asset.width}&times;{asset.height}
                  </span>
                </div>
                <div
                  className="mt-2 flex flex-wrap gap-1.5 font-mono text-[10px]"
                  style={{ color: "var(--k-text-muted)" }}
                >
                  <span>{asset.variants.avif.length} AVIF sizes</span>
                  <span>•</span>
                  <span>{asset.variants.webp.length} WebP sizes</span>
                  <span>•</span>
                  <span>Luminance: {asset.colorDna.luminance}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Fullscreen Darkroom Cinema Theatre Lightbox */}
      <CinemaLightbox
        assets={allAssets}
        activeIndex={cinemaIndex}
        onClose={() => setCinemaIndex(null)}
        onChangeIndex={setCinemaIndex}
      />

      {/* Footer */}
      <footer
        className="relative z-10 mt-12 border-t px-4 py-12 sm:px-8"
        style={{
          borderColor: "var(--k-border)",
          backgroundColor: "var(--k-bg-elevated)",
        }}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="font-[var(--font-display)] text-lg font-extrabold tracking-[0.28em]">
              KAYEN // OMNIVERSE
            </div>
            <p className="mt-1 font-mono text-xs" style={{ color: "var(--k-text-muted)" }}>
              Next.js App Router · TypeScript · Tailwind v4 · GSAP · Lenis · Three.js · PostgreSQL (Drizzle) · Sharp · Nano Banana 3
            </p>
          </div>
          <div className="flex flex-wrap gap-2 font-mono text-[11px]" style={{ color: "var(--k-accent)" }}>
            <span className="rounded-full border px-3 py-1" style={{ borderColor: "var(--k-border)" }}>
              npm run dev
            </span>
            <span className="rounded-full border px-3 py-1" style={{ borderColor: "var(--k-border)" }}>
              npm run assets:process
            </span>
            <span className="rounded-full border px-3 py-1" style={{ borderColor: "var(--k-border)" }}>
              npm run db:push
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
