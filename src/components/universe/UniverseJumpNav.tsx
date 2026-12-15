"use client";

import React from "react";
import Link from "next/link";
import type { UniverseDefinition } from "@/universes/types";

interface UniverseJumpNavProps {
  prevUniverse: UniverseDefinition;
  nextUniverse: UniverseDefinition;
}

export function UniverseJumpNav({ prevUniverse, nextUniverse }: UniverseJumpNavProps) {
  return (
    <section className="relative z-10 mx-auto max-w-7xl px-4 pt-8 sm:px-8">
      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href={`/universe/${prevUniverse.slug}`}
          className="group flex flex-col justify-between rounded-2xl border p-6 backdrop-blur-xl transition-all hover:-translate-y-1 hover:border-[var(--k-accent)]"
          style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-surface)" }}
        >
          <span className="font-mono text-[10px] tracking-[0.22em] uppercase" style={{ color: "var(--k-text-muted)" }}>
            &larr; Previous Universe ({prevUniverse.code})
          </span>
          <span className="mt-2 font-[var(--font-display)] text-2xl font-extrabold transition-colors group-hover:text-[var(--k-accent)]">
            {prevUniverse.name}
          </span>
          <span className="mt-1 text-xs" style={{ color: "var(--k-text-muted)" }}>
            {prevUniverse.tagline}
          </span>
        </Link>

        <Link
          href={`/universe/${nextUniverse.slug}`}
          className="group flex flex-col justify-between rounded-2xl border p-6 text-right backdrop-blur-xl transition-all hover:-translate-y-1 hover:border-[var(--k-accent)]"
          style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-surface)" }}
        >
          <span className="font-mono text-[10px] tracking-[0.22em] uppercase" style={{ color: "var(--k-text-muted)" }}>
            Next Portal Jump ({nextUniverse.code}) &rarr;
          </span>
          <span className="mt-2 font-[var(--font-display)] text-2xl font-extrabold transition-colors group-hover:text-[var(--k-accent)]">
            {nextUniverse.name}
          </span>
          <span className="mt-1 text-xs" style={{ color: "var(--k-text-muted)" }}>
            {nextUniverse.tagline}
          </span>
        </Link>
      </div>
    </section>
  );
}
