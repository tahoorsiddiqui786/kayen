"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { ProcessedAsset } from "@/lib/assets";
import { OmniverseCanvas } from "@/components/OmniverseCanvas";
import { AutoMorphBadge } from "@/components/AutoMorphBadge";
import { AudioToggle } from "./AudioToggle";
import { StageOneDeck } from "./StageOneDeck";
import { CinemaLightbox } from "./CinemaLightbox";

interface LabClientProps {
  heroAsset: ProcessedAsset | null;
  crestAsset: ProcessedAsset | null;
  veloceMedallion: ProcessedAsset | null;
  allAssets: ProcessedAsset[];
}

export function LabClient({
  heroAsset,
  crestAsset,
  veloceMedallion,
  allAssets,
}: LabClientProps) {
  const [cinemaIndex, setCinemaIndex] = useState<number | null>(null);

  const openByKey = (key: string) => {
    const idx = allAssets.findIndex((a) => a.key === key);
    if (idx !== -1) setCinemaIndex(idx);
  };

  return (
    <div className="relative min-h-screen pb-24">
      <OmniverseCanvas />

      <header
        className="sticky top-0 z-50 border-b backdrop-blur-xl"
        style={{
          backgroundColor: "var(--k-surface)",
          borderColor: "var(--k-border)",
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-[0.16em] uppercase transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)]"
              style={{ borderColor: "var(--k-border)" }}
            >
              &larr; Portal
            </Link>
            <div className="flex flex-col">
              <span className="font-[var(--font-display)] text-sm font-extrabold tracking-[0.26em]">
                KAYEN // /LAB
              </span>
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: "var(--k-text-muted)" }}>
                Infinite Experimental Sandbox
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <AutoMorphBadge />
            <AudioToggle />
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-12 sm:px-8">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-[10px] tracking-[0.24em] uppercase" style={{ borderColor: "var(--k-border)", color: "var(--k-accent)" }}>
          <span>Stage 1 Active</span>
          <span>&bull;</span>
          <span>Rust WASM &amp; Audio-Reactive Slots Ready</span>
        </div>
        <h1 className="font-[var(--font-display)] text-4xl font-extrabold tracking-tight sm:text-6xl">
          The Infinite Visual Laboratory
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed sm:text-base" style={{ color: "var(--k-text-muted)" }}>
          Dedicated drop-zone for every crazy shader, GPU experiment, Rust WebAssembly particle engine, and AI visual remix we build across KAYEN.
        </p>
      </div>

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
