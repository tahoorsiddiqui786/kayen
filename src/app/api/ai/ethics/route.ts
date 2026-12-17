import { NextRequest, NextResponse } from "next/server";
import { fetchFastApi } from "@/lib/fastapiClient";

const LOCAL_BLOCKED = [
  /\b(nude|nudity|nsfw|naked|explicit|porn|erotic|obscene|hentai|topless)\b/i,
  /\b(blasphem\w*|mock\w*\s+(religion|god|prophet|temple|mosque|church|quran|bible|gita))\b/i,
];

export async function POST(request: NextRequest) {
  let body: { prompt?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const prompt = (body.prompt ?? "").trim().slice(0, 1000);
  if (!prompt) {
    return NextResponse.json({ allowed: false, reason: "Prompt cannot be empty.", engine: "nextjs-edge" }, { status: 400 });
  }

  // Prefer Python FastAPI backend when online
  const fastApiRes = await fetchFastApi<{ allowed: boolean; reason: string }>("/api/v1/ai/ethics-check", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });

  if (fastApiRes) {
    return NextResponse.json({ ...fastApiRes, engine: "fastapi-python" });
  }

  // Resilient zero-downtime fallback enforcing the exact same Ethics Charter
  const blocked = LOCAL_BLOCKED.some((re) => re.test(prompt));
  return NextResponse.json({
    allowed: !blocked,
    reason: blocked
      ? "Blocked by KAYEN Creative Ethics Charter (zero nudity/obscenity and strict respect for all faiths)."
      : "Approved under KAYEN Creative Ethics Charter.",
    engine: "nextjs-fallback",
  });
}
