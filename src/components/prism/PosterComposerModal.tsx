"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type { PrismPlateItem } from "@/lib/prismCatalog";
import { renderEditorialPoster } from "@/lib/posterRenderer";
import { useKayenTheme } from "@/components/ThemeContext";
import { kayenAudio } from "@/lib/audioEngine";

interface PosterComposerModalProps {
  plates: PrismPlateItem[];
  open: boolean;
  onClose: () => void;
}

export function PosterComposerModal({ plates, open, onClose }: PosterComposerModalProps) {
  const { themeId, theme } = useKayenTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [title, setTitle] = useState("NOCTURNE MULTIVERSE");
  const [subtitle, setSubtitle] = useState("CURATED ACROSS THE KAYEN OMNIVERSE");
  const [rendering, setRendering] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const combinedSwatches = useMemo(() => {
    const set = new Set<string>();
    for (const p of plates) {
      for (const hex of p.palette) {
        set.add(hex.toUpperCase());
        if (set.size >= 8) return [...set];
      }
    }
    return [...set];
  }, [plates]);

  useEffect(() => {
    if (!open || plates.length === 0 || !canvasRef.current) return;
    let cancelled = false;
    setRendering(true);
    void renderEditorialPoster({
      canvas: canvasRef.current,
      plates,
      title,
      subtitle,
      theme,
      swatches: combinedSwatches,
    }).finally(() => {
      if (!cancelled) setRendering(false);
    });
    return () => {
      cancelled = true;
    };
  }, [open, plates, title, subtitle, theme, combinedSwatches]);

  if (!open) return null;

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const slug = (title || "kayen-moodboard").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const link = document.createElement("a");
    link.download = `${slug || "kayen-moodboard"}-1600x2000.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    kayenAudio.playPulse("chime");
  };

  const handleSave = async () => {
    setSaveMessage("Saving...");
    try {
      const res = await fetch("/api/moodboards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description: subtitle, themeId, accentColors: combinedSwatches }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveMessage(data.error ?? "Save failed");
        return;
      }
      const existing = JSON.parse(localStorage.getItem("kayen_saved_moodboards") || "[]");
      localStorage.setItem("kayen_saved_moodboards", JSON.stringify([data.moodboard, ...existing].slice(0, 12)));
      setSaveMessage(data.storage === "postgresql" ? "Saved to PostgreSQL!" : "Saved locally (connect Postgres to sync)");
      kayenAudio.playPulse("chime");
    } catch {
      setSaveMessage("Network error while saving");
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="KAYEN High-Res Moodboard Poster Studio"
      onClick={onClose}
      className="fixed inset-0 z-[105] flex items-center justify-center bg-black/88 p-4 backdrop-blur-2xl"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="grid max-h-[92vh] w-full max-w-6xl overflow-hidden rounded-3xl border lg:grid-cols-[1fr_360px]"
        style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-bg-elevated)" }}
      >
        <div className="flex items-center justify-center overflow-auto bg-black/75 p-6">
          <div className="relative w-full max-w-[460px]">
            <canvas ref={canvasRef} className="h-auto w-full rounded-xl border border-white/15 shadow-[0_30px_90px_rgba(0,0,0,0.9)]" />
            {rendering && (
              <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/60 font-mono text-xs tracking-[0.2em] text-white uppercase">
                Rendering 1600&times;2000 Plate...
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between border-t p-6 lg:border-t-0 lg:border-l" style={{ borderColor: "var(--k-border)" }}>
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold tracking-[0.22em] uppercase" style={{ color: "var(--k-accent)" }}>
                PRISM POSTER STUDIO
              </span>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full border px-3 py-1 font-mono text-[10px] uppercase hover:border-[var(--k-accent)]"
                style={{ borderColor: "var(--k-border)" }}
              >
                Close &times;
              </button>
            </div>

            <h3 className="mt-3 font-[var(--font-display)] text-2xl font-bold">Editorial Poster Export</h3>
            <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--k-text-muted)" }}>
              Composes your {plates.length} pinned plates into a crisp 1600&times;2000 PNG magazine sheet with unified Color-DNA swatches.
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <label className="block font-mono text-[10px] tracking-[0.18em] uppercase opacity-70">Poster Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-sm outline-none focus:border-[var(--k-accent)]"
                  style={{ borderColor: "var(--k-border)" }}
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] tracking-[0.18em] uppercase opacity-70">Sub-Caption</label>
                <input
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-sm outline-none focus:border-[var(--k-accent)]"
                  style={{ borderColor: "var(--k-border)" }}
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {combinedSwatches.map((hex) => (
                  <span key={hex} className="flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px]" style={{ borderColor: "var(--k-border)" }}>
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: hex }} />
                    {hex}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={handleDownload}
              className="w-full cursor-pointer rounded-full py-3 font-mono text-xs font-bold tracking-[0.18em] uppercase transition hover:scale-[1.02]"
              style={{
                backgroundColor: "var(--k-accent)",
                color: theme.polarity === "light" ? "#FFFFFF" : "#050507",
                boxShadow: "0 10px 30px var(--k-glow)",
              }}
            >
              Download 1600&times;2000 PNG
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              className="w-full cursor-pointer rounded-full border py-2.5 font-mono text-xs font-bold tracking-[0.18em] uppercase transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)]"
              style={{ borderColor: "var(--k-border)" }}
            >
              Save Moodboard Record
            </button>
            {saveMessage && (
              <p className="text-center font-mono text-[10px]" style={{ color: "var(--k-accent)" }}>
                {saveMessage}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
