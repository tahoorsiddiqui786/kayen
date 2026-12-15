"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { THEME_LIST, TYPOGRAPHY_LIST } from "@/lib/themes";
import { UNIVERSES_REGISTRY } from "@/universes/registry";
import { useKayenTheme } from "./ThemeContext";
import { kayenAudio } from "@/lib/audioEngine";

interface PaletteAction {
  id: string;
  group: "Navigate" | "Universe" | "Theme" | "Typography";
  title: string;
  subtitle: string;
  accent?: string;
  run: () => void;
}

/**
 * Global Omniverse Command Palette (Ctrl+K / Cmd+K)
 * Instant jump across all 14 Universes, 14 Themes, 8 Typography Engines, Portal & /lab.
 */
export function CommandPalette() {
  const router = useRouter();
  const { setTheme, setTypography } = useKayenTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onCustomOpen = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("kayen:open-palette", onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("kayen:open-palette", onCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const actions = useMemo<PaletteAction[]>(() => {
    const nav: PaletteAction[] = [
      {
        id: "nav-portal",
        group: "Navigate",
        title: "KAYEN Omniverse Portal",
        subtitle: "Return to Home Gateway (/)",
        run: () => router.push("/"),
      },
      {
        id: "nav-prism",
        group: "Navigate",
        title: "PRISM Color-DNA Vault & Moodboard Studio",
        subtitle: "Search by OKLab hex color & export 1600x2000 PNG posters (/prism)",
        run: () => router.push("/prism"),
      },
      {
        id: "nav-lab",
        group: "Navigate",
        title: "Experimental /lab Sandbox",
        subtitle: "Open GPU Shader & Optical Loupe Lab (/lab)",
        run: () => router.push("/lab"),
      },
    ];

    const universeActions: PaletteAction[] = UNIVERSES_REGISTRY.map((u) => ({
      id: `u-${u.slug}`,
      group: "Universe",
      title: `${u.code} · ${u.name}`,
      subtitle: u.tagline,
      accent: u.chapters[0]?.paletteHint[1] ?? u.chapters[0]?.paletteHint[0],
      run: () => router.push(`/universe/${u.slug}`),
    }));

    const themeActions: PaletteAction[] = THEME_LIST.map((t) => ({
      id: `t-${t.id}`,
      group: "Theme",
      title: `Theme: ${t.label}`,
      subtitle: t.description,
      accent: t.tokens.accent,
      run: () => {
        setTheme(t.id, { syncTypography: true, fracture: t.id === "jester-anarchy" });
        kayenAudio.playPulse(t.id === "jester-anarchy" ? "fracture" : "chime");
      },
    }));

    const typoActions: PaletteAction[] = TYPOGRAPHY_LIST.map((p) => ({
      id: `ty-${p.id}`,
      group: "Typography",
      title: `Text Engine: ${p.label}`,
      subtitle: p.vibe,
      run: () => setTypography(p.id),
    }));

    return [...nav, ...universeActions, ...themeActions, ...typoActions];
  }, [router, setTheme, setTypography]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions.slice(0, 18);
    return actions
      .filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.subtitle.toLowerCase().includes(q) ||
          a.group.toLowerCase().includes(q)
      )
      .slice(0, 20);
  }, [actions, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="KAYEN Omniverse Command Palette"
      onClick={() => setOpen(false)}
      className="fixed inset-0 z-[110] flex items-start justify-center bg-black/80 px-4 pt-[12vh] backdrop-blur-xl"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-2xl border shadow-[0_30px_100px_rgba(0,0,0,0.9)]"
        style={{
          borderColor: "var(--k-border)",
          backgroundColor: "var(--k-bg-elevated)",
        }}
      >
        <div
          className="flex items-center gap-3 border-b px-5 py-4"
          style={{ borderColor: "var(--k-border)" }}
        >
          <span
            className="font-mono text-xs font-bold tracking-[0.2em]"
            style={{ color: "var(--k-accent)" }}
          >
            &gt;_
          </span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to any Universe (gotham, exoverse, kashir, what-if), Theme, or Text Engine..."
            className="w-full bg-transparent text-sm outline-none placeholder:opacity-50"
            style={{ color: "var(--k-text)" }}
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="cursor-pointer rounded-md border px-2 py-0.5 font-mono text-[10px] opacity-70 hover:opacity-100"
            style={{ borderColor: "var(--k-border)" }}
          >
            ESC
          </button>
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center font-mono text-xs opacity-60">
              No matching Universe, Theme, or Engine found.
            </div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  item.run();
                  setOpen(false);
                }}
                className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-4 py-3 text-left transition hover:bg-white/[0.06]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/25"
                    style={{ backgroundColor: item.accent ?? "var(--k-accent)" }}
                  />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">{item.title}</div>
                    <div
                      className="truncate text-xs"
                      style={{ color: "var(--k-text-muted)" }}
                    >
                      {item.subtitle}
                    </div>
                  </div>
                </div>
                <span
                  className="shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[9px] tracking-[0.16em] uppercase"
                  style={{
                    borderColor: "var(--k-border)",
                    color: "var(--k-text-muted)",
                  }}
                >
                  {item.group}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
