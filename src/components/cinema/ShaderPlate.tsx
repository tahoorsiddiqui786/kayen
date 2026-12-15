"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type ShaderMode =
  | "natural"
  | "teal-orange"
  | "cinestill-800t"
  | "aerochrome"
  | "chaos-fracture"
  | "comic-halftone";

export interface ShaderPresetInfo {
  id: ShaderMode;
  label: string;
  shortLabel: string;
  vibe: string;
}

export const SHADER_PRESETS: ShaderPresetInfo[] = [
  { id: "natural", label: "Natural + Liquid Ripple", shortLabel: "NATURAL", vibe: "Optical glass hover ripple" },
  { id: "teal-orange", label: "Anamorphic Teal & Orange", shortLabel: "TEAL-ORANGE", vibe: "Blockbuster 2.39:1 cinema grade" },
  { id: "cinestill-800t", label: "CineStill 800T Neon-Noir", shortLabel: "CINESTILL", vibe: "Red highlight halation + 35mm grain" },
  { id: "aerochrome", label: "Kodak Aerochrome IR", shortLabel: "AEROCHROME", vibe: "Surreal crimson-pink & cobalt infrared" },
  { id: "chaos-fracture", label: "Chaos Glass Fracture", shortLabel: "CHAOS SHATTER", vibe: "Voronoi cracked mirror + toxic RGB tear" },
  { id: "comic-halftone", label: "Multiverse Halftone Pop", shortLabel: "COMIC POP", vibe: "Ben-Day ink dots & graphic contrast" },
];

const MODE_INDEX: Record<ShaderMode, number> = {
  natural: 0,
  "teal-orange": 1,
  "cinestill-800t": 2,
  aerochrome: 3,
  "chaos-fracture": 4,
  "comic-halftone": 5,
};

