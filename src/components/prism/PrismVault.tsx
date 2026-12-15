"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { DimensionId } from "@/universes/types";
import type { PrismPlateItem } from "@/lib/prismCatalog";
import { SIGNATURE_SWATCHES } from "@/lib/colorMath";
import { OmniverseCanvas } from "@/components/OmniverseCanvas";
import { KayenHeader } from "@/components/layout/KayenHeader";
import { kayenAudio } from "@/lib/audioEngine";
import { PrismFilters } from "./PrismFilters";
import { PrismPlateCard } from "./PrismPlateCard";
import { MoodboardDock } from "./MoodboardDock";
import { PosterComposerModal } from "./PosterComposerModal";

type PlateWithScore = PrismPlateItem & { matchScore?: number };

interface PrismVaultProps {
  initialItems: PrismPlateItem[];
  initialNextCursor: string | null;
  totalCount: number;
}

export function PrismVault({ initialItems, initialNextCursor, totalCount }: PrismVaultProps) {
  const [items, setItems] = useState<PlateWithScore[]>(initialItems);
  const [nextCursor, setNextCursor] = useState<string | null>(initialNextCursor);
  const [totalMatching, setTotalMatching] = useState<number>(totalCount);
  const [loading, setLoading] = useState(false);

  const [dimension, setDimension] = useState<DimensionId | "all">("all");
  const [selectedHex, setSelectedHex] = useState("");
  const [query, setQuery] = useState("");
  const [pinned, setPinned] = useState<PrismPlateItem[]>([]);
  const [composerOpen, setComposerOpen] = useState(false);

  const fetchPlates = useCallback(
    async (opts: { dim: DimensionId | "all"; hex: string; q: string; cursor?: string | null; append?: boolean }) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ limit: "18" });
        if (opts.dim !== "all") params.set("dimension", opts.dim);
        if (opts.hex) params.set("hex", opts.hex);
        if (opts.q.trim()) params.set("q", opts.q.trim());
        if (opts.cursor) params.set("cursor", opts.cursor);

        const res = await fetch(`/api/plates?${params.toString()}`);
        const data = await res.json();
        setItems((prev) => (opts.append ? [...prev, ...(data.items ?? [])] : (data.items ?? [])));
        setNextCursor(data.nextCursor ?? null);
        setTotalMatching(data.totalMatching ?? 0);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const id = window.setTimeout(() => {
      void fetchPlates({ dim: dimension, hex: selectedHex, q: query, cursor: null, append: false });
    }, 180);
    return () => window.clearTimeout(id);
  }, [dimension, selectedHex, query, fetchPlates]);

  const togglePin = (plate: PrismPlateItem) => {
    setPinned((prev) => {
      if (prev.some((p) => p.id === plate.id)) return prev.filter((p) => p.id !== plate.id);
      if (prev.length >= 5) return prev;
      kayenAudio.playPulse("chime");
      return [...prev, plate];
    });
  };

  const triggerRoulette = () => {
    const pick = SIGNATURE_SWATCHES[Math.floor(Math.random() * SIGNATURE_SWATCHES.length)];
    setDimension("all");
    setQuery("");
    setSelectedHex(pick.hex);
    kayenAudio.playPulse("fracture");
  };

  return (
    <div className="relative min-h-screen pb-32">
      <OmniverseCanvas />
      <KayenHeader backHref="/" brandTitle="KAYEN // PRISM" subtitle="OKLab Color-DNA & Moodboards" />

      <main className="relative z-10 mx-auto max-w-7xl px-4 pt-12 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.24em] uppercase" style={{ color: "var(--k-accent)" }}>
              Realm 10 // Cross-Universe Visual Brain (Cursor-Paginated)
            </p>
            <h1 className="mt-2 font-[var(--font-display)] text-4xl font-extrabold tracking-tight sm:text-6xl">
              PRISM Color-DNA Vault
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed" style={{ color: "var(--k-text-muted)" }}>
              Search across all 14 Universes using perceptual <strong>OKLab Color-DNA</strong> matching. Pin up to 5 plates to export a 1600&times;2000 editorial poster.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search vibe, lens, universe..."
              className="w-full rounded-full border px-5 py-2.5 text-xs outline-none backdrop-blur-md focus:border-[var(--k-accent)] sm:w-72"
              style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-surface)" }}
            />
            <button
              type="button"
              onClick={triggerRoulette}
              className="cursor-pointer whitespace-nowrap rounded-full border px-4 py-2.5 font-mono text-[10px] font-bold tracking-[0.18em] uppercase transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)]"
              style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-surface)" }}
            >
              Portal Roulette
            </button>
          </div>
        </div>

        <PrismFilters
          dimension={dimension}
          selectedHex={selectedHex}
          loading={loading}
          shownCount={items.length}
          totalCount={totalMatching}
          onSelectDimension={setDimension}
          onSelectHex={setSelectedHex}
        />

        <div className="mt-10 columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
          {items.map((item) => (
            <PrismPlateCard
              key={item.id}
              item={item}
              pinIndex={pinned.findIndex((p) => p.id === item.id)}
              onTogglePin={togglePin}
              onSelectHex={setSelectedHex}
            />
          ))}
        </div>

        {nextCursor && (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              disabled={loading}
              onClick={() => void fetchPlates({ dim: dimension, hex: selectedHex, q: query, cursor: nextCursor, append: true })}
              className="cursor-pointer rounded-full border px-8 py-3 font-mono text-xs font-bold tracking-[0.2em] uppercase transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)] disabled:opacity-50"
              style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-surface)" }}
            >
              {loading ? "Loading Next Cursor..." : "Load Next Slice (Cursor)"}
            </button>
          </div>
        )}
      </main>

      <MoodboardDock
        pinned={pinned}
        onTogglePin={togglePin}
        onAutoPick={() => {
          setPinned(items.slice(0, 5));
          kayenAudio.playPulse("chime");
        }}
        onClear={() => setPinned([])}
        onCompose={() => setComposerOpen(true)}
      />

      <PosterComposerModal plates={pinned} open={composerOpen} onClose={() => setComposerOpen(false)} />
    </div>
  );
}
