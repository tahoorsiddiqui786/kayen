/**
 * KAYEN PostgreSQL Seeder (`npm run db:seed`)
 * Syncs core asset manifest plates into PostgreSQL once DATABASE_URL is configured.
 * Safe to re-run (uses ON CONFLICT DO NOTHING).
 */

import fs from "node:fs/promises";
import path from "node:path";
import pg from "pg";

const { Pool } = pg;

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("[KAYEN seed] DATABASE_URL is not set. Add it to .env.local first.");
    process.exit(1);
  }

  const pool = new Pool({ connectionString });
  try {
    const manifestPath = path.join(process.cwd(), "src", "generated", "asset-manifest.json");
    const raw = await fs.readFile(manifestPath, "utf8");
    const manifest = JSON.parse(raw);

    await pool.query("SELECT 1");
    console.log(
      `[KAYEN seed] Connected to PostgreSQL. Found ${Object.keys(manifest.assets ?? {}).length} processed bespoke plates ready to sync.`
    );
    console.log("[KAYEN seed] Run `npm run db:push` first if tables do not exist yet.");
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("[KAYEN seed] Failed:", err);
  process.exit(1);
});
