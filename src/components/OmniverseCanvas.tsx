"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { AURORA_FRAG_SHADER, AURORA_VERT_SHADER } from "@/shaders/auroraShaders";
import { useKayenTheme } from "./ThemeContext";

export function OmniverseCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { theme } = useKayenTheme();
  const targetColorsRef = useRef<[THREE.Color, THREE.Color, THREE.Color]>([
    new THREE.Color(theme.canvasColors[0]),
    new THREE.Color(theme.canvasColors[1]),
    new THREE.Color(theme.canvasColors[2]),
  ]);

  useEffect(() => {
    targetColorsRef.current = [
      new THREE.Color(theme.canvasColors[0]),
      new THREE.Color(theme.canvasColors[1]),
      new THREE.Color(theme.canvasColors[2]),
    ];
  }, [theme.canvasColors]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "high-performance" });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    const uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uColorA: { value: targetColorsRef.current[0].clone() },
      uColorB: { value: targetColorsRef.current[1].clone() },
      uColorC: { value: targetColorsRef.current[2].clone() },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: AURORA_VERT_SHADER,
      fragmentShader: AURORA_FRAG_SHADER,
      uniforms,
      transparent: true,
    });
    scene.add(new THREE.Mesh(geometry, material));

    const targetMouse = new THREE.Vector2(0.5, 0.5);
    const onPointerMove = (e: PointerEvent) => {
      targetMouse.set(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight);
    };
    const onResize = () => renderer.setSize(window.innerWidth, window.innerHeight);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      uniforms.uTime.value = clock.getElapsedTime();
      uniforms.uMouse.value.lerp(targetMouse, 0.05);
      uniforms.uColorA.value.lerp(targetColorsRef.current[0], 0.06);
      uniforms.uColorB.value.lerp(targetColorsRef.current[1], 0.06);
      uniforms.uColorC.value.lerp(targetColorsRef.current[2], 0.06);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-65"
    />
  );
}
