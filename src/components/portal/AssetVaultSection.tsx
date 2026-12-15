"use client";

import React from "react";
import type { ProcessedAsset } from "@/lib/assets";
import { BespokeImage } from "@/components/BespokeImage";

interface AssetVaultSectionProps {
  assets: ProcessedAsset[];
  onOpenIndex: (index: number) => void;
}

export function AssetVaultSection({ assets, onOpenIndex }: AssetVaultSectionProps) {
  return (
    <section id="pipeline" className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-8">
      <div className="mb-10">
        <p className="font-mono text-xs tracking-[0.24em] uppercase" style={{ color: "var(--k-accent)" }}>
          04 // 60 FPS Heavy-Image Pipeline (Sharp AVIF/WebP + Color DNA)
        </p>
        <h2 className="mt-2 font-[var(--font-display)] text-3xl font-bold sm:text-5xl">
          Bespoke Nano Banana 3 Vault
        </h2>
        <p className="mt-2 max-w-2xl text-sm" style={{ color: "var(--k-text-muted)" }}>
          Every raw Nano Banana master in <code className="font-mono text-xs">raw-masters/</code> compiles into multi-width AVIF &amp; WebP plates, BlurDataURLs, and 5-color Hex DNA via <code className="font-mono text-xs">npm run assets:process</code>.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {assets.map((asset, idx) => (
          <button
            key={asset.key}
            type="button"
            onClick={() => onOpenIndex(idx)}
            className="group cursor-pointer overflow-hidden rounded-2xl border text-left backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[var(--k-accent)]"
            style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-surface)" }}
          >
            <div className="relative">
              <BespokeImage
                asset={asset}
                alt={asset.key}
                sizes="(max-width: 768px) 100vw, 33vw"
                className="aspect-[4/3] w-full bg-black"
                imgClassName="transition-transform duration-700 group-hover:scale-105"
                showColorDna
              />
              <div className="pointer-events-none absolute top-3 right-3 rounded-full border border-white/20 bg-black/75 px-3 py-1 font-mono text-[9px] font-bold tracking-[0.18em] text-white uppercase opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100">
                Open Theatre ↗
              </div>
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="font-bold">{asset.key}</span>
                <span style={{ color: "var(--k-accent)" }}>
                  {asset.width}&times;{asset.height}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[10px]" style={{ color: "var(--k-text-muted)" }}>
                <span>{asset.variants.avif.length} AVIF sizes</span>
                <span>&bull;</span>
                <span>{asset.variants.webp.length} WebP sizes</span>
                <span>&bull;</span>
                <span>Luminance: {asset.colorDna.luminance}</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
