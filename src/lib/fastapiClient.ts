/**
 * Resilient Next.js -> FastAPI bridge client.
 * Calls KAYEN_API_URL (default http://127.0.0.1:8000) with a tight timeout and returns null
 * if FastAPI is offline so pure-frontend `npm run dev` stays 100% functional for open-source users.
 */

const FASTAPI_BASE = (process.env.KAYEN_API_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");

export async function fetchFastApi<T>(
  path: string,
  init?: RequestInit & { timeoutMs?: number }
): Promise<T | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), init?.timeoutMs ?? 750);

  try {
    const res = await fetch(`${FASTAPI_BASE}${path}`, {
      ...init,
      signal: controller.signal,
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
