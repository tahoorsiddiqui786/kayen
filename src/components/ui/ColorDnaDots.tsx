"use client";

import React from "react";

interface ColorDnaDotsProps {
  colors: string[];
  max?: number;
  size?: "sm" | "md";
  onSelectHex?: (hex: string) => void;
}

/**
 * Reusable Color-DNA swatch dots bar used across Portal, Universes, Runway & PRISM.
 */
export function ColorDnaDots({
  colors,
  max = 5,
  size = "sm",
  onSelectHex,
}: ColorDnaDotsProps) {
  const dimClass = size === "md" ? "h-3.5 w-3.5" : "h-2.5 w-2.5";

  return (
    <div className="flex shrink-0 items-center gap-1">
      {colors.slice(0, max).map((hex) =>
        onSelectHex ? (
          <button
            key={hex}
            type="button"
            title={`Match color ${hex}`}
            onClick={() => onSelectHex(hex)}
            className={`${dimClass} cursor-pointer rounded-full border border-white/25 transition hover:scale-125`}
            style={{ backgroundColor: hex }}
          />
        ) : (
          <span
            key={hex}
            title={hex}
            className={`${dimClass} rounded-full border border-white/25`}
            style={{ backgroundColor: hex }}
          />
        )
      )}
    </div>
  );
}
