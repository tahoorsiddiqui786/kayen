export type ThemeId =
  | "obsidian-cinema"
  | "abyssal-blue"
  | "cyber-acid-neon"
  | "jester-anarchy"
  | "alabaster-minimal"
  | "spice-dune"
  | "aerochrome-surreal"
  | "glacial-arctic"
  | "y3k-chrome"
  | "comic-halftone"
  | "kashir-jewel"
  | "thermal-infrared"
  | "vhs-liminal"
  | "exoverse-void";

export type TypographyMode =
  | "photo-mask"
  | "anarchy-chaos"
  | "brutalist-noir"
  | "rgb-glitch"
  | "luxury-serif"
  | "comic-pop"
  | "telemetry-hud"
  | "orbital-exoverse";

export interface KayenTheme {
  id: ThemeId;
  label: string;
  shortLabel: string;
  polarity: "dark" | "light";
  description: string;
  typographyDefault: TypographyMode;
  tokens: {
    bg: string;
    bgElevated: string;
    surface: string;
    text: string;
    textMuted: string;
    accent: string;
    accentAlt: string;
    border: string;
    glow: string;
  };
  canvasColors: [string, string, string]; // Passed live to Three.js WebGL shader backdrop
}

export const KAYEN_THEMES: Record<ThemeId, KayenTheme> = {
  "obsidian-cinema": {
    id: "obsidian-cinema",
    label: "Obsidian Cinema",
    shortLabel: "OBSIDIAN",
    polarity: "dark",
    description: "Pitch obsidian void, silver film contrast & molten prism highlights.",
    typographyDefault: "photo-mask",
    tokens: {
      bg: "#050507",
      bgElevated: "#0B0B10",
      surface: "rgba(18, 18, 24, 0.72)",
      text: "#F5F3EE",
      textMuted: "#9A98A3",
      accent: "#E5B567",
      accentAlt: "#38D9F5",
      border: "rgba(255, 255, 255, 0.11)",
      glow: "rgba(229, 181, 103, 0.25)",
    },
    canvasColors: ["#050507", "#1D283A", "#E5B567"],
  },
  "abyssal-blue": {
    id: "abyssal-blue",
    label: "Abyssal Noir Blue",
    shortLabel: "NOIR BLUE",
    polarity: "dark",
    description: "Rain-lashed midnight cobalt, tungsten steel & cold searchlight beams.",
    typographyDefault: "brutalist-noir",
    tokens: {
      bg: "#020814",
      bgElevated: "#071429",
      surface: "rgba(7, 22, 46, 0.74)",
      text: "#EBF4FF",
      textMuted: "#7E9CC2",
      accent: "#00D4FF",
      accentAlt: "#4F7BFF",
      border: "rgba(0, 212, 255, 0.18)",
      glow: "rgba(0, 212, 255, 0.28)",
    },
    canvasColors: ["#020814", "#0C2D6B", "#00D4FF"],
  },
  "cyber-acid-neon": {
    id: "cyber-acid-neon",
    label: "Cyber Acid-Neon",
    shortLabel: "NEON CYBER",
    polarity: "dark",
    description: "Wet Tokyo halation — electric magenta, cyan pulse & acid lime spikes.",
    typographyDefault: "rgb-glitch",
    tokens: {
      bg: "#07030F",
      bgElevated: "#120724",
      surface: "rgba(22, 9, 42, 0.74)",
      text: "#FDF4FF",
      textMuted: "#B794D4",
      accent: "#FF007F",
      accentAlt: "#00F5FF",
      border: "rgba(255, 0, 127, 0.28)",
      glow: "rgba(255, 0, 127, 0.34)",
    },
    canvasColors: ["#07030F", "#FF007F", "#00F5FF"],
  },
  "jester-anarchy": {
    id: "jester-anarchy",
    label: "Jester Acid Chaos",
    shortLabel: "ANARCHY",
    polarity: "dark",
    description: "Fractured reality — toxic emerald, royal violet smoke & crimson anarchy.",
    typographyDefault: "anarchy-chaos",
    tokens: {
      bg: "#08040C",
      bgElevated: "#170A21",
      surface: "rgba(26, 10, 34, 0.78)",
      text: "#F9FAFB",
      textMuted: "#C0A4D4",
      accent: "#00FF66",
      accentAlt: "#E11D48",
      border: "rgba(0, 255, 102, 0.30)",
      glow: "rgba(0, 255, 102, 0.30)",
    },
    canvasColors: ["#09030F", "#00FF66", "#E11D48"],
  },
  "alabaster-minimal": {
    id: "alabaster-minimal",
    label: "Blinding Alabaster",
    shortLabel: "ALABASTER",
    polarity: "light",
    description: "High-key museum gallery ivory, razor ink & sculptural studio shadows.",
    typographyDefault: "luxury-serif",
    tokens: {
      bg: "#F6F3EC",
      bgElevated: "#FFFFFF",
      surface: "rgba(255, 255, 255, 0.80)",
      text: "#0E0E10",
      textMuted: "#5F5D57",
      accent: "#111111",
      accentAlt: "#B45309",
      border: "rgba(14, 14, 16, 0.14)",
      glow: "rgba(180, 83, 9, 0.16)",
    },
    canvasColors: ["#F6F3EC", "#D8CFC0", "#B45309"],
  },
  "spice-dune": {
    id: "spice-dune",
    label: "Spice & Dune Amber",
    shortLabel: "SPICE DUNE",
    polarity: "dark",
    description: "Colossal scorched ochre deserts, monolithic shadows & gilded solar haze.",
    typographyDefault: "brutalist-noir",
    tokens: {
      bg: "#120904",
      bgElevated: "#211108",
      surface: "rgba(38, 20, 9, 0.76)",
      text: "#FFF3E0",
      textMuted: "#C99F78",
      accent: "#F59E0B",
      accentAlt: "#EA580C",
      border: "rgba(245, 158, 11, 0.24)",
      glow: "rgba(245, 158, 11, 0.30)",
    },
    canvasColors: ["#120904", "#9A3412", "#F59E0B"],
  },
  "aerochrome-surreal": {
    id: "aerochrome-surreal",
    label: "Aerochrome Infrared",
    shortLabel: "INFRARED",
    polarity: "dark",
    description: "Kodak Aerochrome surrealism — crimson-pink foliage & hyper-cobalt skies.",
    typographyDefault: "photo-mask",
    tokens: {
      bg: "#070B1E",
      bgElevated: "#0E173A",
      surface: "rgba(15, 25, 62, 0.74)",
      text: "#FFF1F5",
      textMuted: "#9BAEDB",
      accent: "#FF2E63",
      accentAlt: "#3B82F6",
      border: "rgba(255, 46, 99, 0.28)",
      glow: "rgba(255, 46, 99, 0.30)",
    },
    canvasColors: ["#070B1E", "#1D4ED8", "#FF2E63"],
  },
  "glacial-arctic": {
    id: "glacial-arctic",
    label: "Glacial Arctic",
    shortLabel: "GLACIAL",
    polarity: "light",
    description: "Frost-crisp ice white, glacial sky refraction & deep volcanic basalt.",
    typographyDefault: "telemetry-hud",
    tokens: {
      bg: "#ECF6FF",
      bgElevated: "#FFFFFF",
      surface: "rgba(255, 255, 255, 0.78)",
      text: "#09182B",
      textMuted: "#476582",
      accent: "#0284C7",
      accentAlt: "#0F172A",
      border: "rgba(2, 132, 199, 0.20)",
      glow: "rgba(56, 189, 248, 0.24)",
    },
    canvasColors: ["#ECF6FF", "#7DD3FC", "#0284C7"],
  },
  "y3k-chrome": {
    id: "y3k-chrome",
    label: "Y3K Liquid Chrome",
    shortLabel: "Y3K CHROME",
    polarity: "dark",
    description: "Iridescent mercury silk, acid-lime edges & ultraviolet holographic foil.",
    typographyDefault: "rgb-glitch",
    tokens: {
      bg: "#09090D",
      bgElevated: "#14141F",
      surface: "rgba(26, 26, 40, 0.72)",
      text: "#F4F4F8",
      textMuted: "#A5A5BE",
      accent: "#CCFF00",
      accentAlt: "#A855F7",
      border: "rgba(204, 255, 0, 0.24)",
      glow: "rgba(168, 85, 247, 0.32)",
    },
    canvasColors: ["#09090D", "#A855F7", "#CCFF00"],
  },
  "comic-halftone": {
    id: "comic-halftone",
    label: "Multiverse Halftone",
    shortLabel: "COMIC POP",
    polarity: "dark",
    description: "Spider-Verse kinetic ink — comic yellow, halftone dots & chromatic shatter.",
    typographyDefault: "comic-pop",
    tokens: {
      bg: "#0A0712",
      bgElevated: "#181029",
      surface: "rgba(24, 16, 41, 0.82)",
      text: "#FFFDF5",
      textMuted: "#C4B5FD",
      accent: "#FFE600",
      accentAlt: "#FF1F71",
      border: "rgba(255, 230, 0, 0.34)",
      glow: "rgba(255, 31, 113, 0.34)",
    },
    canvasColors: ["#0A0712", "#FF1F71", "#FFE600"],
  },
  "kashir-jewel": {
    id: "kashir-jewel",
    label: "Kashir Baroque Jewel",
    shortLabel: "KASHIR GOLD",
    polarity: "dark",
    description: "Saffron silk, royal emerald loom shadows & candlelit Kashmiri crimson.",
    typographyDefault: "luxury-serif",
    tokens: {
      bg: "#0A0706",
      bgElevated: "#19100D",
      surface: "rgba(28, 17, 14, 0.78)",
      text: "#FBF3E4",
      textMuted: "#C8A98E",
      accent: "#E09F3E",
      accentAlt: "#10B981",
      border: "rgba(224, 159, 62, 0.25)",
      glow: "rgba(224, 159, 62, 0.28)",
    },
    canvasColors: ["#0A0706", "#7F1D1D", "#E09F3E"],
  },
  "thermal-infrared": {
    id: "thermal-infrared",
    label: "Hyperspectral Thermal",
    shortLabel: "THERMAL",
    polarity: "dark",
    description: "Scientific heat-vision gradient — indigo core to molten crimson & solar yellow.",
    typographyDefault: "telemetry-hud",
    tokens: {
      bg: "#07041A",
      bgElevated: "#120A33",
      surface: "rgba(20, 10, 52, 0.76)",
      text: "#FEF9C3",
      textMuted: "#A78BFA",
      accent: "#FACC15",
      accentAlt: "#EF4444",
      border: "rgba(250, 204, 21, 0.26)",
      glow: "rgba(239, 68, 68, 0.32)",
    },
    canvasColors: ["#07041A", "#DC2626", "#FACC15"],
  },
  "vhs-liminal": {
    id: "vhs-liminal",
    label: "VHS Liminal Analog",
    shortLabel: "VHS LIMINAL",
    polarity: "dark",
    description: "Uncanny sodium-vapor corridors, magnetic tape bleed & mossy CRT glow.",
    typographyDefault: "telemetry-hud",
    tokens: {
      bg: "#0A0C0B",
      bgElevated: "#141916",
      surface: "rgba(20, 26, 22, 0.78)",
      text: "#E7EDE8",
      textMuted: "#8B9C90",
      accent: "#F59E0B",
      accentAlt: "#2DD4BF",
      border: "rgba(45, 212, 191, 0.22)",
      glow: "rgba(245, 158, 11, 0.24)",
    },
    canvasColors: ["#0A0C0B", "#134E4A", "#F59E0B"],
  },
  "exoverse-void": {
    id: "exoverse-void",
    label: "Pure Exoverse Void",
    shortLabel: "EXOVERSE 4D",
    polarity: "dark",
    description: "Beyond spacetime — absolute pitch void, blinding white math & golden singularities.",
    typographyDefault: "orbital-exoverse",
    tokens: {
      bg: "#000000",
      bgElevated: "#09090B",
      surface: "rgba(12, 12, 16, 0.76)",
      text: "#FFFFFF",
      textMuted: "#8F8F9C",
      accent: "#FFFFFF",
      accentAlt: "#FDE68A",
      border: "rgba(255, 255, 255, 0.16)",
      glow: "rgba(255, 255, 255, 0.24)",
    },
    canvasColors: ["#000000", "#27272A", "#FDE68A"],
  },
};

