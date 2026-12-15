"use client";

import React, { useEffect, useState } from "react";
import { kayenAudio } from "@/lib/audioEngine";
import { useKayenTheme } from "@/components/ThemeContext";

export function AudioToggle() {
  const { themeId, isFracturing } = useKayenTheme();
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    kayenAudio.setTheme(themeId);
  }, [themeId]);

  useEffect(() => {
    if (isFracturing) {
      kayenAudio.playPulse("fracture");
    }
  }, [isFracturing]);

  const handleToggle = () => {
    const next = kayenAudio.toggle();
    setEnabled(next);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={enabled}
      title="Toggle reactive Web Audio spatial soundscape"
      className="flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.14em] uppercase transition-all hover:border-[var(--k-accent)]"
      style={{
        borderColor: enabled ? "var(--k-accent)" : "var(--k-border)",
        backgroundColor: enabled ? "var(--k-bg-elevated)" : "transparent",
        color: enabled ? "var(--k-accent)" : "var(--k-text-muted)",
      }}
    >
      <span className="flex h-3 shrink-0 items-end gap-[2px]">
        <span
          className={`w-[2px] rounded-full transition-all duration-300 ${
            enabled ? "h-3 animate-pulse" : "h-1 opacity-40"
          }`}
          style={{ backgroundColor: "currentColor" }}
        />
        <span
          className={`w-[2px] rounded-full transition-all duration-300 ${
            enabled ? "h-2 animate-bounce" : "h-1 opacity-40"
          }`}
          style={{ backgroundColor: "currentColor" }}
        />
        <span
          className={`w-[2px] rounded-full transition-all duration-300 ${
            enabled ? "h-3 animate-pulse" : "h-1 opacity-40"
          }`}
          style={{ backgroundColor: "currentColor" }}
        />
      </span>
      <span>{enabled ? "SFX ON" : "SFX"}</span>
    </button>
  );
}
