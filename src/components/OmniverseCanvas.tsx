"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useKayenTheme } from "./ThemeContext";

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

// Volumetric reactive dimensional aurora shader driven by pointer & active KAYEN theme colors
const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.04 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 centered = uv - 0.5;
    vec2 mouseOffset = (uMouse - 0.5) * 0.25;

    float t = uTime * 0.14;
    float n1 = fbm(uv * 2.6 + vec2(t, -t * 0.7) + mouseOffset);
    float n2 = fbm(uv * 4.2 - vec2(t * 0.8, t * 0.4) + n1 * 0.9);

    float distToMouse = length(uv - uMouse);
    float portalRing = smoothstep(0.42, 0.0, distToMouse) * 0.35;

    vec3 col = mix(uColorA, uColorB, smoothstep(0.22, 0.85, n1));
    col = mix(col, uColorC, smoothstep(0.55, 0.96, n2) * 0.48 + portalRing);

    // Dark atmospheric vignette so photography stays sovereign
    float vig = smoothstep(0.95, 0.18, length(centered * vec2(1.15, 0.95)));
    col = mix(uColorA, col, 0.28 + 0.52 * vig);

    gl_FragColor = vec4(col, 0.92);
  }
`;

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
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
    });

    const quad = new THREE.Mesh(geometry, material);
    scene.add(quad);

    const targetMouse = new THREE.Vector2(0.5, 0.5);
    const onPointerMove = (e: PointerEvent) => {
      targetMouse.set(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight);
    };

    const onResize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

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
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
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
