import type { MacroDimension, UniverseDefinition } from "./types";
import { MACRO_DIMENSIONS } from "./data/dimensions";
import { CINEMA_UNIVERSES } from "./data/cinema";
import { COSMOS_UNIVERSES } from "./data/cosmos";
import { HYPOTHETICAL_UNIVERSES } from "./data/hypothetical";
import { EARTH_UNIVERSES } from "./data/earth";
import { SPEED_UNIVERSES } from "./data/speed";

export { MACRO_DIMENSIONS };

/**
 * Dynamic Plug-in Registry aggregating all Macro-Dimension universe modules.
 * Drop a new Universe into any dimension module (or create a new file) and register it here.
 */
export const UNIVERSES_REGISTRY: UniverseDefinition[] = [
  ...CINEMA_UNIVERSES,
  ...COSMOS_UNIVERSES,
  ...HYPOTHETICAL_UNIVERSES,
  ...EARTH_UNIVERSES,
  ...SPEED_UNIVERSES,
];

export function getUniverseBySlug(slug: string): UniverseDefinition | undefined {
  return UNIVERSES_REGISTRY.find((u) => u.slug === slug);
}

export function getDimensionById(id: string): MacroDimension | undefined {
  return MACRO_DIMENSIONS.find((d) => d.id === id);
}
