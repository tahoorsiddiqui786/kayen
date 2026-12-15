"use client";

import React from "react";
import Link from "next/link";
import type { UniverseDefinition } from "@/universes/types";
import { useKayenTheme } from "@/components/ThemeContext";
import { ColorDnaDots } from "@/components/ui/ColorDnaDots";

interface UniverseCardProps {
  universe: UniverseDefinition;
}

export function UniverseCard({ universe: u }: UniverseCardProps) {
  const { theme, setTheme, setTypography } = useKayenTheme();

  return (
    <article
      className="universe-card velocity-reactive group flex flex-col justify-between rounded-2xl border p-6 backdrop-blur-xl transition-all duration-300 hover:border-[var(--k-accent)]"
      style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-surface)" }}
    >
      <div>
        <div className="flex items-center justify-between">
          <span
            className="rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-[0.18em]"
            style={{ borderColor: "var(--k-border)", color: "var(--k-accent)" }}
          >
            {u.code}
          </span>
          <span className="font-mono text-[10px] tracking-[0.18em] uppercase" style={{ color: "var(--k-text-muted)" }}>
            {u.typography}
          </span>
        </div>

        <h3 className="mt-4 font-[var(--font-display)] text-2xl font-extrabold tracking-tight">{u.name}</h3>
        <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--k-text-muted)" }}>
          {u.tagline}
        </p>

        <div
          className="mt-4 rounded-xl border p-3"
          style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-bg-elevated)" }}
        >
          <div className="font-mono text-[9px] tracking-[0.22em] uppercase" style={{ color: "var(--k-accent)" }}>
            Signature Mechanic
          </div>
          <div className="mt-1 text-xs font-medium">{u.signatureMechanic}</div>
        </div>

        <div className="mt-4 space-y-2">
          {u.chapters.map((ch) => (
            <div key={ch.title} className="flex items-center justify-between gap-2 text-xs">
              <span className="truncate opacity-90">{ch.title}</span>
              <ColorDnaDots colors={ch.paletteHint} max={3} />
            </div>
          ))}
        </div>
      </div>

      <div
        className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t pt-4"
        style={{ borderColor: "var(--k-border)" }}
      >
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
  );
}
