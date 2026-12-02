import type { Query, QueryType, SortKey } from "./types";
import { SORTS } from "./types";

type SP = Record<string, string | string[] | undefined>;

export function parseQuery(sp: SP, defaultRegion = "US"): Query {
  const one = (k: string) => {
    const v = sp[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const num = (k: string) => {
    const v = one(k);
    const n = v ? Number(v) : NaN;
    return Number.isFinite(n) ? n : undefined;
  };
  const list = (k: string) =>
    (one(k) ?? "").split(",").map((s) => s.trim()).filter(Boolean);

  const typeRaw = one("type");
  const type: QueryType = typeRaw === "tv" ? "tv" : typeRaw === "movie" ? "movie" : "all";

  const sortRaw = one("sort");
  const sort: SortKey = SORTS.some((s) => s.key === sortRaw) ? (sortRaw as SortKey) : "popularity";

  const page = Math.min(Math.max(Math.floor(num("page") ?? 1), 1), 500);
  const region = (one("region") || defaultRegion).toUpperCase();
  const from = num("from"), to = num("to");
  const validYear = (n?: number) => n !== undefined && Number.isInteger(n) && n >= 1870 && n <= 2100 ? n : undefined;

  return {
    type,
    genres: list("genres"),
    yearFrom: validYear(from),
    yearTo: validYear(to),
    rating: Math.max(0, Math.min(num("rating") ?? 0, 10)) || undefined,
    votes: Math.max(0, Math.floor(num("votes") ?? 0)) || undefined,
    lang: one("lang") || undefined,
    country: /^[A-Z]{2}$/.test(one("country") || "") ? one("country") : undefined,
    sort,
    browse: sortRaw === "popularity",
    region: /^[A-Z]{2}$/.test(region) ? region : defaultRegion,
    providers: list("providers"),
    monetization: list("monetization"),
    page,
  };
}

export function hrefFor(q: Query, page = q.page): string {
  const sp = new URLSearchParams();
  if (q.type !== "all") sp.set("type", q.type);
  if (q.genres.length) sp.set("genres", q.genres.join(","));
  if (q.yearFrom) sp.set("from", String(q.yearFrom));
  if (q.yearTo) sp.set("to", String(q.yearTo));
  if (q.rating) sp.set("rating", String(q.rating));
  if (q.votes) sp.set("votes", String(q.votes));
  if (q.lang) sp.set("lang", q.lang);
  if (q.country) sp.set("country", q.country);
  if (q.sort !== "popularity" || q.browse) sp.set("sort", q.sort);
  sp.set("region", q.region);
  if (q.providers.length) sp.set("providers", q.providers.join(","));
  if (q.monetization.length) sp.set("monetization", q.monetization.join(","));
  if (page > 1) sp.set("page", String(page));
  const s = sp.toString();
  return s ? `/?${s}` : "/";
}
