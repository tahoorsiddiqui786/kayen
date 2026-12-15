"use client";

import React, { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { MACRO_DIMENSIONS, UNIVERSES_REGISTRY } from "@/universes/registry";
import type { DimensionId } from "@/universes/types";
import { UniverseCard } from "./UniverseCard";

interface UniverseGridProps {
  activeDimension: DimensionId | "all";
}

export function UniverseGrid({ activeDimension }: UniverseGridProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);

  const visibleUniverses = useMemo(() => {
    if (activeDimension === "all") return UNIVERSES_REGISTRY;
    return UNIVERSES_REGISTRY.filter((u) => u.dimensionId === activeDimension);
  }, [activeDimension]);

  useEffect(() => {
    if (!gridRef.current) return;
    const cards = gridRef.current.querySelectorAll(".universe-card");
    gsap.fromTo(
      cards,
      { opacity: 0, y: 28 },
      { opacity: 1, y: 0, duration: 0.65, stagger: 0.055, ease: "power3.out", overwrite: "auto" }
    );
  }, [activeDimension]);

  return (
    <section id="universes" className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-8">
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs tracking-[0.24em] uppercase" style={{ color: "var(--k-accent)" }}>
            03 // Infinite Plug-in Registry
          </p>
          <h2 className="mt-2 font-[var(--font-display)] text-3xl font-bold sm:text-5xl">
            {activeDimension === "all"
              ? "All 14 Playable Universes"
              : MACRO_DIMENSIONS.find((d) => d.id === activeDimension)?.name}
          </h2>
        </div>
        <p className="font-mono text-xs tracking-[0.16em] uppercase" style={{ color: "var(--k-text-muted)" }}>
          Showing {visibleUniverses.length} of {UNIVERSES_REGISTRY.length} modular universes
        </p>
      </div>

      <div ref={gridRef} className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visibleUniverses.map((u) => (
          <UniverseCard key={u.slug} universe={u} />
        ))}
      </div>
    </section>
  );
}
