"use client";

import React, { useEffect, useRef, useState } from "react";
import { applyPixelSortAndGlitch, type PixelSortConfig } from "@/lib/pixelSortEngine";
import type { ParticleSpecimen } from "./ParticleShatter";
import { kayenAudio } from "@/lib/audioEngine";

interface PixelSortLabProps {
  specimens: ParticleSpecimen[];
}

export function PixelSortLab({ specimens }: PixelSortLabProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sourceDataRef = useRef<ImageData | null>(null);

  const [activeSrc, setActiveSrc] = useState(specimens[0]?.src ?? "");
  const [activeLabel, setActiveLabel] = useState(specimens[0]?.label ?? "Plate");
  const [config, setConfig] = useState<PixelSortConfig>({
    direction: "vertical",
    minLuma: 48,
    maxLuma: 195,
    rgbShift: 6,
    scanlines: false,
    reverseSort: false,
  });

  // Decode selected or uploaded image into working pixel buffer
  useEffect(() => {
    if (!activeSrc) return;
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled || !canvasRef.current) return;
      const maxW = 920;
      const scale = Math.min(1, maxW / Math.max(1, img.naturalWidth));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));

      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const offCtx = off.getContext("2d");
      if (!offCtx) return;
      offCtx.drawImage(img, 0, 0, w, h);
      sourceDataRef.current = offCtx.getImageData(0, 0, w, h);

      const canvas = canvasRef.current;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (ctx && sourceDataRef.current) {
        ctx.putImageData(applyPixelSortAndGlitch(sourceDataRef.current, config), 0, 0);
      }
    };
    img.src = activeSrc;
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSrc]);

  // Re-run pixel sort whenever sliders change
  useEffect(() => {
    const canvas = canvasRef.current;
    const srcData = sourceDataRef.current;
    if (!canvas || !srcData) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.putImageData(applyPixelSortAndGlitch(srcData, config), 0, 0);
  }, [config]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setActiveSrc(url);
    setActiveLabel(file.name.slice(0, 22));
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.download = `kayen-pixelsort-${activeLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
    kayenAudio.playPulse("chime");
  };

  return (
    <section className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-8">
      <div
        className="overflow-hidden rounded-3xl border backdrop-blur-xl"
        style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-surface)" }}
      >
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-4"
          style={{ borderColor: "var(--k-border)" }}
        >
          <div>
            <span className="font-mono text-[10px] tracking-[0.24em] uppercase" style={{ color: "var(--k-accent)" }}>
              LAB EXPERIMENT 03 // REAL-TIME PIXEL-SORT &amp; CHAOS GLITCH ENGINE
            </span>
            <h2 className="mt-0.5 font-[var(--font-display)] text-xl font-bold sm:text-2xl">
              Luminance Pixel-Sort Studio ({activeLabel})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label
              className="cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.14em] uppercase transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)]"
              style={{ borderColor: "var(--k-border)" }}
            >
              Upload Own Photo
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </label>
            <button
              type="button"
              onClick={handleDownload}
              className="cursor-pointer rounded-full px-4 py-1.5 font-mono text-[10px] font-bold tracking-[0.16em] text-black uppercase transition hover:scale-105"
              style={{ backgroundColor: "var(--k-accent)" }}
            >
              Export Glitch PNG
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_300px]">
          <div className="flex items-center justify-center bg-black p-4">
            <canvas ref={canvasRef} className="max-h-[480px] w-auto max-w-full rounded-xl border border-white/10" />
          </div>

          <div
            className="flex flex-col justify-between gap-5 border-t p-5 lg:border-t-0 lg:border-l"
            style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-bg-elevated)" }}
          >
            <div className="space-y-4">
              <div>
                <div className="mb-2 font-mono text-[10px] tracking-[0.18em] uppercase opacity-70">
                  Specimen Plate
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {specimens.slice(0, 6).map((s) => (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => { setActiveSrc(s.src); setActiveLabel(s.label); }}
                      className="cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase transition"
                      style={{
                        borderColor: activeSrc === s.src ? "var(--k-accent)" : "var(--k-border)",
                        color: activeSrc === s.src ? "var(--k-accent)" : "var(--k-text-muted)",
                      }}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                {(["vertical", "horizontal"] as const).map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, direction: dir }))}
                    className="flex-1 cursor-pointer rounded-full border py-1.5 font-mono text-[10px] font-bold uppercase transition"
                    style={{
                      borderColor: config.direction === dir ? "var(--k-accent)" : "var(--k-border)",
                      color: config.direction === dir ? "var(--k-accent)" : "var(--k-text-muted)",
                    }}
                  >
                    {dir}
                  </button>
                ))}
              </div>

              <label className="block font-mono text-[10px] uppercase">
                <div className="flex justify-between"><span>Low Threshold</span><span>{config.minLuma}</span></div>
                <input
                  type="range" min={0} max={240} value={config.minLuma}
                  onChange={(e) => setConfig((c) => ({ ...c, minLuma: Number(e.target.value) }))}
                  className="mt-1 w-full accent-[var(--k-accent)]"
                />
              </label>

              <label className="block font-mono text-[10px] uppercase">
                <div className="flex justify-between"><span>High Threshold</span><span>{config.maxLuma}</span></div>
                <input
                  type="range" min={15} max={255} value={config.maxLuma}
                  onChange={(e) => setConfig((c) => ({ ...c, maxLuma: Number(e.target.value) }))}
                  className="mt-1 w-full accent-[var(--k-accent)]"
                />
              </label>

              <label className="block font-mono text-[10px] uppercase">
                <div className="flex justify-between"><span>RGB Tear Offset</span><span>{config.rgbShift}px</span></div>
                <input
                  type="range" min={0} max={26} value={config.rgbShift}
                  onChange={(e) => setConfig((c) => ({ ...c, rgbShift: Number(e.target.value) }))}
                  className="mt-1 w-full accent-[var(--k-accent)]"
                />
              </label>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfig((c) => ({ ...c, reverseSort: !c.reverseSort }))}
                  className="flex-1 cursor-pointer rounded-full border py-1.5 font-mono text-[10px] uppercase"
                  style={{ borderColor: config.reverseSort ? "var(--k-accent)" : "var(--k-border)" }}
                >
                  {config.reverseSort ? "Dark→Light" : "Light→Dark"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfig((c) => ({ ...c, scanlines: !c.scanlines }))}
                  className="flex-1 cursor-pointer rounded-full border py-1.5 font-mono text-[10px] uppercase"
                  style={{ borderColor: config.scanlines ? "var(--k-accent)" : "var(--k-border)" }}
                >
                  CRT {config.scanlines ? "ON" : "OFF"}
                </button>
              </div>
            </div>

            <div className="font-mono text-[9px] uppercase opacity-60">
              Algorithm mirrored in crates/kayen-core Rust kernel
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
