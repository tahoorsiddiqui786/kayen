"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  KAYEN_THEMES,
  type KayenTheme,
  type ThemeId,
  type TypographyMode,
} from "@/lib/themes";

interface ThemeContextValue {
  themeId: ThemeId;
  theme: KayenTheme;
  typography: TypographyMode;
  isFracturing: boolean;
  setTheme: (id: ThemeId, opts?: { syncTypography?: boolean; fracture?: boolean }) => void;
  setTypography: (mode: TypographyMode) => void;
  triggerFracture: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeId, setThemeId] = useState<ThemeId>("obsidian-cinema");
  const [typography, setTypography] = useState<TypographyMode>("photo-mask");
  const [isFracturing, setIsFracturing] = useState(false);

  const theme = KAYEN_THEMES[themeId];

  const applyTokens = useCallback((nextTheme: KayenTheme) => {
    const root = document.documentElement;
    root.setAttribute("data-theme", nextTheme.id);
    root.style.setProperty("--k-bg", nextTheme.tokens.bg);
    root.style.setProperty("--k-bg-elevated", nextTheme.tokens.bgElevated);
    root.style.setProperty("--k-surface", nextTheme.tokens.surface);
    root.style.setProperty("--k-text", nextTheme.tokens.text);
    root.style.setProperty("--k-text-muted", nextTheme.tokens.textMuted);
    root.style.setProperty("--k-accent", nextTheme.tokens.accent);
    root.style.setProperty("--k-accent-alt", nextTheme.tokens.accentAlt);
    root.style.setProperty("--k-border", nextTheme.tokens.border);
    root.style.setProperty("--k-glow", nextTheme.tokens.glow);
  }, []);

  useEffect(() => {
    applyTokens(theme);
  }, [theme, applyTokens]);

  const triggerFracture = useCallback(() => {
    setIsFracturing(true);
    window.setTimeout(() => setIsFracturing(false), 440);
  }, []);

  const setTheme = useCallback(
    (id: ThemeId, opts?: { syncTypography?: boolean; fracture?: boolean }) => {
      const next = KAYEN_THEMES[id];
      setThemeId(id);
      if (opts?.syncTypography !== false) {
        setTypography(next.typographyDefault);
      }
      if (opts?.fracture || id === "jester-anarchy" || id === "comic-halftone") {
        triggerFracture();
      }
    },
    [triggerFracture]
  );

  return (
    <ThemeContext.Provider
      value={{
        themeId,
        theme,
        typography,
        isFracturing,
        setTheme,
        setTypography,
        triggerFracture,
      }}
    >
      <div className={`kayen-grain kayen-atmosphere min-h-screen ${isFracturing ? "kayen-fracturing" : ""}`}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useKayenTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useKayenTheme must be used inside ThemeProvider");
  return ctx;
}