export const THEME_LIST: KayenTheme[] = Object.values(KAYEN_THEMES);

export interface TypographyPreset {
  id: TypographyMode;
  label: string;
  vibe: string;
  className: string;
}

export const TYPOGRAPHY_PRESETS: Record<TypographyMode, TypographyPreset> = {
  "photo-mask": {
    id: "photo-mask",
    label: "Photo-Inside-Text",
    vibe: "High-res imagery flowing inside monumental letters",
    className: "typo-photo-mask",
  },
  "brutalist-noir": {
    id: "brutalist-noir",
    label: "Brutalist Noir",
    vibe: "Towering condensed gothic poster headlines",
    className: "typo-brutalist-noir",
  },
  "anarchy-chaos": {
    id: "anarchy-chaos",
    label: "Anarchy Chaos",
    vibe: "Fractured angles, neon slashes & rebellious distortion",
    className: "typo-anarchy-chaos",
  },
  "rgb-glitch": {
    id: "rgb-glitch",
    label: "RGB Chromatic Tear",
    vibe: "Cyan/Magenta channel split & cyber distortion",
    className: "typo-rgb-glitch",
  },
  "luxury-serif": {
    id: "luxury-serif",
    label: "Luxury Razor Serif",
    vibe: "Editorial Vogue / Kashir ultra-fine contrast",
    className: "typo-luxury-serif",
  },
  "comic-pop": {
    id: "comic-pop",
    label: "Comic Halftone Pop",
    vibe: "Kinetic graphic-novel ink stroke & skewed energy",
    className: "typo-comic-pop",
  },
  "telemetry-hud": {
    id: "telemetry-hud",
    label: "Telemetry HUD",
    vibe: "Precision monospace coordinates & EXIF data",
    className: "typo-telemetry-hud",
  },
  "orbital-exoverse": {
    id: "orbital-exoverse",
    label: "Orbital Non-Euclidean",
    vibe: "Weightless hyper-spaced 4D mathematical grace",
    className: "typo-orbital-exoverse",
  },
};

export const TYPOGRAPHY_LIST: TypographyPreset[] = Object.values(TYPOGRAPHY_PRESETS);
