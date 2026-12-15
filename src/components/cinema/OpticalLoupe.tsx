"use client";

import React, { useRef, useState } from "react";

interface OpticalLoupeProps {
  src: string;
  alt: string;
  zoom?: number;
  lensSize?: number;
  label?: string;
  className?: string;
}

/**
 * 100MP-Feel Optical Magnifying Loupe
 * Designed for Kashir Pashmina macro fibers, Veloce carbon weave, and sculpted crystal crests.
 */
export function OpticalLoupe({
  src,
  alt,
  zoom = 3.2,
  lensSize = 186,
  label = "OPTICAL LOUPE",
  className = "",
}: OpticalLoupeProps) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(false);
  const [pos, setPos] = useState({ x: 50, y: 50, px: 0, py: 0, w: 1, h: 1 });

  const updatePointer = (clientX: number, clientY: number) => {
    const el = boxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const py = Math.max(0, Math.min(rect.height, clientY - rect.top));
    setPos({
      x: (px / Math.max(rect.width, 1)) * 100,
      y: (py / Math.max(rect.height, 1)) * 100,
      px,
      py,
      w: rect.width,
      h: rect.height,
    });
  };

  return (
    <div
      ref={boxRef}
      onPointerEnter={(e) => {
        setActive(true);
        updatePointer(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (!active) setActive(true);
        updatePointer(e.clientX, e.clientY);
      }}
      onPointerLeave={() => setActive(false)}
      className={`group relative select-none overflow-hidden bg-black cursor-crosshair touch-none ${className}`}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.015]"
      />

      {/* Subtle corner HUD hint */}
      <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 rounded-full border border-white/15 bg-black/70 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-white/85 uppercase backdrop-blur-md">
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: "var(--k-accent)" }}
        />
        <span>{label}</span>
        <span className="opacity-50">{zoom.toFixed(1)}X</span>
      </div>

      {!active && (
        <div className="pointer-events-none absolute right-3 bottom-3 rounded-full border border-white/15 bg-black/70 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-white/75 uppercase backdrop-blur-md">
          Hover / Drag to Inspect Micro-Detail
        </div>
      )}

      {/* Magnifying Glass Lens */}
      {active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-20 rounded-full border-2 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
          style={{
            width: `${lensSize}px`,
            height: `${lensSize}px`,
            left: `${pos.px - lensSize / 2}px`,
            top: `${pos.py - lensSize / 2}px`,
            borderColor: "var(--k-accent)",
            backgroundImage: `url(${src})`,
            backgroundRepeat: "no-repeat",
            backgroundSize: `${pos.w * zoom}px ${pos.h * zoom}px`,
            backgroundPosition: `${-(pos.px * zoom - lensSize / 2)}px ${-(pos.py * zoom - lensSize / 2)}px`,
            boxShadow:
              "0 0 0 1px rgba(255,255,255,0.28) inset, 0 0 32px var(--k-glow), 0 24px 60px rgba(0,0,0,0.85)",
          }}
        >
          {/* Optical reticle crosshairs */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/5 to-white/15" />
          <div className="absolute top-1/2 left-1/2 h-3 w-[1px] -translate-x-1/2 -translate-y-1/2 bg-white/55" />
          <div className="absolute top-1/2 left-1/2 h-[1px] w-3 -translate-x-1/2 -translate-y-1/2 bg-white/55" />

          {/* Live optical coordinate readout */}
          <div className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/20 bg-black/85 px-2.5 py-0.5 font-mono text-[9px] tracking-[0.18em] text-white/90">
            X:{Math.round(pos.x).toString().padStart(2, "0")}% Y:{Math.round(pos.y).toString().padStart(2, "0")}% &bull; {zoom.toFixed(1)}X
          </div>
        </div>
      )}
    </div>
  );
}
