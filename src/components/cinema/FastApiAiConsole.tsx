"use client";

import React, { useState } from "react";
import { hexToOklab } from "@/lib/colorMath";

const SAMPLE_PROMPTS = [
  "IMAX 70mm rain-soaked Gotham gothic rooftop at midnight with cold cobalt searchlights",
  "Hasselblad 100MP macro Kashmiri saffron Pashmina silk weave under candlelit chiaroscuro",
  "4D brass tesseract cathedral floating outside spacetime in pure obsidian void",
];

export function FastApiAiConsole() {
  const [prompt, setPrompt] = useState(SAMPLE_PROMPTS[0]);
  const [verdict, setVerdict] = useState<{ allowed: boolean; reason: string; engine: string } | null>(null);
  const [checking, setChecking] = useState(false);
  const [hex, setHex] = useState("#00FF66");

  const oklab = hexToOklab(hex);

  const runEthicsCheck = async () => {
    setChecking(true);
    try {
      const res = await fetch("/api/ai/ethics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      setVerdict(data);
    } finally {
      setChecking(false);
    }
  };

  return (
    <section className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-8">
      <div
        className="grid gap-6 rounded-3xl border p-6 backdrop-blur-xl lg:grid-cols-2 sm:p-8"
        style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-surface)" }}
      >
        {/* Left: Ethics Guardrail & FastAPI Bridge Tester */}
        <div>
          <span className="font-mono text-[10px] tracking-[0.24em] uppercase" style={{ color: "var(--k-accent)" }}>
            LAB EXPERIMENT 02 // FASTAPI AI &amp; ETHICS GUARDRAIL
          </span>
          <h3 className="mt-1 font-[var(--font-display)] text-2xl font-bold">
            Creative Charter Prompt Validator
          </h3>
          <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--k-text-muted)" }}>
            Routes directly to <code className="font-mono">services/api</code> FastAPI when online (with instant Next.js fallback). Enforces KAYEN&apos;s non-negotiable clean &amp; respectful art charter.
          </p>

          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="mt-4 w-full rounded-2xl border bg-transparent p-3.5 text-xs outline-none focus:border-[var(--k-accent)]"
            style={{ borderColor: "var(--k-border)" }}
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_PROMPTS.map((sample, i) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setPrompt(sample)}
                  className="cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase opacity-75 hover:opacity-100"
                  style={{ borderColor: "var(--k-border)" }}
                >
                  Preset {i + 1}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={checking}
              onClick={() => void runEthicsCheck()}
              className="cursor-pointer rounded-full px-5 py-2 font-mono text-[10px] font-bold tracking-[0.16em] text-black uppercase transition hover:scale-105"
              style={{ backgroundColor: "var(--k-accent)" }}
            >
              {checking ? "Checking..." : "Validate Prompt"}
            </button>
          </div>

          {verdict && (
            <div
              className="mt-4 rounded-xl border p-3.5 font-mono text-xs"
              style={{
                borderColor: verdict.allowed ? "#10B981" : "#EF4444",
                backgroundColor: "var(--k-bg-elevated)",
              }}
            >
              <div className="flex items-center justify-between">
                <span className={verdict.allowed ? "font-bold text-emerald-400" : "font-bold text-rose-400"}>
                  {verdict.allowed ? "APPROVED" : "BLOCKED"}
                </span>
                <span className="text-[10px] opacity-65 uppercase">Engine: {verdict.engine}</span>
              </div>
              <p className="mt-1 text-[11px] opacity-85">{verdict.reason}</p>
            </div>
          )}
        </div>

        {/* Right: Live Perceptual OKLab Vector Telemetry */}
        <div
          className="flex flex-col justify-between rounded-2xl border p-5"
          style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-bg-elevated)" }}
        >
          <div>
            <span className="font-mono text-[10px] tracking-[0.22em] uppercase" style={{ color: "var(--k-accent)" }}>
              PERCEPTUAL OKLAB TELEMETRY (PGVECTOR READY)
            </span>
            <h3 className="mt-1 font-[var(--font-display)] text-xl font-bold">
              3D Color-DNA Coordinate Inspector
            </h3>
            <p className="mt-1 text-xs" style={{ color: "var(--k-text-muted)" }}>
              Exact perceptual vector coordinates stored on every million-scale plate in PostgreSQL &amp; FastAPI.
            </p>
          </div>

          <div className="my-5 flex items-center gap-4">
            <input
              type="color"
              value={hex}
              onChange={(e) => setHex(e.target.value.toUpperCase())}
              className="h-14 w-14 cursor-pointer rounded-xl border-0 bg-transparent"
            />
            <div className="grid flex-1 grid-cols-3 gap-2 font-mono text-xs">
              <div className="rounded-xl border p-2.5" style={{ borderColor: "var(--k-border)" }}>
                <div className="text-[9px] opacity-55">L (Lightness)</div>
                <div className="mt-1 font-bold">{oklab.l.toFixed(4)}</div>
              </div>
              <div className="rounded-xl border p-2.5" style={{ borderColor: "var(--k-border)" }}>
                <div className="text-[9px] opacity-55">a (Green-Red)</div>
                <div className="mt-1 font-bold">{oklab.a.toFixed(4)}</div>
              </div>
              <div className="rounded-xl border p-2.5" style={{ borderColor: "var(--k-border)" }}>
                <div className="text-[9px] opacity-55">b (Blue-Yellow)</div>
                <div className="mt-1 font-bold">{oklab.b.toFixed(4)}</div>
              </div>
            </div>
          </div>

          <div className="font-mono text-[10px] uppercase opacity-65">
            Active Hex: {hex} &bull; Shared math across Next.js TS &amp; FastAPI Python/Rust PyO3
          </div>
        </div>
      </div>
    </section>
  );
}
