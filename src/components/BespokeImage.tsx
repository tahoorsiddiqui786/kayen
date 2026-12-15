"use client";

import React, { useState } from "react";
import { buildSrcSet, type ProcessedAsset } from "@/lib/assets";

interface BespokeImageProps {
  asset: ProcessedAsset;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  showColorDna?: boolean;
}

/**
 * Heavy-Image Progressive Plate Renderer
 * Serves multi-width AVIF -> WebP with inline BlurDataURL fade-in for 60 FPS scrolling.
 */
export function BespokeImage({
  asset,
  alt,
  sizes = "(max-width: 768px) 100vw, 80vw",
  priority = false,
  className = "",
  imgClassName = "",
  showColorDna = false,
}: BespokeImageProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        backgroundImage: `url(${asset.blurDataUrl})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <picture>
        {asset.variants.avif.length > 0 && (
          <source type="image/avif" srcSet={buildSrcSet(asset.variants.avif)} sizes={sizes} />
        )}
        {asset.variants.webp.length > 0 && (
          <source type="image/webp" srcSet={buildSrcSet(asset.variants.webp)} sizes={sizes} />
        )}
        <img
          src={asset.src}
          alt={alt}
          width={asset.width}
          height={asset.height}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          onLoad={() => setLoaded(true)}
          className={`h-full w-full object-cover transition-opacity duration-700 ${
            loaded ? "opacity-100" : "opacity-0"
          } ${imgClassName}`}
        />
      </picture>

      {showColorDna && asset.colorDna.palette.length > 0 && (
        <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-2.5 py-1.5 backdrop-blur-md">
          <span className="font-mono text-[9px] tracking-[0.2em] text-white/70 uppercase">
            DNA
          </span>
          {asset.colorDna.palette.map((hex) => (
            <span
              key={hex}
              title={hex}
              className="h-2.5 w-2.5 rounded-full border border-white/25"
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
