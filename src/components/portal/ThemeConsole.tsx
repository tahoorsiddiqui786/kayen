"use client";

import React from "react";
import { THEME_LIST, TYPOGRAPHY_LIST, TYPOGRAPHY_PRESETS } from "@/lib/themes";
import { useKayenTheme } from "@/components/ThemeContext";

export function ThemeConsole() {
  const { themeId, theme, typography, setTheme, setTypography } = useKayenTheme();
  const activeTypoClass = TYPOGRAPHY_PRESETS[typography].className;

  return (
    <section id="theme-console" className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-8">
      <div
        className="rounded-3xl border p-6 backdrop-blur-xl sm:p-10"
        style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-surface)" }}
      >
        <div
          className="flex flex-col justify-between gap-4 border-b pb-6 md:flex-row md:items-end"
          style={{ borderColor: "var(--k-border)" }}
        >
          <div>
            <p className="font-mono text-xs tracking-[0.24em] uppercase" style={{ color: "var(--k-accent)" }}>
              01 // Live Aesthetic &amp; Typography Matrix
            </p>
            <h2 className="mt-2 font-[var(--font-display)] text-2xl font-bold sm:text-4xl">
              14 Visual Skins &times; 8 Crazy Text Engines
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed sm:text-sm" style={{ color: "var(--k-text-muted)" }}>
            Auto-morphs on every refresh &amp; every 5 minutes — or click any skin below to transform the WebGL aurora, color polarity, atmospheric overlays, and kinetic typography live.
          </p>
        </div>

        <div className="mt-6">
          <div className="mb-3 font-mono text-[11px] tracking-[0.2em] uppercase" style={{ color: "var(--k-text-muted)" }}>
            Visual Themes ({THEME_LIST.length})
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
            {THEME_LIST.map((item) => {
              const active = item.id === themeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTheme(item.id, { syncTypography: true })}
                  className="cursor-pointer rounded-xl border p-2.5 text-left transition-all duration-300 hover:-translate-y-0.5"
                  style={{
                    borderColor: active ? item.tokens.accent : "var(--k-border)",
                    backgroundColor: active ? item.tokens.bgElevated : "transparent",
                    boxShadow: active ? `0 0 24px ${item.tokens.glow}` : "none",
                  }}
                >
                  <div className="mb-2 flex items-center gap-1">
                    <span className="h-3 w-3 rounded-full border border-white/25" style={{ backgroundColor: item.tokens.bg }} />
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.tokens.accent }} />
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.tokens.accentAlt }} />
                  </div>
                  <div className="truncate font-mono text-[10px] font-bold tracking-[0.14em] uppercase">
                    {item.shortLabel}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8">
          <div className="mb-3 font-mono text-[11px] tracking-[0.2em] uppercase" style={{ color: "var(--k-text-muted)" }}>
            Kinetic Typography Engines ({TYPOGRAPHY_LIST.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {TYPOGRAPHY_LIST.map((preset) => {
              const active = preset.id === typography;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setTypography(preset.id)}
                  className="cursor-pointer rounded-full border px-4 py-2 font-mono text-xs tracking-[0.12em] uppercase transition-all"
                  style={{
                    borderColor: active ? "var(--k-accent)" : "var(--k-border)",
                    backgroundColor: active ? "var(--k-accent)" : "transparent",
                    color: active ? (theme.polarity === "light" ? "#FFFFFF" : "#050507") : "var(--k-text)",
                  }}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div
            className="mt-6 flex flex-col items-center justify-center overflow-hidden rounded-2xl border px-6 py-10 text-center"
            style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-bg-elevated)" }}
          >
            <span className="mb-3 font-mono text-[10px] tracking-[0.28em] uppercase" style={{ color: "var(--k-text-muted)" }}>
              LIVE SPECIMEN // {TYPOGRAPHY_PRESETS[typography].label} — {TYPOGRAPHY_PRESETS[typography].vibe}
            </span>
            <div className={`transition-all duration-300 ${activeTypoClass}`} style={{ fontSize: "clamp(2.2rem, 7vw, 5.5rem)" }}>
              BEYOND REALITY
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
