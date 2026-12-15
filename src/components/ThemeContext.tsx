"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  KAYEN_THEMES,
  THEME_LIST,
  type KayenTheme,
  type ThemeId,
  type TypographyMode,
} from "@/lib/themes";
import { kayenAudio } from "@/lib/audioEngine";

const STORAGE_LAST_THEME_KEY = "kayen_last_theme_id";
const AUTO_MORPH_INTERVAL_SECONDS = 300; // 5 minutes

function pickRandomThemeId(exclude?: ThemeId | string | null): ThemeId {
  const pool = THEME_LIST.filter((t) => t.id !== exclude);
  const chosen = pool[Math.floor(Math.random() * pool.length)] ?? THEME_LIST[0];
  return chosen.id;
}

interface ThemeContextValue {
  themeId: ThemeId;
  theme: KayenTheme;
  typography: TypographyMode;
  isFracturing: boolean;
  autoMorphEnabled: boolean;
  secondsUntilMorph: number;
  initialRefreshHandled: boolean;
  setTheme: (id: ThemeId, opts?: { syncTypography?: boolean; fracture?: boolean }) => void;
  setTypography: (mode: TypographyMode) => void;
  triggerFracture: () => void;
  toggleAutoMorph: () => void;
  morphRandomTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeId, setThemeId] = useState<ThemeId>("obsidian-cinema");
  const [typography, setTypography] = useState<TypographyMode>("photo-mask");
  const [isFracturing, setIsFracturing] = useState(false);
  const [autoMorphEnabled, setAutoMorphEnabled] = useState(true);
  const [secondsUntilMorph, setSecondsUntilMorph] = useState(AUTO_MORPH_INTERVAL_SECONDS);
  const [initialRefreshHandled, setInitialRefreshHandled] = useState(false);
  const currentThemeRef = useRef<ThemeId>(themeId);
  const secondsRef = useRef<number>(AUTO_MORPH_INTERVAL_SECONDS);

  const theme = KAYEN_THEMES[themeId];

  useEffect(() => {
    currentThemeRef.current = themeId;
  }, [themeId]);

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

  const persistTheme = useCallback((id: ThemeId) => {
    try {
      window.localStorage.setItem(STORAGE_LAST_THEME_KEY, id);
    } catch {
      // Ignore private-mode storage restrictions
    }
  }, []);

  const setTheme = useCallback(
    (id: ThemeId, opts?: { syncTypography?: boolean; fracture?: boolean }) => {
      const next = KAYEN_THEMES[id];
      setThemeId(id);
      persistTheme(id);
      secondsRef.current = AUTO_MORPH_INTERVAL_SECONDS;
      setSecondsUntilMorph(AUTO_MORPH_INTERVAL_SECONDS);
      if (opts?.syncTypography !== false) {
        setTypography(next.typographyDefault);
      }
      if (opts?.fracture || id === "jester-anarchy" || id === "comic-halftone") {
        triggerFracture();
      }
    },
    [persistTheme, triggerFracture]
  );

  const morphRandomTheme = useCallback(() => {
    const nextId = pickRandomThemeId(currentThemeRef.current);
    const next = KAYEN_THEMES[nextId];
    setThemeId(nextId);
    setTypography(next.typographyDefault);
    persistTheme(nextId);
    secondsRef.current = AUTO_MORPH_INTERVAL_SECONDS;
    setSecondsUntilMorph(AUTO_MORPH_INTERVAL_SECONDS);
    if (nextId === "jester-anarchy" || nextId === "comic-halftone") {
      triggerFracture();
    }
    kayenAudio.playPulse(nextId === "jester-anarchy" ? "fracture" : "chime");
  }, [persistTheme, triggerFracture]);

  // 1. Auto-morph to a guaranteed-different random Theme on EVERY page refresh!
  useEffect(() => {
    let previousId: string | null = null;
    try {
      previousId = window.localStorage.getItem(STORAGE_LAST_THEME_KEY);
    } catch {
      previousId = null;
    }

    const freshId = pickRandomThemeId(previousId);
    const freshTheme = KAYEN_THEMES[freshId];
    setThemeId(freshId);
    setTypography(freshTheme.typographyDefault);
    persistTheme(freshId);
    secondsRef.current = AUTO_MORPH_INTERVAL_SECONDS;
    setSecondsUntilMorph(AUTO_MORPH_INTERVAL_SECONDS);
    setInitialRefreshHandled(true);
  }, [persistTheme]);

  // 2. Auto-morph automatically every 5 minutes (300 seconds) while enabled!
  useEffect(() => {
    if (!autoMorphEnabled) return;

    const timer = window.setInterval(() => {
      if (secondsRef.current <= 1) {
        const nextId = pickRandomThemeId(currentThemeRef.current);
        const next = KAYEN_THEMES[nextId];
        setThemeId(nextId);
        setTypography(next.typographyDefault);
        persistTheme(nextId);
        if (nextId === "jester-anarchy" || nextId === "comic-halftone") {
          triggerFracture();
        }
        kayenAudio.playPulse(nextId === "jester-anarchy" ? "fracture" : "chime");
        secondsRef.current = AUTO_MORPH_INTERVAL_SECONDS;
        setSecondsUntilMorph(AUTO_MORPH_INTERVAL_SECONDS);
      } else {
        secondsRef.current -= 1;
        setSecondsUntilMorph(secondsRef.current);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [autoMorphEnabled, persistTheme, triggerFracture]);

  const toggleAutoMorph = useCallback(() => {
    setAutoMorphEnabled((prev) => {
      if (!prev) {
        secondsRef.current = AUTO_MORPH_INTERVAL_SECONDS;
        setSecondsUntilMorph(AUTO_MORPH_INTERVAL_SECONDS);
      }
      return !prev;
    });
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        themeId,
        theme,
        typography,
        isFracturing,
        autoMorphEnabled,
        secondsUntilMorph,
        initialRefreshHandled,
        setTheme,
        setTypography,
        triggerFracture,
        toggleAutoMorph,
        morphRandomTheme,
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
