import type { ThemeId, TypographyMode } from "@/lib/themes";

export type DimensionId =
  | "earth-craft"
  | "speed-couture"
  | "cinema-multiverse"
  | "cosmos-exoverse"
  | "hypothetical-dream";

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
  paletteHint: string[];
}

export interface UniverseDefinition {
  slug: string;
  code: string;
  name: string;
  tagline: string;
  dimensionId: DimensionId;
  defaultTheme: ThemeId;
  altTheme?: ThemeId;
  typography: TypographyMode;
  signatureMechanic: string;
  status: "active" | "upcoming";
  chapters: UniverseChapterPreview[];
}
