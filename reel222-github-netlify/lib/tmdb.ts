import "server-only";

const BASE = "https://api.themoviedb.org/3";
const KEY = process.env.TMDB_API_KEY;

export type TmdbParams = Record<string, string | number | boolean | undefined>;

export async function tmdb<T = any>(
  path: string,
  params: TmdbParams = {},
  revalidate = 3600
): Promise<T> {
  if (!KEY) throw new Error("TMDB_API_KEY is not set — add it to .env.local");

  const url = new URL(BASE + path);
  url.searchParams.set("api_key", KEY);
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    url.searchParams.set(k, String(v));
  }

  const res = await fetch(url.toString(), { next: { revalidate }, signal: AbortSignal.timeout(15000) });
  if (!res.ok) {
    throw new Error(`TMDB request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}
