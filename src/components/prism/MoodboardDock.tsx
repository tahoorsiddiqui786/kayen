"use client";

import React from "react";
import type { PrismPlateItem } from "@/lib/prismCatalog";
import { useKayenTheme } from "@/components/ThemeContext";

interface MoodboardDockProps {
  pinned: PrismPlateItem[];
  onTogglePin: (plate: PrismPlateItem) => void;
  onAutoPick: () => void;
  onClear: () => void;
  onCompose: () => void;
}

export function MoodboardDock({
  pinned,
  onTogglePin,
  onAutoPick,
  onClear,
  onCompose,
}: MoodboardDockProps) {
  const { theme } = useKayenTheme();

  return (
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
            className="whitespace-nowrap rounded-full border px-3 py-1 font-mono text-[10px] font-bold tracking-[0.18em] uppercase"
            style={{ borderColor: "var(--k-accent)", color: "var(--k-accent)" }}
          >
            MOODBOARD {pinned.length} / 5
          </span>
          <div className="hidden items-center gap-1.5 sm:flex">
            {pinned.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onTogglePin(p)}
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
              onClick={onAutoPick}
              className="cursor-pointer whitespace-nowrap rounded-full border px-4 py-2 font-mono text-[10px] font-bold tracking-[0.16em] uppercase transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)]"
              style={{ borderColor: "var(--k-border)" }}
            >
              Auto-Pick 5
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onClear}
                className="cursor-pointer font-mono text-[10px] tracking-[0.16em] uppercase opacity-70 hover:opacity-100"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={onCompose}
                className="cursor-pointer whitespace-nowrap rounded-full px-5 py-2 font-mono text-[10px] font-bold tracking-[0.18em] uppercase transition hover:scale-105"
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
  );
}
