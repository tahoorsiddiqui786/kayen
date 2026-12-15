import { NextResponse } from "next/server";
import { pool } from "@/db";
import { fetchFastApi } from "@/lib/fastapiClient";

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

  const fastApiHealth = await fetchFastApi<Record<string, unknown>>("/api/v1/health");

  return NextResponse.json({
    brand: "KAYEN",
    frontend: "Next.js 16 (App Router)",
    database: dbStatus,
    fastapi: fastApiHealth ? { status: "online", ...fastApiHealth } : { status: "offline-fallback" },
    timestamp: new Date().toISOString(),
  });
}