const VERT_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAG_SHADER = `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uHover;
  uniform vec2 uMouse;
  uniform vec2 uResolution;
  uniform vec2 uTexSize;
  uniform int uMode;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  vec2 hash2(vec2 p) {
    return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453);
  }

  // Aspect-ratio "object-fit: cover" UV mapping
  vec2 coverUv(vec2 uv, vec2 res, vec2 tex) {
    float rs = res.x / max(res.y, 1.0);
    float ts = tex.x / max(tex.y, 1.0);
    vec2 s = rs > ts ? vec2(1.0, ts / rs) : vec2(rs / ts, 1.0);
    return (uv - 0.5) * s + 0.5;
  }

  void main() {
    vec2 baseUv = coverUv(vUv, uResolution, uTexSize);
    vec2 uv = baseUv;

    // Interactive optical liquid ripple around pointer
    float dist = distance(vUv, uMouse);
    float ripple = sin(dist * 28.0 - uTime * 4.5) * exp(-dist * 5.2) * 0.014 * uHover;
    vec2 dir = normalize(vUv - uMouse + 0.0001);
    uv += dir * ripple;

    // Mode 4: Chaos Voronoi Glass Fracture distortion
    float crackLine = 0.0;
    vec2 cellOffset = vec2(0.0);
    if (uMode == 4) {
      vec2 grid = vUv * 7.5;
      vec2 iSt = floor(grid);
      vec2 fSt = fract(grid);
      float minDist = 8.0;
      float secondDist = 8.0;
      vec2 bestId = vec2(0.0);

      for (int y = -1; y <= 1; y++) {
        for (int x = -1; x <= 1; x++) {
          vec2 neighbor = vec2(float(x), float(y));
          vec2 pt = hash2(iSt + neighbor);
          pt = 0.5 + 0.42 * sin(uTime * 0.35 + 6.2831 * pt);
          float d = length(neighbor + pt - fSt);
          if (d < minDist) {
            secondDist = minDist;
            minDist = d;
            bestId = iSt + neighbor;
          } else if (d < secondDist) {
            secondDist = d;
          }
        }
      }

      float edge = secondDist - minDist;
      crackLine = smoothstep(0.065, 0.008, edge);
      vec2 randShift = (hash2(bestId) - 0.5) * (0.022 + 0.026 * uHover);
      cellOffset = randShift;
      uv += cellOffset;
    }

    // Subtle RGB Chromatic Aberration (amplified in Chaos & Hover)
    float chroma = (0.002 + 0.005 * uHover) * (uMode == 4 ? 2.4 : 1.0);
    float r = texture2D(uTexture, clamp(uv + vec2(chroma, 0.0), 0.001, 0.999)).r;
    float g = texture2D(uTexture, clamp(uv, 0.001, 0.999)).g;
    float b = texture2D(uTexture, clamp(uv - vec2(chroma, 0.0), 0.001, 0.999)).b;
    vec3 col = vec3(r, g, b);

    float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));

    // Mode 1: Anamorphic Teal & Orange Blockbuster LUT
    if (uMode == 1) {
      vec3 tealShadow = vec3(0.02, 0.24, 0.32);
      vec3 amberHigh = vec3(1.0, 0.56, 0.16);
      col = mix(mix(col, tealShadow * (0.5 + lum * 1.4), 0.52), mix(col, amberHigh * (0.4 + lum * 1.15), 0.46), smoothstep(0.25, 0.82, lum));
      col = pow(max(col, 0.0), vec3(0.95)) * 1.08;
      // Subtle horizontal cyan anamorphic streak across pointer height
      float flare = exp(-abs(vUv.y - uMouse.y) * 32.0) * (0.06 + 0.12 * uHover);
      col += vec3(0.08, 0.65, 0.85) * flare;
    }

    // Mode 2: CineStill 800T Neon-Noir Halation
    if (uMode == 2) {
      vec3 blurredHigh = texture2D(uTexture, clamp(uv + vec2(0.007, 0.004), 0.001, 0.999)).rgb
                       + texture2D(uTexture, clamp(uv - vec2(0.007, 0.004), 0.001, 0.999)).rgb;
      float highMask = smoothstep(0.58, 0.95, dot(blurredHigh * 0.5, vec3(0.333)));
      // Classic tungsten red-orange halation glow around highlights
      col += vec3(0.95, 0.16, 0.28) * highMask * 0.48;
      // Cool cyan-indigo shadow tint
      col = mix(col * vec3(0.75, 0.92, 1.18), col * vec3(1.12, 0.95, 1.06), smoothstep(0.2, 0.75, lum));
      float grain = (hash(vUv * uResolution + uTime * 37.0) - 0.5) * 0.08;
      col += grain;
    }

    // Mode 3: Kodak Aerochrome Infrared Surrealism
    if (uMode == 3) {
      vec3 ir = vec3(
        clamp(col.g * 1.38 + col.r * 0.45, 0.0, 1.0),
        clamp(col.r * 0.26 + col.b * 0.34, 0.0, 1.0),
        clamp(col.b * 1.28 + col.r * 0.32, 0.0, 1.0)
      );
      // Push warm/mid tones toward electric infrared crimson-rose and shadows toward cobalt
      vec3 cobalt = vec3(0.05, 0.18, 0.68);
      vec3 rose = vec3(0.96, 0.14, 0.42);
      col = mix(ir, mix(cobalt, rose, smoothstep(0.22, 0.78, lum)), 0.42);
    }

    // Mode 4: Gotham -> Jester Acid Chaos Glass Fracture
    if (uMode == 4) {
      vec3 acidGreen = vec3(0.0, 1.0, 0.42);
      vec3 chaosViolet = vec3(0.48, 0.14, 0.82);
      vec3 crimson = vec3(0.92, 0.08, 0.32);
      vec3 graded = mix(chaosViolet * (0.3 + lum), mix(acidGreen, crimson, smoothstep(0.45, 0.9, vUv.x)), 0.42);
      col = mix(col * 0.85, graded, 0.52);
      // Glowing emerald/white crack lines along glass shards
      col += mix(acidGreen, vec3(1.0), 0.35) * crackLine * (0.65 + 0.35 * sin(uTime * 6.0));
    }

    // Mode 5: Multiverse Spider-Verse Comic Halftone Pop
    if (uMode == 5) {
      // Posterize colors slightly into crisp graphic-novel bands
      vec3 poster = floor(col * 5.5 + 0.5) / 5.5;
      // Rotated Ben-Day dot screen
      float angle = 0.52;
      mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
      vec2 dotUv = fract((rot * (vUv * uResolution)) / 6.5) - 0.5;
      float dotDist = length(dotUv);
      float dotMask = smoothstep(0.44 - lum * 0.34, 0.38 - lum * 0.34, dotDist);

      // Edge ink outline (fast finite-difference sobel)
      vec2 px = 1.6 / uResolution;
      float lR = dot(texture2D(uTexture, clamp(uv + vec2(px.x, 0.0), 0.001, 0.999)).rgb, vec3(0.333));
      float lU = dot(texture2D(uTexture, clamp(uv + vec2(0.0, px.y), 0.001, 0.999)).rgb, vec3(0.333));
      float edgeInk = smoothstep(0.09, 0.22, abs(lum - lR) + abs(lum - lU));

      vec3 popBoost = mix(poster * 1.25, vec3(1.0, 0.9, 0.08), smoothstep(0.75, 0.96, lum) * 0.35);
      col = mix(popBoost, popBoost * 0.42, dotMask * 0.48);
      col = mix(col, vec3(0.03, 0.02, 0.05), edgeInk * 0.88);
    }

    // Optical cinematic vignette
    float vig = smoothstep(1.02, 0.28, length((vUv - 0.5) * vec2(1.1, 1.0)));
    col *= 0.72 + 0.28 * vig;

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface ShaderPlateProps {
  src: string;
  alt: string;
  mode: ShaderMode;
  className?: string;
}

export function ShaderPlate({ src, alt, mode, className = "" }: ShaderPlateProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<number>(MODE_INDEX[mode]);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    modeRef.current = MODE_INDEX[mode];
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
      vertexShader: VERT_SHADER,
      fragmentShader: FRAG_SHADER,
      uniforms,
    });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let disposed = false;
    let activeTexture: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();
    loader.load(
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

    const onEnter = () => {
      targetHover = 1;
    };
    const onLeave = () => {
      targetHover = 0;
    };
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
      if (uniforms.uTexture.value) {
        renderer.render(scene, camera);
      }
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
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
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
