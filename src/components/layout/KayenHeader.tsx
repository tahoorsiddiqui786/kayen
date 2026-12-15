"use client";

import React from "react";
import Link from "next/link";
import { AutoMorphBadge } from "@/components/AutoMorphBadge";
import { AudioToggle } from "@/components/cinema/AudioToggle";

export interface HeaderNavItem {
  label: string;
  href: string;
  accent?: boolean;
}

interface KayenHeaderProps {
  subtitle: string;
  brandTitle?: string;
  crestSrc?: string;
  backHref?: string;
  backLabel?: string;
  navItems?: HeaderNavItem[];
  rightAction?: React.ReactNode;
  fixed?: boolean;
}

/**
 * Dynamic, single-line luxury HUD header shared across /, /prism, /lab, and all /universe/[slug] routes.
 */
export function KayenHeader({
  subtitle,
  brandTitle = "KAYEN",
  crestSrc,
  backHref,
  backLabel = "← Portal",
  navItems = [],
  rightAction,
  fixed = false,
}: KayenHeaderProps) {
  return (
    <header
      className={`${fixed ? "fixed top-0 right-0 left-0" : "sticky top-0"} z-50 border-b backdrop-blur-xl transition-colors duration-500`}
      style={{
        backgroundColor: "var(--k-surface)",
        borderColor: "var(--k-border)",
      }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left Brand or Back + Title */}
        <div className="flex shrink-0 items-center gap-3">
          {backHref ? (
            <Link
              href={backHref}
              className="shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.16em] uppercase transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)]"
              style={{ borderColor: "var(--k-border)" }}
            >
              {backLabel}
            </Link>
          ) : crestSrc ? (
            <a
              href="#portal-hero"
              className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-white/20 bg-black shadow-[0_0_24px_var(--k-glow)] transition-transform duration-500 hover:scale-110 hover:rotate-6"
            >
              <img
                src={crestSrc}
                alt="KAYEN Sculpted Obsidian Prism Crest"
                className="h-full w-full scale-110 object-cover"
              />
            </a>
          ) : null}

          <div className="hidden flex-col leading-none sm:flex">
            <span className="whitespace-nowrap font-[var(--font-display)] text-sm font-extrabold tracking-[0.26em]">
              {brandTitle}
            </span>
            <span
              className="mt-1 whitespace-nowrap font-mono text-[9px] tracking-[0.22em] uppercase"
              style={{ color: "var(--k-text-muted)" }}
            >
              {subtitle}
            </span>
          </div>
        </div>

        {/* Center Nav Links (Dynamic) */}
        {navItems.length > 0 && (
          <nav className="hidden items-center gap-5 whitespace-nowrap font-mono text-[11px] tracking-[0.16em] uppercase lg:flex">
            {navItems.map((item) =>
              item.href.startsWith("#") ? (
                <a
                  key={item.href}
                  href={item.href}
                  className="shrink-0 opacity-80 transition hover:opacity-100"
                  style={item.accent ? { color: "var(--k-accent)", opacity: 1 } : undefined}
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 transition hover:opacity-100 ${item.accent ? "font-bold" : "opacity-80"}`}
                  style={item.accent ? { color: "var(--k-accent)" } : undefined}
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>
        )}

        {/* Right Controls (Single-Line Locked) */}
        <div className="flex shrink-0 items-center gap-2">
          <AutoMorphBadge />
          <button
            type="button"
            title="Omniverse Command Palette (Ctrl+K)"
            onClick={() => window.dispatchEvent(new CustomEvent("kayen:open-palette"))}
            className="hidden shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.14em] uppercase transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)] sm:inline-flex"
            style={{ borderColor: "var(--k-border)", color: "var(--k-text-muted)" }}
          >
            Ctrl+K
          </button>
          <AudioToggle />
          {rightAction}
        </div>
      </div>
    </header>
  );
}
