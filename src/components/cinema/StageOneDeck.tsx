"use client";

import React, { useState } from "react";
import type { ProcessedAsset } from "@/lib/assets";
import { SHADER_PRESETS, ShaderPlate, type ShaderMode } from "./ShaderPlate";
import { OpticalLoupe } from "./OpticalLoupe";
import { SplitCurtain } from "./SplitCurtain";
import { kayenAudio } from "@/lib/audioEngine";

interface StageOneDeckProps {
  heroAsset: ProcessedAsset | null;
  crestAsset: ProcessedAsset | null;
  veloceMedallion: ProcessedAsset | null;
  gothamOrderAsset?: ProcessedAsset | null;
  gothamChaosAsset?: ProcessedAsset | null;
  onOpenCinema?: (assetKey: string) => void;
}

/**
 * Interactive Stage 1 Cinema & GLSL Shader Core Deck
 * Showcases real GPU shaders, 100MP optical loupe, and reality split-curtain comparison.
 */
export function StageOneDeck({
  heroAsset,
  crestAsset,
  veloceMedallion,
  gothamOrderAsset = null,
  gothamChaosAsset = null,
  onOpenCinema,
}: StageOneDeckProps) {
  const [shaderMode, setShaderMode] = useState<ShaderMode>("chaos-fracture");
  const [loupeTarget, setLoupeTarget] = useState<"crest" | "veloce">("crest");
  const [curtainPreset, setCurtainPreset] = useState<"chaos" | "infrared">("chaos");

  const activeLoupeAsset = loupeTarget === "crest" ? crestAsset : veloceMedallion;

  return (
    <section id="cinema-core" className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-8">
      <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p
            className="font-mono text-xs tracking-[0.24em] uppercase"
            style={{ color: "var(--k-accent)" }}
          >
            Stage 1 // GPU Shaders, Optical Loupe &amp; Reality Curtain
          </p>
          <h2 className="mt-2 font-[var(--font-display)] text-3xl font-bold sm:text-5xl">
            Cinema &amp; GLSL Shader Core
          </h2>
        </div>
        <p className="max-w-md text-xs leading-relaxed sm:text-sm" style={{ color: "var(--k-text-muted)" }}>
          Every future universe inherits these GPU-accelerated tools — real GLSL color science, Voronoi glass shatter, Ben-Day comic halftone, 3.2&times; optical inspection, and draggable reality dividers.
        </p>
      </div>

      {/* SPECIMEN 01: LIVE 6-MODE GLSL SHADER CANVAS */}
      {heroAsset && (
        <div
          className="mb-8 overflow-hidden rounded-3xl border backdrop-blur-xl"
          style={{
            borderColor: "var(--k-border)",
            backgroundColor: "var(--k-surface)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4" style={{ borderColor: "var(--k-border)" }}>
            <div>
              <span className="font-mono text-[10px] tracking-[0.22em] uppercase" style={{ color: "var(--k-accent)" }}>
                SPECIMEN 01 // REAL THREE.JS GLSL FRAGMENT SHADER
              </span>
              <div className="mt-0.5 text-sm font-semibold">
                Move cursor across the frame for interactive optical liquid ripple &amp; chromatic energy
              </div>
            </div>

            {onOpenCinema && (
              <button
                type="button"
                onClick={() => onOpenCinema(heroAsset.key)}
                className="cursor-pointer rounded-full border px-4 py-1.5 font-mono text-[10px] font-bold tracking-[0.18em] uppercase transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)]"
                style={{ borderColor: "var(--k-border)" }}
              >
                Open Fullscreen Theatre ↗
              </button>
            )}
          </div>

          <ShaderPlate
            src={heroAsset.src}
            alt="KAYEN Omniverse Live GLSL Shader Canvas"
            mode={shaderMode}
            className="aspect-[16/9] max-h-[540px] w-full"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4" style={{ borderColor: "var(--k-border)" }}>
            <div className="flex flex-wrap gap-2">
              {SHADER_PRESETS.map((preset) => {
                const active = shaderMode === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setShaderMode(preset.id);
                      kayenAudio.playPulse(preset.id === "chaos-fracture" ? "fracture" : "chime");
                    }}
                    className="cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.15em] uppercase transition-all"
                    style={{
                      borderColor: active ? "var(--k-accent)" : "var(--k-border)",
                      backgroundColor: active ? "var(--k-accent)" : "transparent",
                      color: active ? "#050507" : "var(--k-text)",
                    }}
                  >
                    {preset.shortLabel}
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-[11px]" style={{ color: "var(--k-text-muted)" }}>
              {SHADER_PRESETS.find((p) => p.id === shaderMode)?.vibe}
            </span>
          </div>
        </div>
      )}

      {/* SPECIMEN 02 & 03: OPTICAL LOUPE + SPLIT-CURTAIN REALITY SLIDER */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Specimen 02: 100MP Optical Magnifying Loupe */}
        {activeLoupeAsset && (
          <div
            className="flex flex-col overflow-hidden rounded-3xl border backdrop-blur-xl"
            style={{
              borderColor: "var(--k-border)",
              backgroundColor: "var(--k-surface)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-4" style={{ borderColor: "var(--k-border)" }}>
              <div>
                <span className="font-mono text-[10px] tracking-[0.22em] uppercase" style={{ color: "var(--k-accent)" }}>
                  SPECIMEN 02 // 100MP OPTICAL LOUPE
                </span>
                <div className="mt-0.5 text-sm font-semibold">
                  Kashir Silk &amp; Sculpted Macro Micro-Inspection
                </div>
              </div>

              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setLoupeTarget("crest")}
                  className="cursor-pointer rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase transition"
                  style={{
                    borderColor: loupeTarget === "crest" ? "var(--k-accent)" : "var(--k-border)",
                    color: loupeTarget === "crest" ? "var(--k-accent)" : "var(--k-text-muted)",
                  }}
                >
                  K-Crest
                </button>
                {veloceMedallion && (
                  <button
                    type="button"
                    onClick={() => setLoupeTarget("veloce")}
                    className="cursor-pointer rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase transition"
                    style={{
                      borderColor: loupeTarget === "veloce" ? "var(--k-accent)" : "var(--k-border)",
                      color: loupeTarget === "veloce" ? "var(--k-accent)" : "var(--k-text-muted)",
                    }}
                  >
                    Carbon Veloce
                  </button>
                )}
              </div>
            </div>

            <OpticalLoupe
              src={activeLoupeAsset.src}
              alt={activeLoupeAsset.key}
              zoom={3.2}
              lensSize={190}
              label={loupeTarget === "crest" ? "PRISM APERTURE" : "FORGED CARBON"}
              className="aspect-[4/3] w-full flex-1"
            />
          </div>
        )}

        {/* Specimen 03: Reality / Time Split-Curtain Slider */}
        {heroAsset && (
          <div
            className="flex flex-col overflow-hidden rounded-3xl border backdrop-blur-xl"
            style={{
              borderColor: "var(--k-border)",
              backgroundColor: "var(--k-surface)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-4" style={{ borderColor: "var(--k-border)" }}>
              <div>
                <span className="font-mono text-[10px] tracking-[0.22em] uppercase" style={{ color: "var(--k-accent)" }}>
                  SPECIMEN 03 // REALITY SPLIT-CURTAIN
                </span>
                <div className="mt-0.5 text-sm font-semibold">
                  Order vs. Chaos &bull; Ruins vs. Glory &bull; Visible vs. IR
                </div>
              </div>

              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurtainPreset("chaos")}
                  className="cursor-pointer rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase transition"
                  style={{
                    borderColor: curtainPreset === "chaos" ? "var(--k-accent)" : "var(--k-border)",
                    color: curtainPreset === "chaos" ? "var(--k-accent)" : "var(--k-text-muted)",
                  }}
                >
                  Order / Chaos
                </button>
                <button
                  type="button"
                  onClick={() => setCurtainPreset("infrared")}
                  className="cursor-pointer rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase transition"
                  style={{
                    borderColor: curtainPreset === "infrared" ? "var(--k-accent)" : "var(--k-border)",
                    color: curtainPreset === "infrared" ? "var(--k-accent)" : "var(--k-text-muted)",
                  }}
                >
                  Visible / IR
                </button>
              </div>
            </div>

            <SplitCurtain
              leftSrc={
                curtainPreset === "chaos" && gothamOrderAsset
                  ? gothamOrderAsset.src
                  : heroAsset.src
              }
              rightSrc={
                curtainPreset === "chaos" && gothamChaosAsset
                  ? gothamChaosAsset.src
                  : undefined
              }
              alt="KAYEN Reality Split Curtain"
              leftLabel={curtainPreset === "chaos" ? "GOTHAM NOIR // ORDER" : "VISIBLE SPECTRUM"}
              rightLabel={curtainPreset === "chaos" ? "JESTER ACID // CHAOS" : "AEROCHROME // INFRARED"}
              leftFilter={
                curtainPreset === "chaos" && gothamOrderAsset && gothamChaosAsset
                  ? "none"
                  : curtainPreset === "chaos"
                    ? "contrast(1.1) saturate(0.85) brightness(0.92)"
                    : "contrast(1.04) saturate(1.05)"
              }
              rightFilter={
                curtainPreset === "chaos"
                  ? "hue-rotate(105deg) contrast(1.42) saturate(2.1)"
                  : "hue-rotate(-58deg) contrast(1.3) saturate(2.2)"
              }
              className="aspect-[4/3] w-full flex-1"
            />
          </div>
        )}
      </div>
    </section>
  );
}
