"use client";

import React, { useRef } from "react";
import type { UniverseChapterPreview } from "@/universes/types";
import { ShaderPlate, type ShaderMode } from "./ShaderPlate";

interface HorizontalRunwayProps {
  universeName: string;
  chapters: UniverseChapterPreview[];
  plateSrc: string;
  onSelectShader?: (mode: ShaderMode) => void;
}

/**
 * Horizontal Editorial Runway
 * Smooth horizontal chapter gallery where each visual chapter showcases its own
 * distinct GLSL film grade, camera telemetry, lore narrative, and Color-DNA swatch bar.
 */
export function HorizontalRunway({
  universeName,
  chapters,
  plateSrc,
  onSelectShader,
}: HorizontalRunwayProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const nudge = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.min(el.clientWidth * 0.78, 520), behavior: "smooth" });
  };

  return (
    <section className="relative z-10 mx-auto max-w-7xl px-4 py-14 sm:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p
            className="font-mono text-xs tracking-[0.24em] uppercase"
            style={{ color: "var(--k-accent)" }}
          >
            Horizontal Editorial Runway // {chapters.length} Deep Chapters
          </p>
          <h2 className="mt-2 font-[var(--font-display)] text-2xl font-bold sm:text-4xl">
            Inside {universeName}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => nudge(-1)}
            aria-label="Scroll chapters left"
            className="cursor-pointer rounded-full border px-4 py-2 font-mono text-xs transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)]"
            style={{ borderColor: "var(--k-border)" }}
          >
            &larr; PREV
          </button>
          <button
            type="button"
            onClick={() => nudge(1)}
            aria-label="Scroll chapters right"
            className="cursor-pointer rounded-full border px-4 py-2 font-mono text-xs transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)]"
            style={{ borderColor: "var(--k-border)" }}
          >
            NEXT &rarr;
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-6"
        style={{ scrollbarWidth: "thin" }}
      >
        {chapters.map((chapter, idx) => (
          <article
            key={chapter.title}
            className="group flex w-[86vw] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border backdrop-blur-xl transition-all duration-300 hover:border-[var(--k-accent)] sm:w-[460px] lg:w-[500px]"
            style={{
              borderColor: "var(--k-border)",
              backgroundColor: "var(--k-surface)",
            }}
          >
            <div className="relative">
              <ShaderPlate
                src={plateSrc}
                alt={`${chapter.title} — ${chapter.aesthetic}`}
                mode={chapter.shaderPreset}
                className="aspect-[16/10] w-full"
              />
              <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 rounded-full border border-white/20 bg-black/75 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.2em] text-white uppercase backdrop-blur-md">
                <span>CH {String(idx + 1).padStart(2, "0")}</span>
                <span className="opacity-40">&bull;</span>
                <span style={{ color: "var(--k-accent)" }}>{chapter.aesthetic}</span>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <h3 className="font-[var(--font-display)] text-2xl font-bold leading-snug">
                  {chapter.title}
                </h3>
                <p
                  className="mt-2.5 text-sm leading-relaxed"
                  style={{ color: "var(--k-text-muted)" }}
                >
                  {chapter.story}
                </p>
              </div>

              <div className="mt-6 space-y-3 border-t pt-4" style={{ borderColor: "var(--k-border)" }}>
                <div className="font-mono text-[10px] tracking-[0.16em] uppercase opacity-75">
                  OPTICS: {chapter.cameraSpec}
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {chapter.paletteHint.map((hex) => (
                      <span
                        key={hex}
                        title={hex}
                        className="h-3.5 w-3.5 rounded-full border border-white/25"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>

                  {onSelectShader && (
                    <button
                      type="button"
                      onClick={() => onSelectShader(chapter.shaderPreset)}
                      className="cursor-pointer rounded-full border px-3 py-1 font-mono text-[10px] font-bold tracking-[0.16em] uppercase transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)]"
                      style={{ borderColor: "var(--k-border)" }}
                    >
                      Load Grade ({chapter.shaderPreset})
                    </button>
                  )}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
