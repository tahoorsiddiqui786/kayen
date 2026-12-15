"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  PLATE_FRAG_SHADER,
  PLATE_VERT_SHADER,
  SHADER_MODE_INDEX,
  SHADER_PRESETS,
  type ShaderMode,
  type ShaderPresetInfo,
} from "@/shaders/plateShaders";

export { SHADER_PRESETS, type ShaderMode, type ShaderPresetInfo };

interface ShaderPlateProps {
  src: string;
  alt: string;
  mode: ShaderMode;
  className?: string;
}

export function ShaderPlate({ src, alt, mode, className = "" }: ShaderPlateProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<number>(SHADER_MODE_INDEX[mode]);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    modeRef.current = SHADER_MODE_INDEX[mode];
  }, [mode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
    } catch {
      setFallback(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 400;
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTexture: { value: null as THREE.Texture | null },
      uTime: { value: 0 },
      uHover: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uResolution: { value: new THREE.Vector2(width, height) },
      uTexSize: { value: new THREE.Vector2(16, 9) },
      uMode: { value: modeRef.current },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: PLATE_VERT_SHADER,
      fragmentShader: PLATE_FRAG_SHADER,
      uniforms,
    });
    scene.add(new THREE.Mesh(geometry, material));

    let disposed = false;
    let activeTexture: THREE.Texture | null = null;
    new THREE.TextureLoader().load(
      src,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
        activeTexture = tex;
        uniforms.uTexture.value = tex;
        const img = tex.image as HTMLImageElement | undefined;
        if (img?.naturalWidth && img?.naturalHeight) {
          uniforms.uTexSize.value.set(img.naturalWidth, img.naturalHeight);
        }
      },
      undefined,
      () => {
        if (!disposed) setFallback(true);
      }
    );

    let targetHover = 0;
    const targetMouse = new THREE.Vector2(0.5, 0.5);
    const onEnter = () => { targetHover = 1; };
    const onLeave = () => { targetHover = 0; };
    const onMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      targetMouse.set(
        (e.clientX - rect.left) / Math.max(rect.width, 1),
        1 - (e.clientY - rect.top) / Math.max(rect.height, 1)
      );
      targetHover = 1;
    };

    container.addEventListener("pointerenter", onEnter);
    container.addEventListener("pointerleave", onLeave);
    container.addEventListener("pointermove", onMove, { passive: true });

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
    });
    ro.observe(container);

    const clock = new THREE.Clock();
    let rafId = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      uniforms.uTime.value = clock.getElapsedTime();
      uniforms.uMode.value = modeRef.current;
      uniforms.uHover.value += (targetHover - uniforms.uHover.value) * 0.08;
      uniforms.uMouse.value.lerp(targetMouse, 0.12);
      if (uniforms.uTexture.value) renderer.render(scene, camera);
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      container.removeEventListener("pointerenter", onEnter);
      container.removeEventListener("pointerleave", onLeave);
      container.removeEventListener("pointermove", onMove);
      activeTexture?.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, [src]);

  if (fallback) {
    return (
      <div className={`relative overflow-hidden bg-black ${className}`}>
        <img src={src} alt={alt} className="h-full w-full object-cover" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={alt}
      className={`relative overflow-hidden bg-black ${className}`}
    />
  );
}
