"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { ProcessedAsset } from "@/lib/assets";
import { SHADER_PRESETS, ShaderPlate, type ShaderMode } from "./ShaderPlate";
import { OpticalLoupe } from "./OpticalLoupe";
import { kayenAudio } from "@/lib/audioEngine";

interface CinemaLightboxProps {
  assets: ProcessedAsset[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

/**
 * Fullscreen Darkroom Cinema Theatre Viewer
 * Supports live 6-mode GLSL shaders, toggleable 100MP Optical Loupe, click-to-copy Color-DNA,
 * and keyboard power controls (Esc, ArrowLeft/Right, L = cycle LUT, Z = toggle Loupe).
 */
export function CinemaLightbox({
  assets,
  activeIndex,
  onClose,
  onChangeIndex,
}: CinemaLightboxProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [shaderMode, setShaderMode] = useState<ShaderMode>("natural");
  const [loupeOn, setLoupeOn] = useState(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const isOpen = activeIndex !== null && assets[activeIndex] !== undefined;
  const asset = isOpen ? assets[activeIndex] : null;

  // GSAP cinema entrance choreography
  useEffect(() => {
    if (!isOpen || !overlayRef.current || !stageRef.current) return;
    const tl = gsap.timeline();
    tl.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: "power2.out" })
      .fromTo(
        stageRef.current,
        { scale: 0.92, y: 24, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 0.45, ease: "power3.out" },
        "-=0.14"
      );
  }, [isOpen, activeIndex]);

  // Keyboard power controls
  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight") {
        onChangeIndex((activeIndex + 1) % assets.length);
      } else if (e.key === "ArrowLeft") {
        onChangeIndex((activeIndex - 1 + assets.length) % assets.length);
      } else if (e.key.toLowerCase() === "z") {
        setLoupeOn((v) => !v);
      } else if (e.key.toLowerCase() === "l") {
        setShaderMode((curr) => {
          const idx = SHADER_PRESETS.findIndex((p) => p.id === curr);
          const next = SHADER_PRESETS[(idx + 1) % SHADER_PRESETS.length].id;
          kayenAudio.playPulse(next === "chaos-fracture" ? "fracture" : "chime");
          return next;
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, activeIndex, assets.length, onClose, onChangeIndex]);

  if (!isOpen || !asset || activeIndex === null) return null;

  const copyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      kayenAudio.playPulse("chime");
      window.setTimeout(() => setCopiedHex(null), 1400);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={`KAYEN Cinema Theatre — ${asset.key}`}
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-black/94 p-4 backdrop-blur-2xl sm:p-6"
    >
      {/* Top Cinema HUD */}
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 font-mono text-xs">
          <span
            className="rounded-full border px-3 py-1 font-bold tracking-[0.2em] uppercase"
            style={{ borderColor: "var(--k-accent)", color: "var(--k-accent)" }}
          >
            CINEMA THEATRE // {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(assets.length).padStart(2, "0")}
          </span>
          <span className="hidden text-white/80 sm:inline">{asset.key}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLoupeOn((v) => !v)}
            className="cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-[0.16em] uppercase transition"
            style={{
              borderColor: loupeOn ? "var(--k-accent)" : "rgba(255,255,255,0.2)",
              backgroundColor: loupeOn ? "var(--k-accent)" : "transparent",
              color: loupeOn ? "#050507" : "#FFFFFF",
            }}
          >
            {loupeOn ? "Loupe: ON (Z)" : "100MP Loupe (Z)"}
          </button>

          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex - 1 + assets.length) % assets.length)}
            className="cursor-pointer rounded-full border border-white/20 px-3 py-1.5 font-mono text-xs text-white transition hover:border-white"
            aria-label="Previous plate"
          >
            &larr;
          </button>
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex + 1) % assets.length)}
            className="cursor-pointer rounded-full border border-white/20 px-3 py-1.5 font-mono text-xs text-white transition hover:border-white"
            aria-label="Next plate"
          >
            &rarr;
          </button>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full border border-white/25 bg-white/10 px-4 py-1.5 font-mono text-xs font-bold tracking-[0.16em] text-white uppercase transition hover:bg-white hover:text-black"
          >
            ESC &times;
          </button>
        </div>
      </div>

      {/* Main Plate Viewport */}
      <div
        ref={stageRef}
        className="mx-auto my-4 flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center"
      >
        <div
          className="relative h-full max-h-[68vh] w-full overflow-hidden rounded-2xl border border-white/15 bg-black shadow-[0_30px_100px_rgba(0,0,0,0.9)]"
          style={{ aspectRatio: `${asset.width} / ${asset.height}` }}
        >
          {loupeOn ? (
            <OpticalLoupe
              src={asset.src}
              alt={asset.key}
              zoom={3.5}
              lensSize={210}
              label="THEATRE LOUPE"
              className="h-full w-full"
            />
          ) : (
            <ShaderPlate
              src={asset.src}
              alt={asset.key}
              mode={shaderMode}
              className="h-full w-full"
            />
          )}
        </div>
      </div>

      {/* Bottom Live GLSL LUT Switcher + Color-DNA & Telemetry Bar */}
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 rounded-2xl border border-white/15 bg-white/[0.04] p-4 backdrop-blur-xl lg:flex-row lg:items-center lg:justify-between">
        {/* Live GLSL Shaders */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[10px] tracking-[0.2em] text-white/55 uppercase">
            GLSL LUT (L):
          </span>
          {SHADER_PRESETS.map((preset) => {
            const active = !loupeOn && shaderMode === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setLoupeOn(false);
                  setShaderMode(preset.id);
                  kayenAudio.playPulse(preset.id === "chaos-fracture" ? "fracture" : "chime");
                }}
                className="cursor-pointer rounded-full border px-3 py-1 font-mono text-[10px] font-bold tracking-[0.14em] uppercase transition"
                style={{
                  borderColor: active ? "var(--k-accent)" : "rgba(255,255,255,0.16)",
                  backgroundColor: active ? "var(--k-accent)" : "transparent",
                  color: active ? "#050507" : "rgba(255,255,255,0.85)",
                }}
              >
                {preset.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Click-to-Copy Color DNA + Telemetry */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[10px] tracking-[0.2em] text-white/55 uppercase">
              COLOR DNA:
            </span>
            {asset.colorDna.palette.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => void copyHex(hex)}
                title={`Copy ${hex}`}
                className="group relative flex h-6 cursor-pointer items-center gap-1 rounded-full border border-white/20 bg-black/60 px-2 font-mono text-[10px] text-white/90 transition hover:scale-105 hover:border-white"
              >
                <span
                  className="h-3 w-3 rounded-full border border-white/30"
                  style={{ backgroundColor: hex }}
                />
                <span>{copiedHex === hex ? "COPIED" : hex}</span>
              </button>
            ))}
          </div>

          <div className="font-mono text-[10px] tracking-[0.16em] text-white/60 uppercase">
            {asset.width}&times;{asset.height} &bull; {asset.variants.avif.length} AVIF /{" "}
            {asset.variants.webp.length} WEBP
          </div>
        </div>
      </div>
    </div>
  );
}
