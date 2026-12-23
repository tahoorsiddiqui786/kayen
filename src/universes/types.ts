import type { ThemeId, TypographyMode } from "@/lib/themes";
import type { ShaderMode } from "@/components/cinema/ShaderPlate";

export type DimensionId =
  | "earth-craft"
  | "speed-couture"
  | "cinema-multiverse"
  | "cosmos-exoverse"
  | "hypothetical-dream";

export type MechanicKind = "split-curtain" | "optical-loupe" | "glsl-stage";

export interface MacroDimension {
  id: DimensionId;
  roman: string;
  name: string;
  subtitle: string;
  medallionKey: string;
  accentTheme: ThemeId;
  accentHex: string;
  description: string;
}

export interface UniverseChapterPreview {
  title: string;
  aesthetic: string;
  story: string;
  cameraSpec: string;
  shaderPreset: ShaderMode;
  paletteHint: string[];
}

export interface UniverseDefinition {
  slug: string;
  code: string;
  name: string;
  tagline: string;
  manifesto: string;
  dimensionId: DimensionId;
  defaultTheme: ThemeId;
  altTheme?: ThemeId;
  typography: TypographyMode;
  defaultShader: ShaderMode;
  heroPlateKey?: string;
  altPlateKey?: string;
  mechanicKind: MechanicKind;
  mechanicConfig: {
    leftLabel?: string;
    rightLabel?: string;
    loupeLabel?: string;
  };
  signatureMechanic: string;
  status: "active" | "upcoming";
  chapters: UniverseChapterPreview[];
}
