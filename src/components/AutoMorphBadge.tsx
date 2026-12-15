"use client";

import React from "react";
import { useKayenTheme } from "./ThemeContext";

/**
 * Compact HUD control displaying the live 5-minute Auto-Morph countdown.
 * Click countdown pill to pause/resume auto-morph; click Shuffle to morph immediately.
 */
export function AutoMorphBadge() {
  const { autoMorphEnabled, secondsUntilMorph, toggleAutoMorph, morphRandomTheme } =
    useKayenTheme();

  const mins = Math.floor(secondsUntilMorph / 60);
  const secs = String(secondsUntilMorph % 60).padStart(2, "0");

  return (
    <div
      className="inline-flex items-center overflow-hidden rounded-full border font-mono text-[10px] tracking-[0.14em] uppercase"
      style={{
        borderColor: "var(--k-border)",
        backgroundColor: "var(--k-bg-elevated)",
      }}
    >
      <button
        type="button"
        onClick={toggleAutoMorph}
        title={
          autoMorphEnabled
            ? "Auto-Morph ON: new theme on refresh & every 5m (click to pause)"
            : "Auto-Morph PAUSED (click to resume 5m cycle)"
        }
        className="flex cursor-pointer items-center gap-1.5 px-2.5 py-1.5 transition hover:text-[var(--k-accent)]"
        style={{ color: autoMorphEnabled ? "var(--k-text)" : "var(--k-text-muted)" }}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${autoMorphEnabled ? "animate-pulse" : "opacity-35"}`}
          style={{ backgroundColor: "var(--k-accent)" }}
        />
        <span>{autoMorphEnabled ? `AUTO ${mins}:${secs}` : "AUTO OFF"}</span>
      </button>
      <button
        type="button"
        onClick={morphRandomTheme}
        title="Morph to a random theme right now"
        className="cursor-pointer border-l px-2.5 py-1.5 font-bold transition hover:bg-white/10"
        style={{
          borderColor: "var(--k-border)",
          color: "var(--k-accent)",
        }}
      >
        ↻
      </button>
    </div>
  );
}
