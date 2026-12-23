"use client";

import React from "react";
import type { UniverseDefinition } from "@/universes/types";
import { SHADER_PRESETS, ShaderPlate, type ShaderMode } from "@/components/cinema/ShaderPlate";
import { SplitCurtain } from "@/components/cinema/SplitCurtain";
import { OpticalLoupe } from "@/components/cinema/OpticalLoupe";
import { kayenAudio } from "@/lib/audioEngine";

interface SignatureMechanicStageProps {
  universe: UniverseDefinition;
  plateSrc: string;
  altPlateSrc?: string;
  loupeSrc: string;
  activeShader: ShaderMode;
  onSelectShader: (mode: ShaderMode) => void;
  onOpenCinema?: () => void;
}

export function SignatureMechanicStage({
  universe,
  plateSrc,
  altPlateSrc,
  loupeSrc,
  activeShader,
  onSelectShader,
  onOpenCinema,
}: SignatureMechanicStageProps) {
  return (
    <section id="signature-stage" className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-8">
      <div
        className="overflow-hidden rounded-3xl border backdrop-blur-xl"
        style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-surface)" }}
      >
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-4"
          style={{ borderColor: "var(--k-border)" }}
        >
          <div>
            <span className="font-mono text-[10px] tracking-[0.24em] uppercase" style={{ color: "var(--k-accent)" }}>
              SIGNATURE MECHANIC // {universe.mechanicKind.toUpperCase()}
            </span>
            <h2 className="mt-0.5 font-[var(--font-display)] text-xl font-bold sm:text-2xl">
              {universe.signatureMechanic}
            </h2>
          </div>

          {onOpenCinema && (
            <button
              type="button"
              onClick={onOpenCinema}
              className="cursor-pointer whitespace-nowrap rounded-full border px-4 py-1.5 font-mono text-[10px] font-bold tracking-[0.16em] uppercase transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)]"
              style={{ borderColor: "var(--k-border)" }}
            >
              Fullscreen Theatre ↗
            </button>
          )}
        </div>

        {universe.mechanicKind === "split-curtain" && plateSrc && (
          <SplitCurtain
            leftSrc={plateSrc}
            rightSrc={altPlateSrc}
            alt={universe.name}
            leftLabel={universe.mechanicConfig.leftLabel ?? "REALITY A"}
            rightLabel={universe.mechanicConfig.rightLabel ?? "REALITY B"}
            leftFilter={altPlateSrc ? "none" : undefined}
            className="aspect-[16/9] max-h-[560px] w-full"
          />
        )}

        {universe.mechanicKind === "optical-loupe" && loupeSrc && (
          <OpticalLoupe
            src={loupeSrc}
            alt={`${universe.name} Macro Inspection`}
            zoom={3.4}
            lensSize={210}
            label={universe.mechanicConfig.loupeLabel ?? "100MP MACRO LOUPE"}
            className="aspect-[16/9] max-h-[560px] w-full"
          />
        )}

        {universe.mechanicKind === "glsl-stage" && plateSrc && (
          <>
            <ShaderPlate
              src={plateSrc}
              alt={`${universe.name} GLSL Stage`}
              mode={activeShader}
              className="aspect-[16/9] max-h-[560px] w-full"
            />
            <div
              className="flex flex-wrap items-center justify-between gap-2 border-t px-6 py-4"
              style={{ borderColor: "var(--k-border)" }}
            >
              <div className="flex flex-wrap gap-2">
                {SHADER_PRESETS.map((preset) => {
                  const active = activeShader === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        onSelectShader(preset.id);
                        kayenAudio.playPulse(preset.id === "chaos-fracture" ? "fracture" : "chime");
                      }}
                      className="cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.14em] uppercase transition"
                      style={{
                        borderColor: active ? "var(--k-accent)" : "var(--k-border)",
                        backgroundColor: active ? "var(--k-accent)" : "transparent",
                        color: active ? "#050507" : "var(--k-text)",
                      }}
                    >
                      {preset.shortLabel}
                    </button>
                  );
                })}
              </div>
              <span className="font-mono text-[11px]" style={{ color: "var(--k-text-muted)" }}>
                Dedicated Nano Banana 3 drop slots ready
              </span>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
