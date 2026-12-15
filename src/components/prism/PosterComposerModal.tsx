"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type { PrismPlateItem } from "@/lib/prismCatalog";
import { useKayenTheme } from "@/components/ThemeContext";
import { kayenAudio } from "@/lib/audioEngine";

interface PosterComposerModalProps {
  plates: PrismPlateItem[];
  open: boolean;
  onClose: () => void;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 18
) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.clip();

  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / Math.max(1, h);
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);

  // Subtle dark gradient vignette for crisp editorial captions
  const grad = ctx.createLinearGradient(x, y + h * 0.55, x, y + h);
  grad.addColorStop(0, "rgba(5,5,7,0)");
  grad.addColorStop(1, "rgba(5,5,7,0.82)");
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.stroke();
  ctx.restore();
}

function getCollageSlots(count: number, x0: number, y0: number, W: number, H: number, gap: number) {
  if (count === 1) {
    return [{ x: x0, y: y0, w: W, h: H }];
  }
  if (count === 2) {
    const hTop = Math.round(H * 0.56);
    return [
      { x: x0, y: y0, w: W, h: hTop },
      { x: x0, y: y0 + hTop + gap, w: W, h: H - hTop - gap },
    ];
  }
  if (count === 3) {
    const hTop = Math.round(H * 0.54);
    const hBot = H - hTop - gap;
    const wHalf = Math.round((W - gap) / 2);
    return [
      { x: x0, y: y0, w: W, h: hTop },
      { x: x0, y: y0 + hTop + gap, w: wHalf, h: hBot },
      { x: x0 + wHalf + gap, y: y0 + hTop + gap, w: W - wHalf - gap, h: hBot },
    ];
  }
  if (count === 4) {
    const wLeft = Math.round(W * 0.55);
    const wRight = W - wLeft - gap;
    const hHalf = Math.round((H - gap) / 2);
    return [
      { x: x0, y: y0, w: wLeft, h: hHalf },
      { x: x0 + wLeft + gap, y: y0, w: wRight, h: hHalf },
      { x: x0, y: y0 + hHalf + gap, w: wRight, h: H - hHalf - gap },
      { x: x0 + wRight + gap, y: y0 + hHalf + gap, w: wLeft, h: H - hHalf - gap },
    ];
  }
  // 5-plate Asymmetric Luxury Magazine Grid
  const hTop = Math.round(H * 0.44);
  const hMid = Math.round(H * 0.28);
  const hBot = H - hTop - hMid - gap * 2;
  const wLeft = Math.round(W * 0.58);
  const wRight = W - wLeft - gap;
  const wHalf = Math.round((W - gap) / 2);
  return [
    { x: x0, y: y0, w: wLeft, h: hTop },
    { x: x0 + wLeft + gap, y: y0, w: wRight, h: hTop },
    { x: x0, y: y0 + hTop + gap, w: W, h: hMid },
    { x: x0, y: y0 + hTop + hMid + gap * 2, w: wHalf, h: hBot },
    { x: x0 + wHalf + gap, y: y0 + hTop + hMid + gap * 2, w: W - wHalf - gap, h: hBot },
  ];
}

