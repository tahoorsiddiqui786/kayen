"use client";

import React, { useMemo, useState } from "react";
import type { ProcessedAsset } from "@/lib/assets";
import { OmniverseCanvas } from "@/components/OmniverseCanvas";
import { KayenHeader } from "@/components/layout/KayenHeader";
import { StageOneDeck } from "./StageOneDeck";
import { CinemaLightbox } from "./CinemaLightbox";
import { ParticleShatter, type ParticleSpecimen } from "./ParticleShatter";
import { FastApiAiConsole } from "./FastApiAiConsole";

interface LabClientProps {
  assetMap: Record<string, ProcessedAsset>;
  allAssets: ProcessedAsset[];
}

const SPECIMEN_LABELS: Record<string, string> = {
  "brand/kayen-crest": "K-Crest",
  "brand/portal-hero": "Portal",
  "brand/medallion-cinema": "Gotham/Chaos",
  "brand/medallion-earth": "Kashir Silk",
  "brand/medallion-veloce": "Carbon Veloce",
  "brand/medallion-whatif": "Mercury What-If",
  "brand/medallion-exoverse": "Exoverse 4D",
};

export function LabClient({ assetMap, allAssets }: LabClientProps) {
  const [cinemaIndex, setCinemaIndex] = useState<number | null>(null);

  const heroAsset = assetMap["brand/portal-hero"] ?? null;
  const crestAsset = assetMap["brand/kayen-crest"] ?? null;
  const veloceMedallion = assetMap["brand/medallion-veloce"] ?? null;

  const particleSpecimens = useMemo<ParticleSpecimen[]>(
    () =>
      allAssets.map((a) => ({
        key: a.key,
        label: SPECIMEN_LABELS[a.key] ?? a.key.split("/").pop() ?? a.key,
        src: a.src,
      })),
    [allAssets]
  );

  const openByKey = (key: string) => {
    const idx = allAssets.findIndex((a) => a.key === key);
    if (idx !== -1) setCinemaIndex(idx);
  };

  return (
    <div className="relative min-h-screen pb-24">
      <OmniverseCanvas />
      <KayenHeader backHref="/" brandTitle="KAYEN // /LAB" subtitle="Infinite Experimental Sandbox" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-12 sm:px-8">
        <div
          className="mb-4 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-[10px] tracking-[0.24em] uppercase"
          style={{ borderColor: "var(--k-border)", color: "var(--k-accent)" }}
        >
          <span>GPU Particle Shatter Live</span>
          <span>&bull;</span>
          <span>FastAPI Ethics &amp; OKLab Workbench</span>
        </div>
        <h1 className="font-[var(--font-display)] text-4xl font-extrabold tracking-tight sm:text-6xl">
          The Infinite Visual Laboratory
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed sm:text-base" style={{ color: "var(--k-text-muted)" }}>
          Dedicated playground for WebGL particle photo disintegration, 6-mode GLSL color science, 100MP optical inspection, and FastAPI AI pipelines.
        </p>
      </div>

      <ParticleShatter specimens={particleSpecimens} />
      <FastApiAiConsole />

      <StageOneDeck
        heroAsset={heroAsset}
        crestAsset={crestAsset}
        veloceMedallion={veloceMedallion}
        onOpenCinema={openByKey}
      />

      <CinemaLightbox
        assets={allAssets}
        activeIndex={cinemaIndex}
        onClose={() => setCinemaIndex(null)}
        onChangeIndex={setCinemaIndex}
      />
    </div>
  );
}
