"use client";

import React, { useRef, useState } from "react";

interface SplitCurtainProps {
  leftSrc: string;
  rightSrc?: string;
  alt: string;
  leftLabel?: string;
  rightLabel?: string;
  leftFilter?: string;
  rightFilter?: string;
  className?: string;
}

/**
 * Reality / Time Split-Curtain Comparison Slider
 * Built for Antiquity (Ruins <-> Peak Glory), Gotham (Order <-> Acid Chaos), and Cosmos (Visible <-> IR).
 */
export function SplitCurtain({
  leftSrc,
  rightSrc,
  alt,
  leftLabel = "NOIR ORDER // NATURAL",
  rightLabel = "ACID CHAOS // FRACTURED",
  leftFilter = "contrast(1.06) saturate(0.92)",
  rightFilter = "hue-rotate(92deg) contrast(1.38) saturate(1.85)",
  className = "",
}: SplitCurtainProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [split, setSplit] = useState(50);
  const [dragging, setDragging] = useState(false);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / Math.max(rect.width, 1)) * 100;
    setSplit(Math.max(4, Math.min(96, pct)));
  };

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={0}
      aria-label={`Reality comparison slider: ${leftLabel} vs ${rightLabel}`}
      aria-valuemin={4}
      aria-valuemax={96}
      aria-valuenow={Math.round(split)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") setSplit((s) => Math.max(4, s - 4));
        if (e.key === "ArrowRight") setSplit((s) => Math.min(96, s + 4));
      }}
      onPointerDown={(e) => {
        setDragging(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!dragging) return;
        updateFromClientX(e.clientX);
      }}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      className={`relative select-none overflow-hidden bg-black cursor-ew-resize touch-none outline-none focus-visible:ring-2 focus-visible:ring-[var(--k-accent)] ${className}`}
    >
      {/* Right Reality (Base Layer) */}
      <img
        src={rightSrc ?? leftSrc}
        alt={`${alt} — ${rightLabel}`}
        draggable={false}
        className="h-full w-full object-cover"
        style={{ filter: rightSrc ? undefined : rightFilter }}
      />

      {/* Left Reality (Clipped Overlay Layer) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
      >
        <img
          src={leftSrc}
          alt={`${alt} — ${leftLabel}`}
          draggable={false}
          className="h-full w-full object-cover"
          style={{ filter: leftFilter }}
        />
      </div>

      {/* Labels */}
      <div className="pointer-events-none absolute top-3 left-3 rounded-full border border-white/20 bg-black/70 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-white uppercase backdrop-blur-md">
        {leftLabel}
      </div>
      <div
        className="pointer-events-none absolute top-3 right-3 rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.2em] uppercase backdrop-blur-md"
        style={{
          borderColor: "var(--k-accent)",
          backgroundColor: "rgba(5, 5, 7, 0.78)",
          color: "var(--k-accent)",
        }}
      >
        {rightLabel}
      </div>

      {/* Glass Curtain Divider Line & Handle */}
      <div
        className="pointer-events-none absolute top-0 bottom-0 z-10 w-[2px]"
        style={{
          left: `${split}%`,
          backgroundColor: "var(--k-accent)",
          boxShadow: "0 0 24px var(--k-glow)",
        }}
      >
        <div
          className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 bg-black/85 font-mono text-xs font-bold text-white backdrop-blur-md"
          style={{
            borderColor: "var(--k-accent)",
            boxShadow: "0 0 28px var(--k-glow)",
          }}
        >
          &harr;
        </div>
      </div>

      {/* Bottom Split Readout */}
      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-black/75 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-white/80 uppercase backdrop-blur-md">
        REALITY SPLIT {Math.round(split)}% / {100 - Math.round(split)}%
      </div>
    </div>
  );
}