export function PosterComposerModal({
  plates,
  open,
  onClose,
}: PosterComposerModalProps) {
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
        if (set.size >= 8) break;
      }
      if (set.size >= 8) break;
    }
    return [...set];
  }, [plates]);

  // Render high-resolution 1600x2000 magazine poster onto Canvas2D
  useEffect(() => {
    if (!open || plates.length === 0) return;
    let cancelled = false;

    async function renderPoster() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      setRendering(true);
      const W = 1600;
      const H = 2000;
      canvas.width = W;
      canvas.height = H;

      // Background obsidian luxury plate
      const bg = theme.polarity === "light" ? "#F5F2EB" : "#060609";
      const fg = theme.polarity === "light" ? "#0D0D10" : "#F5F3EE";
      const muted = theme.polarity === "light" ? "#666259" : "#9A98A5";
      const accent = theme.tokens.accent;

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Ambient top glow
      const glow = ctx.createRadialGradient(W * 0.5, 140, 40, W * 0.5, 140, 900);
      glow.addColorStop(0, `${accent}26`);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      // Header Masthead
      const pad = 80;
      ctx.fillStyle = accent;
      ctx.font = "700 22px monospace";
      ctx.fillText(`KAYEN // PRISM MOODBOARD STUDIO`, pad, 96);

      ctx.fillStyle = muted;
      ctx.textAlign = "right";
      ctx.fillText(
        `${plates.length} PLATES · ${new Date().toISOString().slice(0, 10)}`,
        W - pad,
        96
      );
      ctx.textAlign = "left";

      // Divider rule
      ctx.strokeStyle = `${fg}22`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pad, 124);
      ctx.lineTo(W - pad, 124);
      ctx.stroke();

      // Monumental Poster Headline
      ctx.fillStyle = fg;
      ctx.font = "800 84px sans-serif";
      ctx.fillText((title || "KAYEN ARCHIVE").toUpperCase().slice(0, 26), pad, 224);

      ctx.fillStyle = muted;
      ctx.font = "500 24px monospace";
      ctx.fillText((subtitle || "OMNIVERSE CURATION").toUpperCase().slice(0, 56), pad, 268);

      // Load all plate images
      const loadedImgs = await Promise.all(
        plates.slice(0, 5).map(
          (p) =>
            new Promise<HTMLImageElement | null>((resolve) => {
              const img = new Image();
              img.crossOrigin = "anonymous";
              img.onload = () => resolve(img);
              img.onerror = () => resolve(null);
              img.src = p.src;
            })
        )
      );

      if (cancelled) return;

      // Collage Grid Area
      const gridY = 314;
      const gridH = 1410;
      const gridW = W - pad * 2;
      const slots = getCollageSlots(loadedImgs.length, pad, gridY, gridW, gridH, 24);

      slots.forEach((slot, i) => {
        const img = loadedImgs[i];
        const plate = plates[i];
        if (img) {
          drawCoverImage(ctx, img, slot.x, slot.y, slot.w, slot.h, 20);
        } else {
          ctx.fillStyle = "#111118";
          ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
        }

        // Plate editorial label inside frame
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "700 22px sans-serif";
        ctx.fillText(plate.title.slice(0, 32), slot.x + 24, slot.y + slot.h - 46);
        ctx.fillStyle = accent;
        ctx.font = "600 16px monospace";
        ctx.fillText(
          `${plate.universeCode} · ${plate.aesthetic.toUpperCase()}`,
          slot.x + 24,
          slot.y + slot.h - 20
        );
      });

      // Bottom Combined Color-DNA Legend Bar
      const dnaY = 1780;
      ctx.fillStyle = muted;
      ctx.font = "700 18px monospace";
      ctx.fillText("COMBINED COLOR-DNA SPECTRUM", pad, dnaY);

      const swatchCount = Math.max(1, combinedSwatches.length);
      const swatchGap = 14;
      const swatchW = Math.floor((gridW - swatchGap * (swatchCount - 1)) / swatchCount);

      combinedSwatches.forEach((hex, idx) => {
        const sx = pad + idx * (swatchW + swatchGap);
        ctx.fillStyle = hex;
        ctx.beginPath();
        ctx.roundRect(sx, dnaY + 18, swatchW, 64, 10);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = fg;
        ctx.font = "600 17px monospace";
        ctx.fillText(hex, sx + 8, dnaY + 108);
      });

      // Footer signature
      ctx.fillStyle = muted;
      ctx.font = "600 16px monospace";
      ctx.fillText("KAYEN OMNIVERSE · BESPOKE EDITORIAL EXPORT · 1600×2000", pad, H - 36);

      if (!cancelled) setRendering(false);
    }

    void renderPoster();
    return () => {
      cancelled = true;
    };
  }, [open, plates, title, subtitle, theme, combinedSwatches]);

  if (!open) return null;

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    const slug = (title || "kayen-moodboard")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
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
        body: JSON.stringify({
          title,
          description: subtitle,
          themeId,
          accentColors: combinedSwatches,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveMessage(data.error ?? "Save failed");
        return;
      }
      // Also archive locally so user sees saved history immediately
      const existing = JSON.parse(localStorage.getItem("kayen_saved_moodboards") || "[]");
      localStorage.setItem(
        "kayen_saved_moodboards",
        JSON.stringify([data.moodboard, ...existing].slice(0, 12))
      );
      setSaveMessage(
        data.storage === "postgresql"
          ? "Saved to PostgreSQL!"
          : "Saved locally (connect PostgreSQL in .env.local to sync to DB)"
      );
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
        style={{
          borderColor: "var(--k-border)",
          backgroundColor: "var(--k-bg-elevated)",
        }}
      >
        {/* Left: Live 1600x2000 Poster Canvas Preview */}
        <div className="flex items-center justify-center overflow-auto bg-black/75 p-6">
          <div className="relative w-full max-w-[460px]">
            <canvas
              ref={canvasRef}
              className="h-auto w-full rounded-xl border border-white/15 shadow-[0_30px_90px_rgba(0,0,0,0.9)]"
            />
            {rendering && (
              <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/60 font-mono text-xs tracking-[0.2em] text-white uppercase">
                Rendering 1600&times;2000 Plate...
              </div>
            )}
          </div>
        </div>

        {/* Right: Editorial Controls & Export */}
        <div
          className="flex flex-col justify-between border-t p-6 lg:border-t-0 lg:border-l"
          style={{ borderColor: "var(--k-border)" }}
        >
          <div>
            <div className="flex items-center justify-between">
              <span
                className="font-mono text-[10px] font-bold tracking-[0.22em] uppercase"
                style={{ color: "var(--k-accent)" }}
              >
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

            <h3 className="mt-3 font-[var(--font-display)] text-2xl font-bold">
              Editorial Poster Export
            </h3>
            <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--k-text-muted)" }}>
              Composes your {plates.length} pinned cross-universe plates into a crisp 1600&times;2000 PNG magazine sheet with unified Color-DNA swatches.
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <label className="block font-mono text-[10px] tracking-[0.18em] uppercase opacity-70">
                  Poster Masthead Title
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-sm outline-none focus:border-[var(--k-accent)]"
                  style={{ borderColor: "var(--k-border)" }}
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] tracking-[0.18em] uppercase opacity-70">
                  Editorial Sub-Caption
                </label>
                <input
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-sm outline-none focus:border-[var(--k-accent)]"
                  style={{ borderColor: "var(--k-border)" }}
                />
              </div>

              <div>
                <div className="font-mono text-[10px] tracking-[0.18em] uppercase opacity-70">
                  Extracted Palette ({combinedSwatches.length} Swatches)
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {combinedSwatches.map((hex) => (
                    <span
                      key={hex}
                      className="flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px]"
                      style={{ borderColor: "var(--k-border)" }}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: hex }}
                      />
                      {hex}
                    </span>
                  ))}
                </div>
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
