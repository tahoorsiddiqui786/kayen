"use client";

import React from "react";

const COMMAND_CHIPS = ["npm run dev", "npm run assets:process", "npm run db:push"];

export function KayenFooter() {
  return (
    <footer
      className="relative z-10 mt-12 border-t px-4 py-12 sm:px-8"
      style={{
        borderColor: "var(--k-border)",
        backgroundColor: "var(--k-bg-elevated)",
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div>
          <div className="font-[var(--font-display)] text-lg font-extrabold tracking-[0.28em]">
            KAYEN // OMNIVERSE
          </div>
          <p className="mt-1 font-mono text-xs" style={{ color: "var(--k-text-muted)" }}>
            Next.js App Router · TypeScript · Tailwind v4 · GSAP · Lenis · Three.js · PostgreSQL (Drizzle) · Sharp · Nano Banana 3
          </p>
        </div>
        <div className="flex flex-wrap gap-2 font-mono text-[11px]" style={{ color: "var(--k-accent)" }}>
          {COMMAND_CHIPS.map((cmd) => (
            <span
              key={cmd}
              className="rounded-full border px-3 py-1"
              style={{ borderColor: "var(--k-border)" }}
            >
              {cmd}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
