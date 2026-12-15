import type { ThemeId } from "./themes";

/**
 * KAYEN Zero-Bloat Procedural Web Audio Engine
 * Generates subtle, theme-reactive ambient soundscapes and crisp UI micro-feedback
 * with zero external audio file payloads. Muted by default until user opt-in.
 */

interface SoundProfile {
  baseFreq: number;
  harmonicRatio: number;
  filterCutoff: number;
  noiseGain: number;
  lfoRate: number;
}

const THEME_SOUND_PROFILES: Record<ThemeId, SoundProfile> = {
  "obsidian-cinema": { baseFreq: 55, harmonicRatio: 1.5, filterCutoff: 340, noiseGain: 0.015, lfoRate: 0.09 },
  "abyssal-blue": { baseFreq: 49, harmonicRatio: 1.498, filterCutoff: 480, noiseGain: 0.045, lfoRate: 0.14 }, // Rain atmosphere
  "cyber-acid-neon": { baseFreq: 65.4, harmonicRatio: 2.0, filterCutoff: 620, noiseGain: 0.025, lfoRate: 0.35 },
  "jester-anarchy": { baseFreq: 61.7, harmonicRatio: 1.414, filterCutoff: 780, noiseGain: 0.032, lfoRate: 0.6 }, // Tritone tension
  "alabaster-minimal": { baseFreq: 110, harmonicRatio: 1.5, filterCutoff: 420, noiseGain: 0.008, lfoRate: 0.06 },
  "spice-dune": { baseFreq: 46.2, harmonicRatio: 1.333, filterCutoff: 300, noiseGain: 0.038, lfoRate: 0.08 },
  "aerochrome-surreal": { baseFreq: 82.4, harmonicRatio: 1.618, filterCutoff: 520, noiseGain: 0.018, lfoRate: 0.18 },
  "glacial-arctic": { baseFreq: 130.8, harmonicRatio: 1.5, filterCutoff: 660, noiseGain: 0.026, lfoRate: 0.11 },
  "y3k-chrome": { baseFreq: 73.4, harmonicRatio: 2.0, filterCutoff: 700, noiseGain: 0.02, lfoRate: 0.28 },
  "comic-halftone": { baseFreq: 98, harmonicRatio: 1.25, filterCutoff: 640, noiseGain: 0.016, lfoRate: 0.42 },
  "kashir-jewel": { baseFreq: 73.4, harmonicRatio: 1.5, filterCutoff: 380, noiseGain: 0.012, lfoRate: 0.07 },
  "thermal-infrared": { baseFreq: 58.3, harmonicRatio: 1.75, filterCutoff: 540, noiseGain: 0.024, lfoRate: 0.22 },
  "vhs-liminal": { baseFreq: 60, harmonicRatio: 1.2, filterCutoff: 440, noiseGain: 0.04, lfoRate: 0.16 },
  "exoverse-void": { baseFreq: 41.2, harmonicRatio: 1.5, filterCutoff: 240, noiseGain: 0.014, lfoRate: 0.04 },
};

class KayenAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscA: OscillatorNode | null = null;
  private oscB: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private noiseGain: GainNode | null = null;
  private lfo: OscillatorNode | null = null;
  private enabled = false;
  private currentTheme: ThemeId = "obsidian-cinema";

  private ensureGraph() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;
    masterGain.connect(ctx.destination);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 360;
    filter.Q.value = 1.6;
    filter.connect(masterGain);

    // Dual harmonic ambient oscillators
    const oscA = ctx.createOscillator();
    oscA.type = "sine";
    const oscAGain = ctx.createGain();
    oscAGain.gain.value = 0.16;
    oscA.connect(oscAGain);
    oscAGain.connect(filter);

    const oscB = ctx.createOscillator();
    oscB.type = "triangle";
    const oscBGain = ctx.createGain();
    oscBGain.gain.value = 0.08;
    oscB.connect(oscBGain);
    oscBGain.connect(filter);

    // Subtle filtered atmospheric noise (rain / desert wind / cosmic hiss)
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = output[i];
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.value = 650;
    noiseFilter.Q.value = 0.7;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.015;

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);

    // Slow breathing LFO modulating filter cutoff
    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 95;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    oscA.start();
    oscB.start();
    noiseSource.start();
    lfo.start();

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.oscA = oscA;
    this.oscB = oscB;
    this.filter = filter;
    this.noiseGain = noiseGain;
    this.lfo = lfo;

    this.applyProfile(this.currentTheme);
  }

  private applyProfile(themeId: ThemeId) {
    if (!this.ctx || !this.oscA || !this.oscB || !this.filter || !this.noiseGain || !this.lfo) return;
    const profile = THEME_SOUND_PROFILES[themeId] ?? THEME_SOUND_PROFILES["obsidian-cinema"];
    const now = this.ctx.currentTime;

    this.oscA.frequency.setTargetAtTime(profile.baseFreq, now, 0.45);
    this.oscB.frequency.setTargetAtTime(profile.baseFreq * profile.harmonicRatio, now, 0.45);
    this.filter.frequency.setTargetAtTime(profile.filterCutoff, now, 0.55);
    this.noiseGain.gain.setTargetAtTime(profile.noiseGain, now, 0.5);
    this.lfo.frequency.setTargetAtTime(profile.lfoRate, now, 0.4);
  }

  public setTheme(themeId: ThemeId) {
    this.currentTheme = themeId;
    if (this.enabled) {
      this.applyProfile(themeId);
    }
  }

  public toggle(): boolean {
    this.ensureGraph();
    if (!this.ctx || !this.masterGain) return false;

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    this.enabled = !this.enabled;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.enabled ? 0.36 : 0.0001, now, 0.25);

    if (this.enabled) {
      this.applyProfile(this.currentTheme);
      this.playPulse("chime");
    }

    return this.enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public playPulse(kind: "chime" | "fracture" = "chime") {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    if (kind === "fracture") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.22);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(528, now);
      osc.frequency.exponentialRampToValueAtTime(396, now + 0.16);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    }

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }
}

export const kayenAudio = new KayenAudioEngine();
