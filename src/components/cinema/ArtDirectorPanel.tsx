"use client";

import React, { useEffect, useState } from "react";
import type { ProcessedAsset } from "@/lib/assets";
import { ColorDnaDots } from "@/components/ui/ColorDnaDots";

interface CritiqueResult {
  engine: string;
  title: string;
  harmony: string;
  keyProfile: string;
  lightingRig: string;
  recommendedLut: string;
  metrics: {
    avgLightness: number;
    contrastSpan: number;
    avgChroma: number;
    peakChroma: number;
    hueSpreadDeg: number;
  };
  editorialNote: string;
}

interface ArtDirectorPanelProps {
  assets: ProcessedAsset[];
}

export function ArtDirectorPanel({ assets }: ArtDirectorPanelProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [critique, setCritique] = useState<CritiqueResult | null>(null);
  const [loading, setLoading] = useState(false);

  const active = assets[selectedIdx] ?? assets[0];

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    setLoading(true);
    void fetch("/api/ai/critique", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: active.key,
        palette: active.colorDna.palette,
        aesthetic: `${active.colorDna.luminance} studio plate`,
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setCritique(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [active]);

  if (!active) return null;

  return (
    <section className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-8">
      <div
        className="overflow-hidden rounded-3xl border backdrop-blur-xl"
        style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-surface)" }}
      >
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-4"
          style={{ borderColor: "var(--k-border)" }}
        >
          <div>
            <span className="font-mono text-[10px] tracking-[0.24em] uppercase" style={{ color: "var(--k-accent)" }}>
              LAB EXPERIMENT 04 // AI ART DIRECTOR &amp; CINEMATOGRAPHY CRITIC
            </span>
            <h2 className="mt-0.5 font-[var(--font-display)] text-xl font-bold sm:text-2xl">
              Automated Color-Science &amp; Lighting Breakdown
            </h2>
          </div>
          {critique && (
            <span className="rounded-full border px-3 py-1 font-mono text-[10px] uppercase opacity-75" style={{ borderColor: "var(--k-border)" }}>
              Engine: {critique.engine}
            </span>
          )}
        </div>

        <div className="grid gap-6 p-6 lg:grid-cols-[260px_1fr]">
          {/* Plate Selector */}
          <div className="space-y-2">
            {assets.map((asset, idx) => (
              <button
                key={asset.key}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className="flex w-full cursor-pointer items-center gap-3 rounded-xl border p-2 text-left transition"
                style={{
                  borderColor: idx === selectedIdx ? "var(--k-accent)" : "var(--k-border)",
                  backgroundColor: idx === selectedIdx ? "var(--k-bg-elevated)" : "transparent",
                }}
              >
                <img src={asset.src} alt={asset.key} className="h-10 w-10 shrink-0 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-mono text-[10px] font-bold">{asset.key.split("/").pop()}</div>
                  <div className="mt-1">
                    <ColorDnaDots colors={asset.colorDna.palette} max={5} />
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Critique Readout */}
          <div
            className="flex flex-col justify-between rounded-2xl border p-6"
            style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-bg-elevated)" }}
          >
            {loading || !critique ? (
              <div className="py-16 text-center font-mono text-xs uppercase opacity-60">
                Analyzing OKLab Harmony &amp; Lighting Rig...
              </div>
            ) : (
              <>
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase">
                    <span className="rounded-full border px-3 py-1 font-bold" style={{ borderColor: "var(--k-accent)", color: "var(--k-accent)" }}>
                      {critique.harmony}
                    </span>
                    <span className="rounded-full border px-3 py-1 opacity-75" style={{ borderColor: "var(--k-border)" }}>
                      {critique.keyProfile}
                    </span>
                    <span className="rounded-full border px-3 py-1 opacity-75" style={{ borderColor: "var(--k-border)" }}>
                      Recommended LUT: {critique.recommendedLut}
                    </span>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed sm:text-base">{critique.editorialNote}</p>

                  <div className="mt-5 rounded-xl border p-4" style={{ borderColor: "var(--k-border)" }}>
                    <div className="font-mono text-[9px] tracking-[0.22em] uppercase" style={{ color: "var(--k-accent)" }}>
                      Recommended Studio / Cinema Lighting Rig
                    </div>
                    <div className="mt-1 text-xs font-medium sm:text-sm">{critique.lightingRig}</div>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3 font-mono text-xs sm:grid-cols-4">
                  <div className="rounded-xl border p-3" style={{ borderColor: "var(--k-border)" }}>
                    <div className="text-[9px] opacity-55">AVG LIGHTNESS</div>
                    <div className="mt-1 font-bold">{(critique.metrics.avgLightness * 100).toFixed(1)}%</div>
                  </div>
                  <div className="rounded-xl border p-3" style={{ borderColor: "var(--k-border)" }}>
                    <div className="text-[9px] opacity-55">TONAL LATITUDE</div>
                    <div className="mt-1 font-bold">{(critique.metrics.contrastSpan * 100).toFixed(1)}%</div>
                  </div>
                  <div className="rounded-xl border p-3" style={{ borderColor: "var(--k-border)" }}>
                    <div className="text-[9px] opacity-55">PEAK CHROMA</div>
                    <div className="mt-1 font-bold">{critique.metrics.peakChroma.toFixed(3)}</div>
                  </div>
                  <div className="rounded-xl border p-3" style={{ borderColor: "var(--k-border)" }}>
                    <div className="text-[9px] opacity-55">HUE SPREAD</div>
                    <div className="mt-1 font-bold">{critique.metrics.hueSpreadDeg}&deg;</div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
