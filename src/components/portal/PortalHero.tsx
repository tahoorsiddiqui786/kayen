"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TYPOGRAPHY_PRESETS } from "@/lib/themes";
import type { ProcessedAsset } from "@/lib/assets";
import { useKayenTheme } from "@/components/ThemeContext";
import { BespokeImage } from "@/components/BespokeImage";

gsap.registerPlugin(ScrollTrigger);

interface PortalHeroProps {
  crestAsset: ProcessedAsset | null;
  heroAsset: ProcessedAsset | null;
}

export function PortalHero({ crestAsset, heroAsset }: PortalHeroProps) {
  const { theme, typography } = useKayenTheme();
  const [heroTilt, setHeroTilt] = useState({ x: 0, y: 0 });
  const heroBgRef = useRef<HTMLDivElement | null>(null);
  const activeTypoClass = TYPOGRAPHY_PRESETS[typography].className;

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (heroBgRef.current) {
        gsap.to(heroBgRef.current, {
          yPercent: 18,
          scale: 1.12,
          ease: "none",
          scrollTrigger: {
            trigger: "#portal-hero",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    });
    return () => ctx.revert();
  }, []);

  const handlePointerMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHeroTilt({
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 16,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 10,
    });
  };

  return (
    <section
      id="portal-hero"
      onMouseMove={handlePointerMove}
      className="relative z-10 flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 pt-24 pb-16 sm:px-8"
    >
      {heroAsset && (
        <div ref={heroBgRef} className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div
            className="h-full w-full transition-transform duration-700 ease-out"
            style={{ transform: `translate3d(${-heroTilt.x}px, ${-heroTilt.y}px, 0) scale(1.06)` }}
          >
            <BespokeImage
              asset={heroAsset}
              alt="KAYEN Omniverse Dimensional Gateway"
              sizes="100vw"
              priority
              className="h-full w-full"
              imgClassName={theme.polarity === "light" ? "opacity-30 contrast-125" : "opacity-65"}
            />
          </div>
          <div
            className="absolute inset-0"
            style={{
              background:
                theme.polarity === "light"
                  ? "radial-gradient(circle at 50% 45%, transparent 12%, var(--k-bg) 88%)"
                  : "radial-gradient(circle at 50% 42%, rgba(5,5,7,0.18) 0%, var(--k-bg) 86%)",
            }}
          />
        </div>
      )}

      <div className="mb-6 flex flex-col items-center gap-4">
        {crestAsset && (
          <div
            className="relative h-24 w-24 overflow-hidden rounded-full border p-1 sm:h-28 sm:w-28"
            style={{
              borderColor: "var(--k-border)",
              backgroundColor: "#050507",
              boxShadow: "0 0 60px var(--k-glow)",
            }}
          >
            <img
              src={crestAsset.src}
              alt="KAYEN Bespoke Obsidian Crystal Aperture Crest"
              className="h-full w-full rounded-full object-cover"
            />
          </div>
        )}

        <div
          className="flex flex-wrap items-center justify-center gap-2 rounded-full border px-4 py-1.5 font-mono text-[11px] tracking-[0.22em] uppercase backdrop-blur-md"
          style={{
            borderColor: "var(--k-border)",
            backgroundColor: "var(--k-surface)",
            color: "var(--k-accent)",
          }}
        >
          <span>5 Macro-Dimensions</span>
          <span className="opacity-40">&bull;</span>
          <span>14+ Deep Universes</span>
          <span className="opacity-40">&bull;</span>
          <span>Active: {theme.label}</span>
        </div>
      </div>

      <h1
        className={`select-none text-center transition-all duration-500 ${activeTypoClass}`}
        style={{ fontSize: "clamp(4.4rem, 16.5vw, 14.5rem)" }}
      >
        KAYEN
      </h1>

      <p
        className="mt-5 max-w-2xl text-center text-sm leading-relaxed sm:text-base md:text-lg"
        style={{ color: "var(--k-text-muted)" }}
      >
        The Infinite Visual Omniverse — where{" "}
        <span style={{ color: "var(--k-text)" }} className="font-semibold">
          Gotham Noir &amp; Jester Chaos, Superhero Multiverses, 4D Outside-The-Universe Exoverse,
          Hypothetical What-If Realities, Luxury Kashir Craft, and Hyper-Photography
        </span>{" "}
        collide inside one 60 FPS WebGL &amp; Nano Banana 3 engine.
      </p>

      <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
        <a
          href="#universes"
          className="rounded-full px-7 py-3 font-mono text-xs font-bold tracking-[0.2em] uppercase transition-transform duration-300 hover:scale-105"
          style={{
            backgroundColor: "var(--k-accent)",
            color: theme.polarity === "light" ? "#FFFFFF" : "#050507",
            boxShadow: "0 10px 35px var(--k-glow)",
          }}
        >
          Explore 14 Universes
        </a>
        <Link
          href="/prism"
          className="rounded-full border px-7 py-3 font-mono text-xs font-bold tracking-[0.2em] uppercase backdrop-blur-md transition-colors hover:border-[var(--k-accent)] hover:text-[var(--k-accent)]"
          style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-surface)" }}
        >
          Open PRISM Vault ↗
        </Link>
        <a
          href="#theme-console"
          className="rounded-full border px-6 py-3 font-mono text-xs tracking-[0.2em] uppercase backdrop-blur-md transition-colors hover:border-[var(--k-accent)]"
          style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-surface)" }}
        >
          Themes &amp; Text
        </a>
      </div>
    </section>
  );
}
