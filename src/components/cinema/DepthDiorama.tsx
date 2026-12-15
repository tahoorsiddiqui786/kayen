"use client";

import React, { useState } from "react";

interface DepthDioramaProps {
  backdropSrc: string;
  foregroundSrc?: string;
  badge: string;
  title: string;
  subtitle: string;
  accentColors: string[];
  className?: string;
}

/**
 * Multi-Layer 3D Depth Parallax Diorama
 * Separates visual planes in true CSS 3D perspective space reacting smoothly to pointer movement.
 * Ready for dedicated Nano Banana foreground/midground/background layer drops!
 */
export function DepthDiorama({
  backdropSrc,
  foregroundSrc,
  badge,
  title,
  subtitle,
  accentColors,
  className = "",
}: DepthDioramaProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, tx: 0, ty: 0 });

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    setTilt({
      rx: -ny * 10,
      ry: nx * 12,
      tx: nx * 28,
      ty: ny * 18,
    });
  };

  const onPointerLeave = () => {
    setTilt({ rx: 0, ry: 0, tx: 0, ty: 0 });
  };

  const primaryAccent = accentColors[0] ?? "var(--k-accent)";
  const secondaryAccent = accentColors[1] ?? "var(--k-accent-alt)";

  return (
    <div
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={`relative overflow-hidden rounded-3xl border bg-black ${className}`}
      style={{
        borderColor: "var(--k-border)",
        perspective: "1200px",
      }}
    >
      <div
        className="relative h-full w-full transition-transform duration-500 ease-out"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        {/* LAYER 1: Deep Background Plane */}
        <div
          className="absolute -inset-6 transition-transform duration-500 ease-out"
          style={{
            transform: `translate3d(${-tilt.tx * 0.45}px, ${-tilt.ty * 0.45}px, -40px) scale(1.12)`,
          }}
        >
          <img
            src={backdropSrc}
            alt={`${title} — Deep Plane`}
            className="h-full w-full object-cover opacity-75"
          />
        </div>

        {/* LAYER 2: Chromatic Atmospheric Mist */}
        <div
          className="pointer-events-none absolute inset-0 transition-transform duration-500 ease-out"
          style={{
            background: `radial-gradient(circle at ${50 + tilt.tx}% ${50 + tilt.ty}%, ${primaryAccent}33 0%, transparent 55%), linear-gradient(135deg, ${secondaryAccent}22 0%, rgba(5,5,7,0.82) 85%)`,
          }}
        />

        {/* LAYER 3: Floating Sculpted Emblem / Foreground Artifact */}
        {foregroundSrc && (
          <div
            className="pointer-events-none absolute top-1/2 right-8 hidden h-44 w-44 -translate-y-1/2 overflow-hidden rounded-full border border-white/20 bg-black/80 shadow-[0_30px_90px_rgba(0,0,0,0.9)] transition-transform duration-500 ease-out md:block lg:right-14 lg:h-56 lg:w-56"
            style={{
              transform: `translate3d(${tilt.tx * 0.95}px, ${tilt.ty * 0.95}px, 55px)`,
              boxShadow: `0 0 60px ${primaryAccent}44`,
            }}
          >
            <img
              src={foregroundSrc}
              alt={`${title} — Floating Focal Emblem`}
              className="h-full w-full scale-110 object-cover"
            />
          </div>
        )}

        {/* LAYER 4: Foreground Telemetry & Editorial Plate Copy */}
        <div
          className="relative z-10 flex h-full min-h-[340px] flex-col justify-between p-6 transition-transform duration-500 ease-out sm:min-h-[420px] sm:p-10"
          style={{
            transform: `translate3d(${tilt.tx * 0.35}px, ${tilt.ty * 0.35}px, 30px)`,
          }}
        >
          <div className="flex items-center justify-between">
            <span
              className="rounded-full border px-3.5 py-1 font-mono text-[10px] font-bold tracking-[0.24em] uppercase backdrop-blur-md"
              style={{
                borderColor: `${primaryAccent}88`,
                backgroundColor: "rgba(5, 5, 7, 0.72)",
                color: primaryAccent,
              }}
            >
              3D DEPTH DIORAMA // {badge}
            </span>
            <span className="hidden font-mono text-[10px] tracking-[0.2em] text-white/60 uppercase sm:inline">
              Move Pointer for Multi-Plane Parallax
            </span>
          </div>

          <div className="max-w-xl">
            <h3 className="font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              {title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-base">
              {subtitle}
            </p>
            <div className="mt-5 flex items-center gap-2">
              <span className="font-mono text-[10px] tracking-[0.2em] text-white/55 uppercase">
                PLANE PALETTE
              </span>
              {accentColors.map((hex) => (
                <span
                  key={hex}
                  className="h-3.5 w-3.5 rounded-full border border-white/30"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
