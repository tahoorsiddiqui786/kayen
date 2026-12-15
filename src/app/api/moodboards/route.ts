import { NextRequest, NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db, moodboards } from "@/db";
import { fetchFastApi } from "@/lib/fastapiClient";

export async function GET() {
  const fastApiRes = await fetchFastApi<{ storage: string; moodboards: unknown[] }>("/api/v1/moodboards");
  if (fastApiRes) {
    return NextResponse.json(fastApiRes);
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({
      storage: "local-preview",
      moodboards: [],
      note: "Configure DATABASE_URL in .env.local and run `npm run db:push` to persist moodboards in PostgreSQL.",
    });
  }

  try {
    const rows = await db
      .select()
      .from(moodboards)
      .orderBy(desc(moodboards.createdAt))
      .limit(24);
    return NextResponse.json({ storage: "postgresql", moodboards: rows });
  } catch {
    return NextResponse.json({
      storage: "local-preview",
      moodboards: [],
      note: "PostgreSQL not reachable yet; client local moodboard export remains fully active.",
    });
  }
}

export async function POST(request: NextRequest) {
  let body: {
    title?: string;
    description?: string;
    themeId?: string;
    accentColors?: string[];
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const title = (body.title ?? "").trim().slice(0, 140);
  if (!title) {
    return NextResponse.json({ error: "Moodboard title is required" }, { status: 400 });
  }

  const slug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 64) +
    "-" +
    Date.now().toString(36).slice(-4);

  const accentColors = Array.isArray(body.accentColors)
    ? body.accentColors.slice(0, 10)
    : [];

  // Prefer FastAPI backend when online (enforces KAYEN Ethics Charter & AI hooks)
  const fastApiCreated = await fetchFastApi<{ storage: string; moodboard: unknown }>(
    "/api/v1/moodboards",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description: body.description?.slice(0, 400) ?? null,
        themeId: body.themeId ?? "obsidian-cinema",
        accentColors,
      }),
    }
  );
  if (fastApiCreated) {
    return NextResponse.json(fastApiCreated, { status: 201 });
  }

  if (process.env.DATABASE_URL) {
    try {
      const [created] = await db
        .insert(moodboards)
        .values({
          slug,
          title,
          description: body.description?.slice(0, 400) ?? null,
          themeId: body.themeId ?? "obsidian-cinema",
          accentColors,
        })
        .returning();

      return NextResponse.json({ storage: "postgresql", moodboard: created }, { status: 201 });
    } catch {
      // Fall through cleanly to local-preview acknowledgement
    }
  }

  return NextResponse.json(
    {
      storage: "local-preview",
      moodboard: {
        id: Date.now(),
        slug,
        title,
        description: body.description ?? null,
        themeId: body.themeId ?? "obsidian-cinema",
        accentColors,
        createdAt: new Date().toISOString(),
      },
    },
    { status: 201 }
  );
}
