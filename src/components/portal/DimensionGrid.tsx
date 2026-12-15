"use client";

import React from "react";
import { MACRO_DIMENSIONS } from "@/universes/registry";
import type { DimensionId } from "@/universes/types";
import type { ProcessedAsset } from "@/lib/assets";
import { useKayenTheme } from "@/components/ThemeContext";

interface DimensionGridProps {
  activeDimension: DimensionId | "all";
  onSelectDimension: (dim: DimensionId | "all") => void;
  crestAsset: ProcessedAsset | null;
  veloceMedallion: ProcessedAsset | null;
}

export function DimensionGrid({
  activeDimension,
  onSelectDimension,
  crestAsset,
  veloceMedallion,
}: DimensionGridProps) {
  const { setTheme } = useKayenTheme();

  return (
    <section id="dimensions" className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-8">
      <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs tracking-[0.24em] uppercase" style={{ color: "var(--k-accent)" }}>
            02 // Architectural Pillars
          </p>
          <h2 className="mt-2 font-[var(--font-display)] text-3xl font-bold sm:text-5xl">
            5 Macro-Dimensions
          </h2>
        </div>

        <button
          type="button"
          onClick={() => onSelectDimension("all")}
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
          const hasMedallion = dim.id === "speed-couture" && veloceMedallion;

          return (
            <button
              key={dim.id}
              type="button"
              onClick={() => {
                onSelectDimension(isSelected ? "all" : dim.id);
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
                <div className="mb-5 flex items-center justify-between">
                  <div
                    className="relative h-16 w-16 overflow-hidden rounded-full border bg-black"
                    style={{ borderColor: `${dim.accentHex}66`, boxShadow: `0 0 28px ${dim.accentHex}30` }}
                  >
                    {hasMedallion ? (
                      <img
                        src={veloceMedallion.src}
                        alt={`${dim.name} Sculpted Medallion`}
                        className="h-full w-full scale-110 object-cover transition-transform duration-700 group-hover:scale-125 group-hover:rotate-12"
                      />
                    ) : crestAsset ? (
                      <>
                        <img
                          src={crestAsset.src}
                          alt={`${dim.name} Emblem Frame`}
                          className="h-full w-full object-cover opacity-55 transition-transform duration-700 group-hover:scale-120"
                        />
                        <div className="absolute inset-0 mix-blend-color" style={{ backgroundColor: dim.accentHex }} />
                      </>
                    ) : null}
                  </div>
                  <span className="font-mono text-xs font-bold tracking-[0.25em]" style={{ color: dim.accentHex }}>
                    DIM {dim.roman}
                  </span>
                </div>

                <h3 className="font-[var(--font-display)] text-lg font-bold leading-snug">{dim.name}</h3>
                <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--k-text-muted)" }}>
                  {dim.description}
                </p>
              </div>

              <div
                className="mt-5 flex items-center justify-between border-t pt-3 font-mono text-[10px] tracking-[0.16em] uppercase"
                style={{ borderColor: "var(--k-border)" }}
              >
                <span style={{ color: dim.accentHex }}>
                  {hasMedallion ? "NB3 Medallion Live" : "NB3 Medallion Queued"}
                </span>
                <span className="opacity-60 transition-transform group-hover:translate-x-1">&rarr;</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
