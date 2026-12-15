"use client";

import React from "react";
import Link from "next/link";
import type { PrismPlateItem } from "@/lib/prismCatalog";
import { ColorDnaDots } from "@/components/ui/ColorDnaDots";

interface PrismPlateCardProps {
  item: PrismPlateItem & { matchScore?: number };
  pinIndex: number; // -1 if not pinned
  onTogglePin: (plate: PrismPlateItem) => void;
  onSelectHex: (hex: string) => void;
}

export function PrismPlateCard({
  item,
  pinIndex,
  onTogglePin,
  onSelectHex,
}: PrismPlateCardProps) {
  const isPinned = pinIndex >= 0;

  return (
    <article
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

        <button
          type="button"
          onClick={() => onTogglePin(item)}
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
          <span className="font-mono text-[10px] tracking-[0.18em] uppercase" style={{ color: "var(--k-accent)" }}>
            {item.aesthetic}
          </span>
          <ColorDnaDots colors={item.palette} max={4} size="md" onSelectHex={onSelectHex} />
        </div>

        <h3 className="mt-2 font-[var(--font-display)] text-lg font-bold leading-snug">{item.title}</h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed" style={{ color: "var(--k-text-muted)" }}>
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
}
