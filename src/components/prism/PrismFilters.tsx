"use client";

import React from "react";
import { MACRO_DIMENSIONS } from "@/universes/registry";
import type { DimensionId } from "@/universes/types";
import { SIGNATURE_SWATCHES } from "@/lib/colorMath";

interface PrismFiltersProps {
  dimension: DimensionId | "all";
  selectedHex: string;
  loading: boolean;
  shownCount: number;
  totalCount: number;
  onSelectDimension: (dim: DimensionId | "all") => void;
  onSelectHex: (hex: string) => void;
}

export function PrismFilters({
  dimension,
  selectedHex,
  loading,
  shownCount,
  totalCount,
  onSelectDimension,
  onSelectHex,
}: PrismFiltersProps) {
  return (
    <div
      className="mt-8 rounded-3xl border p-5 backdrop-blur-xl"
      style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-surface)" }}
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
          <label
            className="flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] uppercase"
            style={{ borderColor: "var(--k-border)" }}
          >
            <span>Custom Hex</span>
            <input
              type="color"
              value={selectedHex || "#00FF66"}
              onChange={(e) => onSelectHex(e.target.value.toUpperCase())}
              className="h-4 w-4 cursor-pointer rounded-full border-0 bg-transparent"
            />
          </label>
          {selectedHex && (
            <button
              type="button"
              onClick={() => onSelectHex("")}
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
              onClick={() => onSelectHex(active ? "" : swatch.hex)}
              className="flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase transition hover:-translate-y-0.5"
              style={{
                borderColor: active ? swatch.hex : "var(--k-border)",
                backgroundColor: active ? "var(--k-bg-elevated)" : "transparent",
                boxShadow: active ? `0 0 18px ${swatch.hex}55` : "none",
              }}
            >
              <span className="h-3.5 w-3.5 rounded-full border border-white/25" style={{ backgroundColor: swatch.hex }} />
              <span>{swatch.name}</span>
            </button>
          );
        })}
      </div>

      <div
        className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4"
        style={{ borderColor: "var(--k-border)" }}
      >
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onSelectDimension("all")}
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
              onClick={() => onSelectDimension(d.id)}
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
          {loading ? "Syncing..." : `${shownCount} of ${totalCount} plates`}
        </span>
      </div>
    </div>
  );
}
