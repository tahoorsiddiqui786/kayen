import type { PrismPlateItem } from "./prismCatalog";
import type { KayenTheme } from "./themes";

interface CollageSlot {
  x: number;
  y: number;
  w: number;
  h: number;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  slot: CollageSlot,
  radius = 18
) {
  const { x, y, w, h } = slot;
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

function getCollageSlots(count: number, x0: number, y0: number, W: number, H: number, gap: number): CollageSlot[] {
  if (count === 1) return [{ x: x0, y: y0, w: W, h: H }];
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

export interface RenderPosterOptions {
  canvas: HTMLCanvasElement;
  plates: PrismPlateItem[];
  title: string;
  subtitle: string;
  theme: KayenTheme;
  swatches: string[];
}

/**
 * Pure Canvas2D 1600x2000 Editorial Moodboard Poster Renderer.
 */
export async function renderEditorialPoster({
  canvas,
  plates,
  title,
  subtitle,
  theme,
  swatches,
}: RenderPosterOptions): Promise<void> {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = 1600;
  const H = 2000;
  const pad = 80;
  canvas.width = W;
  canvas.height = H;

  const bg = theme.polarity === "light" ? "#F5F2EB" : "#060609";
  const fg = theme.polarity === "light" ? "#0D0D10" : "#F5F3EE";
  const muted = theme.polarity === "light" ? "#666259" : "#9A98A5";
  const accent = theme.tokens.accent;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W * 0.5, 140, 40, W * 0.5, 140, 900);
  glow.addColorStop(0, `${accent}26`);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = accent;
  ctx.font = "700 22px monospace";
  ctx.fillText("KAYEN // PRISM MOODBOARD STUDIO", pad, 96);

  ctx.fillStyle = muted;
  ctx.textAlign = "right";
  ctx.fillText(`${plates.length} PLATES · ${new Date().toISOString().slice(0, 10)}`, W - pad, 96);
  ctx.textAlign = "left";

  ctx.strokeStyle = `${fg}22`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad, 124);
  ctx.lineTo(W - pad, 124);
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.font = "800 84px sans-serif";
  ctx.fillText((title || "KAYEN ARCHIVE").toUpperCase().slice(0, 26), pad, 224);

  ctx.fillStyle = muted;
  ctx.font = "500 24px monospace";
  ctx.fillText((subtitle || "OMNIVERSE CURATION").toUpperCase().slice(0, 56), pad, 268);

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

  const gridW = W - pad * 2;
  const slots = getCollageSlots(loadedImgs.length, pad, 314, gridW, 1410, 24);

  slots.forEach((slot, i) => {
    const img = loadedImgs[i];
    const plate = plates[i];
    if (img) {
      drawCoverImage(ctx, img, slot, 20);
    } else {
      ctx.fillStyle = "#111118";
      ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
    }
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 22px sans-serif";
    ctx.fillText(plate.title.slice(0, 32), slot.x + 24, slot.y + slot.h - 46);
    ctx.fillStyle = accent;
    ctx.font = "600 16px monospace";
    ctx.fillText(`${plate.universeCode} · ${plate.aesthetic.toUpperCase()}`, slot.x + 24, slot.y + slot.h - 20);
  });

  const dnaY = 1780;
  ctx.fillStyle = muted;
  ctx.font = "700 18px monospace";
  ctx.fillText("COMBINED COLOR-DNA SPECTRUM", pad, dnaY);

  const swatchCount = Math.max(1, swatches.length);
  const swatchW = Math.floor((gridW - 14 * (swatchCount - 1)) / swatchCount);
  swatches.forEach((hex, idx) => {
    const sx = pad + idx * (swatchW + 14);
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

  ctx.fillStyle = muted;
  ctx.font = "600 16px monospace";
  ctx.fillText("KAYEN OMNIVERSE · BESPOKE EDITORIAL EXPORT · 1600×2000", pad, H - 36);
}
