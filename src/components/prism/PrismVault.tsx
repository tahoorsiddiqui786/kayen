"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { MACRO_DIMENSIONS } from "@/universes/registry";
import type { DimensionId } from "@/universes/types";
import type { PrismPlateItem } from "@/lib/prismCatalog";
import { SIGNATURE_SWATCHES } from "@/lib/colorMath";
import { OmniverseCanvas } from "@/components/OmniverseCanvas";
import { AutoMorphBadge } from "@/components/AutoMorphBadge";
import { AudioToggle } from "@/components/cinema/AudioToggle";
import { useKayenTheme } from "@/components/ThemeContext";
import { kayenAudio } from "@/lib/audioEngine";
import { PosterComposerModal } from "./PosterComposerModal";

type PlateWithScore = PrismPlateItem & { matchScore?: number };

interface PrismVaultProps {
  initialItems: PrismPlateItem[];
  initialNextCursor: string | null;
  totalCount: number;
}

export function PrismVault({
  initialItems,
  initialNextCursor,
  totalCount,
}: PrismVaultProps) {
  const { theme } = useKayenTheme();
  const [items, setItems] = useState<PlateWithScore[]>(initialItems);
  const [nextCursor, setNextCursor] = useState<string | null>(initialNextCursor);
  const [totalMatching, setTotalMatching] = useState<number>(totalCount);
  const [loading, setLoading] = useState(false);

  const [dimension, setDimension] = useState<DimensionId | "all">("all");
  const [selectedHex, setSelectedHex] = useState<string>("");
  const [query, setQuery] = useState("");
  const [pinned, setPinned] = useState<PrismPlateItem[]>([]);
  const [composerOpen, setComposerOpen] = useState(false);

  const fetchPlates = useCallback(
    async (opts: {
      dim: DimensionId | "all";
      hex: string;
      q: string;
      cursor?: string | null;
      append?: boolean;
    }) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set("limit", "18");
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

  // Refetch whenever filters change (debounced gently for typing)
  useEffect(() => {
    const id = window.setTimeout(() => {
      void fetchPlates({ dim: dimension, hex: selectedHex, q: query, cursor: null, append: false });
    }, 180);
    return () => window.clearTimeout(id);
  }, [dimension, selectedHex, query, fetchPlates]);

  const togglePin = (plate: PrismPlateItem) => {
    setPinned((prev) => {
      const exists = prev.some((p) => p.id === plate.id);
      if (exists) return prev.filter((p) => p.id !== plate.id);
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

  const autoPickFive = () => {
    const picks = items.slice(0, 5);
    setPinned(picks);
    kayenAudio.playPulse("chime");
  };

  return (
    <div className="relative min-h-screen pb-32">
      <OmniverseCanvas />

      {/* Top Glass HUD */}
      <header
        className="sticky top-0 z-50 border-b backdrop-blur-xl"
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
            <div className="flex flex-col">
              <span className="font-[var(--font-display)] text-sm font-extrabold tracking-[0.26em]">
                KAYEN // PRISM VAULT
              </span>
              <span
                className="font-mono text-[10px] tracking-[0.2em] uppercase"
                style={{ color: "var(--k-text-muted)" }}
              >
                OKLab Color-DNA &amp; Moodboard Engine
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <AutoMorphBadge />
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("kayen:open-palette"))}
              className="hidden shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase transition hover:border-[var(--k-accent)] sm:inline-flex"
              style={{ borderColor: "var(--k-border)", color: "var(--k-text-muted)" }}
            >
              Ctrl+K
            </button>
            <AudioToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 pt-12 sm:px-8">
        {/* Header & Search Bar */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p
              className="font-mono text-xs tracking-[0.24em] uppercase"
              style={{ color: "var(--k-accent)" }}
            >
              Realm 10 // Cross-Universe Visual Brain (Cursor-Paginated)
            </p>
            <h1 className="mt-2 font-[var(--font-display)] text-4xl font-extrabold tracking-tight sm:text-6xl">
              PRISM Color-DNA Vault
            </h1>
            <p
              className="mt-2 max-w-2xl text-sm leading-relaxed"
              style={{ color: "var(--k-text-muted)" }}
            >
              Search across all 14 Universes using perceptual <strong>OKLab Color-DNA</strong> matching. Pin up to 5 plates to compose &amp; export a 1600&times;2000 high-res editorial moodboard poster.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search vibe, lens, universe (e.g. aerochrome, gotham, 4D)..."
              className="w-full rounded-full border px-5 py-2.5 text-xs outline-none backdrop-blur-md focus:border-[var(--k-accent)] sm:w-80"
              style={{
                borderColor: "var(--k-border)",
                backgroundColor: "var(--k-surface)",
              }}
            />
            <button
              type="button"
              onClick={triggerRoulette}
              className="cursor-pointer rounded-full border px-4 py-2.5 font-mono text-[10px] font-bold tracking-[0.18em] uppercase transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)]"
              style={{
                borderColor: "var(--k-border)",
                backgroundColor: "var(--k-surface)",
              }}
            >
              Portal Roulette
            </button>
          </div>
        </div>

        {/* OKLab Perceptual Color-DNA Spectrum Picker */}
        <div
          className="mt-8 rounded-3xl border p-5 backdrop-blur-xl"
          style={{
            borderColor: "var(--k-border)",
            backgroundColor: "var(--k-surface)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] uppercase">
              <span style={{ color: "var(--k-accent)" }}>OKLAB COLOR-DNA WHEEL</span>
              {selectedHex && (
                <span className="rounded-full border px-2.5 py-0.5 text-[10px]" style={{ borderColor: "var(--k-border)" }}>
                  Sorting by {selectedHex.toUpperCase()}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <label className="flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] uppercase" style={{ borderColor: "var(--k-border)" }}>
                <span>Custom Hex</span>
                <input
                  type="color"
                  value={selectedHex || "#00FF66"}
                  onChange={(e) => setSelectedHex(e.target.value.toUpperCase())}
                  className="h-4 w-4 cursor-pointer rounded-full border-0 bg-transparent"
                />
              </label>
              {selectedHex && (
                <button
                  type="button"
                  onClick={() => setSelectedHex("")}
                  className="cursor-pointer font-mono text-[10px] uppercase opacity-70 hover:opacity-100"
                >
                  Clear Color &times;
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {SIGNATURE_SWATCHES.map((swatch) => {
              const active = selectedHex.toUpperCase() === swatch.hex.toUpperCase();
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() => setSelectedHex(active ? "" : swatch.hex)}
                  className="flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase transition hover:-translate-y-0.5"
                  style={{
                    borderColor: active ? swatch.hex : "var(--k-border)",
                    backgroundColor: active ? "var(--k-bg-elevated)" : "transparent",
                    boxShadow: active ? `0 0 18px ${swatch.hex}55` : "none",
                  }}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-white/25"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <span>{swatch.name}</span>
                </button>
              );
            })}
          </div>

          {/* Macro-Dimension Filter Rail */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4" style={{ borderColor: "var(--k-border)" }}>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setDimension("all")}
                className="cursor-pointer rounded-full border px-3.5 py-1 font-mono text-[10px] font-bold tracking-[0.16em] uppercase transition"
                style={{
                  borderColor: dimension === "all" ? "var(--k-accent)" : "var(--k-border)",
                  color: dimension === "all" ? "var(--k-accent)" : "var(--k-text-muted)",
                }}
              >
                All Dimensions
              </button>
              {MACRO_DIMENSIONS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDimension(d.id)}
                  className="cursor-pointer rounded-full border px-3.5 py-1 font-mono text-[10px] font-bold tracking-[0.14em] uppercase transition"
                  style={{
                    borderColor: dimension === d.id ? d.accentHex : "var(--k-border)",
                    color: dimension === d.id ? d.accentHex : "var(--k-text-muted)",
                  }}
                >
                  DIM {d.roman} · {d.name.split(",")[0]}
                </button>
              ))}
            </div>

            <span className="font-mono text-[10px] tracking-[0.18em] uppercase" style={{ color: "var(--k-text-muted)" }}>
              {loading ? "Syncing..." : `${items.length} of ${totalMatching} plates`}
            </span>
          </div>
        </div>

        {/* Multi-Column Editorial Masonry Vault */}
        <div className="mt-10 columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
          {items.map((item) => {
            const isPinned = pinned.some((p) => p.id === item.id);
            const pinIndex = pinned.findIndex((p) => p.id === item.id);
            return (
              <article
                key={item.id}
                className="break-inside-avoid overflow-hidden rounded-2xl border backdrop-blur-xl transition-all duration-300 hover:border-[var(--k-accent)]"
                style={{
                  borderColor: isPinned ? "var(--k-accent)" : "var(--k-border)",
                  backgroundColor: "var(--k-surface)",
                  boxShadow: isPinned ? "0 0 28px var(--k-glow)" : "none",
                }}
              >
                <div className={`relative w-full overflow-hidden bg-black ${item.aspectClass}`}>
                  <img
                    src={item.src}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  />

                  {/* Top Badges */}
                  <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full border border-white/20 bg-black/75 px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-[0.18em] text-white uppercase backdrop-blur-md">
                      {item.universeCode}
                    </span>
                    {item.isBespokeMaster && (
                      <span
                        className="rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-[0.16em] text-black uppercase"
                        style={{ backgroundColor: "var(--k-accent)" }}
                      >
                        NB3 MASTER
                      </span>
                    )}
                    {typeof item.matchScore === "number" && (
                      <span className="rounded-full border border-emerald-400/50 bg-black/80 px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-[0.14em] text-emerald-300 uppercase backdrop-blur-md">
                        {item.matchScore}% OKLAB
                      </span>
                    )}
                  </div>

                  {/* Pin to Moodboard Button */}
                  <button
                    type="button"
                    onClick={() => togglePin(item)}
                    className="absolute top-3 right-3 cursor-pointer rounded-full border px-3 py-1 font-mono text-[10px] font-bold tracking-[0.16em] uppercase backdrop-blur-md transition hover:scale-105"
                    style={{
                      borderColor: isPinned ? "var(--k-accent)" : "rgba(255,255,255,0.28)",
                      backgroundColor: isPinned ? "var(--k-accent)" : "rgba(5,5,7,0.78)",
                      color: isPinned ? "#050507" : "#FFFFFF",
                    }}
                  >
                    {isPinned ? `Pinned #${pinIndex + 1}` : "+ Pin"}
                  </button>
                </div>

                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono text-[10px] tracking-[0.18em] uppercase"
                      style={{ color: "var(--k-accent)" }}
                    >
                      {item.aesthetic}
                    </span>
                    <div className="flex items-center gap-1">
                      {item.palette.slice(0, 4).map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          title={`Match OKLab color ${hex}`}
                          onClick={() => setSelectedHex(hex)}
                          className="h-3 w-3 cursor-pointer rounded-full border border-white/25 transition hover:scale-125"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <h3 className="mt-2 font-[var(--font-display)] text-lg font-bold leading-snug">
                    {item.title}
                  </h3>
                  <p
                    className="mt-1 line-clamp-2 text-xs leading-relaxed"
                    style={{ color: "var(--k-text-muted)" }}
                  >
                    {item.subtitle}
                  </p>

                  <div
                    className="mt-4 flex items-center justify-between border-t pt-3 font-mono text-[10px]"
                    style={{ borderColor: "var(--k-border)" }}
                  >
                    <span className="truncate opacity-65">{item.universeName}</span>
                    <Link
                      href={`/universe/${item.universeSlug}`}
                      className="shrink-0 font-bold tracking-[0.14em] uppercase transition hover:underline"
                      style={{ color: "var(--k-accent)" }}
                    >
                      Enter &rarr;
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Cursor-Paginated Load More */}
        {nextCursor && (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                void fetchPlates({
                  dim: dimension,
                  hex: selectedHex,
                  q: query,
                  cursor: nextCursor,
                  append: true,
                })
              }
              className="cursor-pointer rounded-full border px-8 py-3 font-mono text-xs font-bold tracking-[0.2em] uppercase transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)] disabled:opacity-50"
              style={{
                borderColor: "var(--k-border)",
                backgroundColor: "var(--k-surface)",
              }}
            >
              {loading ? "Loading Next Cursor..." : "Load Next Slice (Cursor)"}
            </button>
          </div>
        )}
      </main>

      {/* Floating Bottom "Pick 5 -> Auto-Moodboard" Dock */}
      <div className="fixed right-4 bottom-5 left-4 z-50 mx-auto max-w-4xl">
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 shadow-[0_24px_70px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
          style={{
            borderColor: pinned.length > 0 ? "var(--k-accent)" : "var(--k-border)",
            backgroundColor: "var(--k-bg-elevated)",
          }}
        >
          <div className="flex items-center gap-3">
            <span
              className="rounded-full border px-3 py-1 font-mono text-[10px] font-bold tracking-[0.18em] uppercase"
              style={{ borderColor: "var(--k-accent)", color: "var(--k-accent)" }}
            >
              MOODBOARD {pinned.length} / 5
            </span>
            <div className="hidden items-center gap-1.5 sm:flex">
              {pinned.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => togglePin(p)}
                  title={`Remove ${p.title}`}
                  className="h-9 w-9 cursor-pointer overflow-hidden rounded-lg border border-white/25 transition hover:opacity-70"
                >
                  <img src={p.src} alt={p.title} className="h-full w-full object-cover" />
                </button>
              ))}
              {pinned.length === 0 && (
                <span className="font-mono text-[11px]" style={{ color: "var(--k-text-muted)" }}>
                  Pin up to 5 plates across any universe to generate a 1600&times;2000 poster
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {pinned.length === 0 ? (
              <button
                type="button"
                onClick={autoPickFive}
                className="cursor-pointer rounded-full border px-4 py-2 font-mono text-[10px] font-bold tracking-[0.16em] uppercase transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)]"
                style={{ borderColor: "var(--k-border)" }}
              >
                Auto-Pick 5
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setPinned([])}
                  className="cursor-pointer font-mono text-[10px] tracking-[0.16em] uppercase opacity-70 hover:opacity-100"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => setComposerOpen(true)}
                  className="cursor-pointer rounded-full px-5 py-2 font-mono text-[10px] font-bold tracking-[0.18em] uppercase transition hover:scale-105"
                  style={{
                    backgroundColor: "var(--k-accent)",
                    color: theme.polarity === "light" ? "#FFFFFF" : "#050507",
                    boxShadow: "0 0 24px var(--k-glow)",
                  }}
                >
                  Compose Poster &rarr;
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <PosterComposerModal
        plates={pinned}
        open={composerOpen}
        onClose={() => setComposerOpen(false)}
      />
    </div>
  );
}
