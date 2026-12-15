import { NextResponse } from "next/server";
import { pool } from "@/db";

export async function GET() {
  let dbStatus: "connected" | "unconfigured" = "unconfigured";

  if (process.env.DATABASE_URL) {
    try {
      await pool.query("SELECT 1");
      dbStatus = "connected";
    } catch {
      dbStatus = "unconfigured";
    }
  }

  return NextResponse.json({
    brand: "KAYEN",
    stage: "Stage 0 — Omniverse Core",
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
}
