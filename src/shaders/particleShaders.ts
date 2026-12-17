export const PARTICLE_VERT_SHADER = `
  attribute vec3 aColor;
  attribute float aRandom;

  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uHover;
  uniform float uExplode;
  uniform float uPointSize;

  varying vec3 vColor;
  varying float vEnergy;

  void main() {
    vec3 pos = position;

    // Normalized 2D distance from pointer in world plane [-1..1]
    float d = distance(pos.xy, uMouse);
    float radius = 0.42;
    float push = smoothstep(radius, 0.0, d) * uHover;

    // Swirl + radial shockwave displacement around pointer
    vec2 dir = normalize(pos.xy - uMouse + vec2(0.0001));
    float angle = push * (2.6 + aRandom * 1.8);
    mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
    vec2 swirled = rot * dir;

    pos.xy += swirled * push * (0.32 + aRandom * 0.25);
    pos.z += push * (0.55 + aRandom * 0.65);

    // Full photo chaos shatter explosion state
    float expWave = uExplode * (0.65 + aRandom * 1.35);
    pos.x += sin(aRandom * 24.0 + uTime * 1.4) * expWave * 0.95;
    pos.y += cos(aRandom * 19.0 - uTime * 1.1) * expWave * 0.72;
    pos.z += sin(aRandom * 31.0 + uTime * 1.8) * expWave * 1.15;

    // Subtle organic breathing motion
    pos.z += sin(uTime * 1.8 + pos.x * 5.0 + aRandom * 6.28) * 0.015;

    vColor = aColor;
    vEnergy = clamp(push + uExplode * 0.85, 0.0, 1.0);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = uPointSize * (1.0 + vEnergy * 0.85) * (2.2 / max(-mvPos.z, 0.5));
  }
`;

export const PARTICLE_FRAG_SHADER = `
  precision mediump float;
  varying vec3 vColor;
  varying float vEnergy;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float alpha = smoothstep(0.5, 0.12, dist);
    // Subtle luminous boost when particles are excited by shockwave
    vec3 glowColor = mix(vColor, vColor * 1.45 + vec3(0.12, 0.18, 0.25), vEnergy * 0.65);
    gl_FragColor = vec4(glowColor, alpha * 0.96);
  }
`;
