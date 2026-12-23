"use client";

import React, { useEffect, useState } from "react";

interface HealthPayload {
  frontend?: string;
  database?: string;
  fastapi?: {
    status?: string;
    runtime?: string;
    rust_pyo3?: string;
  };
}

/**
 * Live System Telemetry Strip for /lab showing Next.js, FastAPI, PostgreSQL & Rust PyO3 status.
 */
export function SystemTelemetryBar() {
  const [health, setHealth] = useState<HealthPayload | null>(null);

  const refresh = async () => {
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (res.ok) setHealth(await res.json());
    } catch {
      // Offline
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const fastOnline = health?.fastapi?.status === "online";
  const dbOnline = health?.database === "connected";

  const pills = [
    { label: "NEXT.JS 16", value: "ONLINE", ok: true },
    { label: "FASTAPI AI", value: fastOnline ? (health?.fastapi?.runtime ?? "ONLINE") : "OFFLINE FALLBACK", ok: fastOnline },
    { label: "RUST PYO3", value: health?.fastapi?.rust_pyo3 === "active" ? "NATIVE" : "PYTHON READY", ok: health?.fastapi?.rust_pyo3 === "active" },
    { label: "POSTGRESQL", value: dbOnline ? "CONNECTED" : "CATALOG MODE", ok: dbOnline },
  ];

  return (
    <section className="relative z-10 mx-auto max-w-7xl px-4 pt-8 sm:px-8">
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 backdrop-blur-xl"
        style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-surface)" }}
      >
        <div className="flex flex-wrap items-center gap-3">
          {pills.map((pill) => (
            <div
              key={pill.label}
              className="flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.14em] uppercase"
              style={{ borderColor: "var(--k-border)", backgroundColor: "var(--k-bg-elevated)" }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: pill.ok ? "#10B981" : "var(--k-accent)" }}
              />
              <span className="opacity-65">{pill.label}:</span>
              <span className="font-bold">{pill.value}</span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => void refresh()}
          className="cursor-pointer rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.16em] uppercase transition hover:border-[var(--k-accent)] hover:text-[var(--k-accent)]"
          style={{ borderColor: "var(--k-border)" }}
        >
          ↻ Ping Stack
        </button>
      </div>
    </section>
  );
}
