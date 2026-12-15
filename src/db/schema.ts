import {
  pgTable,
  serial,
  text,
  varchar,
  integer,
  doublePrecision,
  jsonb,
  timestamp,
  boolean,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/**
 * KAYEN PostgreSQL Schema (Drizzle ORM)
 * Supports infinite Macro-Dimensions, Universes, Chapters, Heavy Visual Plates,
 * Color-DNA palette indexing, and User/Curated PRISM Moodboards.
 */

export const universes = pgTable(
  "universes",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 64 }).notNull(),
    code: varchar("code", { length: 16 }).notNull(), // e.g., "U-08"
    name: varchar("name", { length: 120 }).notNull(),
    tagline: text("tagline").notNull(),
    dimensionId: varchar("dimension_id", { length: 64 }).notNull(),
    defaultTheme: varchar("default_theme", { length: 64 }).notNull(),
    altTheme: varchar("alt_theme", { length: 64 }), // e.g., Jester Anarchy fracture theme
    typographyStyle: varchar("typography_style", { length: 64 }).notNull(),
    signatureMechanic: text("signature_mechanic").notNull(),
    medallionAsset: text("medallion_asset").notNull(),
    heroAsset: text("hero_asset").notNull(),
    isPublished: boolean("is_published").default(false).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("universes_slug_idx").on(table.slug)]
);

export const chapters = pgTable("chapters", {
  id: serial("id").primaryKey(),
  universeId: integer("universe_id")
    .notNull()
    .references(() => universes.id, { onDelete: "cascade" }),
  slug: varchar("slug", { length: 96 }).notNull(),
  title: varchar("title", { length: 160 }).notNull(),
  subtitle: text("subtitle"),
  storyBody: text("story_body"),
  aestheticStyle: varchar("aesthetic_style", { length: 64 }).notNull(),
  themeOverride: varchar("theme_override", { length: 64 }),
  typographyOverride: varchar("typography_override", { length: 64 }),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export interface PlateColorDna {
  dominant: string;
  palette: string[];
  luminance: "dark" | "mid" | "light";
}

export interface PlateExif {
  camera?: string;
  lens?: string;
  aperture?: string;
  filmStock?: string;
  aspectRatio?: string;
  realityState?: string; // e.g., "ORDER", "CHAOS", "RUINS", "GLORY", "INFRARED", "4D"
}

export const plates = pgTable(
  "plates",
  {
    id: serial("id").primaryKey(),
    universeId: integer("universe_id")
      .notNull()
      .references(() => universes.id, { onDelete: "cascade" }),
    chapterId: integer("chapter_id").references(() => chapters.id, {
      onDelete: "set null",
    }),
    slug: varchar("slug", { length: 120 }).notNull(),
    title: varchar("title", { length: 180 }).notNull(),
    caption: text("caption"),
    aestheticTag: varchar("aesthetic_tag", { length: 64 }).notNull(),
    pairGroupId: varchar("pair_group_id", { length: 96 }), // Links Ruins<->Glory or Order<->Chaos matched pairs
    pairRole: varchar("pair_role", { length: 32 }), // e.g., "before" | "after" | "foreground" | "midground" | "background"
    pHash: varchar("p_hash", { length: 32 }), // Perceptual hash for million-image deduplication (Stage 4 Go Media Engine)
    srcBase: text("src_base").notNull(), // Base path inside public/assets or Cloudflare R2 CDN
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    blurDataUrl: text("blur_data_url"),
    colorDna: jsonb("color_dna").$type<PlateColorDna>().notNull(),
    // Perceptual OKLab coordinates for fast perceptual color-distance queries (pgvector HNSW upgrade in Stage 3b)
    oklabL: doublePrecision("oklab_l").default(0).notNull(),
    oklabA: doublePrecision("oklab_a").default(0).notNull(),
    oklabB: doublePrecision("oklab_b").default(0).notNull(),
    exif: jsonb("exif").$type<PlateExif>().default({}).notNull(),
    tags: jsonb("tags").$type<string[]>().default([]).notNull(),
    likesCount: integer("likes_count").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    // Constant-time keyset/cursor pagination index for 1,000,000+ plates (never OFFSET!)
    index("plates_cursor_idx").on(table.createdAt, table.id),
    index("plates_universe_idx").on(table.universeId),
    index("plates_phash_idx").on(table.pHash),
  ]
);

export const moodboards = pgTable("moodboards", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 96 }).notNull(),
  title: varchar("title", { length: 160 }).notNull(),
  description: text("description"),
  themeId: varchar("theme_id", { length: 64 }).default("obsidian-cinema").notNull(),
  accentColors: jsonb("accent_colors").$type<string[]>().default([]).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const moodboardPlates = pgTable("moodboard_plates", {
  id: serial("id").primaryKey(),
  moodboardId: integer("moodboard_id")
    .notNull()
    .references(() => moodboards.id, { onDelete: "cascade" }),
  plateId: integer("plate_id")
    .notNull()
    .references(() => plates.id, { onDelete: "cascade" }),
  position: integer("position").default(0).notNull(),
});
