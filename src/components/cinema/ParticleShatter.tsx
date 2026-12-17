"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { PARTICLE_FRAG_SHADER, PARTICLE_VERT_SHADER } from "@/shaders/particleShaders";
import { kayenAudio } from "@/lib/audioEngine";

export interface ParticleSpecimen {
  key: string;
  label: string;
  src: string;
}

interface ParticleShatterProps {
  specimens: ParticleSpecimen[];
}

/**
 * Interactive WebGL ~38,000-Particle Photo Disintegration Lab Experiment.
 * Samples every pixel of a Nano Banana 3 plate into GPU vertex attributes with strict cleanup.
 */
export function ParticleShatter({ specimens }: ParticleShatterProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [exploded, setExploded] = useState(false);
  const [particleCount, setParticleCount] = useState(0);
  const explodeRef = useRef(0);

  const activeSpecimen = specimens[selectedIdx] ?? specimens[0];

  useEffect(() => {
    explodeRef.current = exploded ? 1 : 0;
  }, [exploded]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !activeSpecimen) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 460;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / Math.max(1, height), 0.1, 20);
    camera.position.z = 2.55;

    const uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uHover: { value: 0 },
      uExplode: { value: explodeRef.current },
      uPointSize: { value: Math.min(window.devicePixelRatio, 2) * 2.4 },
    };

    let disposed = false;
    let points: THREE.Points | null = null;
    let geometry: THREE.BufferGeometry | null = null;
    let material: THREE.ShaderMaterial | null = null;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (disposed) return;

      const cols = 220;
      const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      const rows = Math.max(90, Math.min(180, Math.round(cols / aspect)));

      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const ctx = off.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, cols, rows);
      const data = ctx.getImageData(0, 0, cols, rows).data;

      const positions: number[] = [];
      const colors: number[] = [];
      const randoms: number[] = [];
      const planeW = aspect >= 1 ? 2.45 : 1.75 * aspect;
      const planeH = planeW / aspect;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          const r = data[i] / 255;
          const g = data[i + 1] / 255;
          const b = data[i + 2] / 255;
          // Skip near-pure-black background void for ultra-crisp sculptural silhouettes
          if (r + g + b < 0.065) continue;

          const px = (x / cols - 0.5) * planeW;
          const py = (0.5 - y / rows) * planeH;
          positions.push(px, py, 0);
          colors.push(r, g, b);
          randoms.push(Math.random());
        }
      }

      geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute("aColor", new THREE.Float32BufferAttribute(colors, 3));
      geometry.setAttribute("aRandom", new THREE.Float32BufferAttribute(randoms, 1));

      material = new THREE.ShaderMaterial({
        vertexShader: PARTICLE_VERT_SHADER,
        fragmentShader: PARTICLE_FRAG_SHADER,
        uniforms,
        transparent: true,
        depthWrite: false,
      });

      points = new THREE.Points(geometry, material);
      scene.add(points);
      setParticleCount(randoms.length);
    };
    img.src = activeSpecimen.src;

    let targetHover = 0;
    const targetMouse = new THREE.Vector2(0, 0);

    const onMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
      targetMouse.set(nx * 1.45, ny * 0.95);
      targetHover = 1;
    };
    const onLeave = () => { targetHover = 0; };

    container.addEventListener("pointermove", onMove, { passive: true });
    container.addEventListener("pointerleave", onLeave);

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    const clock = new THREE.Clock();
    let rafId = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      uniforms.uTime.value = clock.getElapsedTime();
      uniforms.uHover.value += (targetHover - uniforms.uHover.value) * 0.08;
      uniforms.uExplode.value += (explodeRef.current - uniforms.uExplode.value) * 0.06;
      uniforms.uMouse.value.lerp(targetMouse, 0.14);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerleave", onLeave);
      geometry?.dispose();
      material?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, [activeSpecimen]);

  if (!activeSpecimen) return null;

  return (
    <section className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-8">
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
              LAB EXPERIMENT 01 // GPU PARTICLE PHOTO DISINTEGRATION
            </span>
            <h2 className="mt-0.5 font-[var(--font-display)] text-xl font-bold sm:text-2xl">
              {particleCount > 0 ? `${particleCount.toLocaleString()} Active 3D Photons` : "Initializing Photon Cloud..."}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {specimens.map((spec, idx) => (
              <button
                key={spec.key}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className="cursor-pointer rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase transition"
                style={{
                  borderColor: selectedIdx === idx ? "var(--k-accent)" : "var(--k-border)",
                  color: selectedIdx === idx ? "var(--k-accent)" : "var(--k-text-muted)",
                }}
              >
                {spec.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setExploded((v) => !v);
                kayenAudio.playPulse(exploded ? "chime" : "fracture");
              }}
              className="cursor-pointer rounded-full border px-4 py-1 font-mono text-[10px] font-bold tracking-[0.14em] uppercase transition hover:scale-105"
              style={{
                borderColor: "var(--k-accent)",
                backgroundColor: exploded ? "var(--k-accent)" : "transparent",
                color: exploded ? "#050507" : "var(--k-accent)",
              }}
            >
              {exploded ? "Reassemble" : "Shatter Reality"}
            </button>
          </div>
        </div>

        <div
          ref={containerRef}
          className="relative aspect-[16/9] max-h-[520px] w-full cursor-crosshair bg-black"
        />

        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t px-6 py-3 font-mono text-[10px] uppercase"
          style={{ borderColor: "var(--k-border)", color: "var(--k-text-muted)" }}
        >
          <span>Move pointer across the frame to blast a 3D vortex shockwave</span>
          <span>Strict WebGL Buffer Cleanup Active</span>
        </div>
      </div>
    </section>
  );
}
