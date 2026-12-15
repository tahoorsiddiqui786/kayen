export const AURORA_VERT_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

export const AURORA_FRAG_SHADER = `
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
    float portalRing = smoothstep(0.42, 0.0, length(uv - uMouse)) * 0.35;

    vec3 col = mix(uColorA, uColorB, smoothstep(0.22, 0.85, n1));
    col = mix(col, uColorC, smoothstep(0.55, 0.96, n2) * 0.48 + portalRing);

    float vig = smoothstep(0.95, 0.18, length(centered * vec2(1.15, 0.95)));
    col = mix(uColorA, col, 0.28 + 0.52 * vig);

    gl_FragColor = vec4(col, 0.92);
  }
`;
