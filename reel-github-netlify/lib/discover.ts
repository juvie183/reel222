import { tmdb } from "./tmdb";
import { GENRES } from "./genres";
import type { Item, MediaType, Query, SortKey } from "./types";

export type DiscoverResult = {
  items: Item[];
  page: number;
  totalPages: number;
  total: number;
};

function sortBy(sort: SortKey, media: MediaType): string {
  switch (sort) {
    case "rating": return "vote_average.desc";
    case "newest": return media === "movie" ? "primary_release_date.desc" : "first_air_date.desc";
    case "oldest": return media === "movie" ? "primary_release_date.asc" : "first_air_date.asc";
    case "az": return media === "movie" ? "title.asc" : "name.asc";
    default: return "popularity.desc";
  }
}

function buildParams(q: Query, media: MediaType) {
  const p: Record<string, string | number | boolean | undefined> = {
    page: q.page,
    sort_by: sortBy(q.sort, media),
    include_adult: false,
  };

  const ids = [...new Set(q.genres.flatMap((k) => GENRES.find((g) => g.key === k)?.[media] ?? []))];
  if (ids.length) p.with_genres = ids.join("|");

  const gte = media === "movie" ? "primary_release_date.gte" : "first_air_date.gte";
  const lte = media === "movie" ? "primary_release_date.lte" : "first_air_date.lte";
  if (q.yearFrom) p[gte] = `${q.yearFrom}-01-01`;
  if (q.yearTo) p[lte] = `${q.yearTo}-12-31`;
  if (q.sort === "newest") {
    const today = new Date().toISOString().slice(0, 10);
    if (!p[lte] || String(p[lte]) > today) p[lte] = today;
  }

  if (q.rating) p["vote_average.gte"] = q.rating;
  if (q.votes) p["vote_count.gte"] = q.votes;
  if (q.sort === "rating" && !q.votes) p["vote_count.gte"] = 50;

  if (q.lang) p.with_original_language = q.lang;
  if (q.country) p.with_origin_country = q.country;
  if (q.region) p.watch_region = q.region;
  if (q.providers.length) p.with_watch_providers = q.providers.join("|");
  if (q.monetization.length) p.with_watch_monetization_types = q.monetization.join("|");

  return p;
}

function normalize(r: any, media: MediaType): Item {
  return {
    id: r.id,
    media,
    title: r.title ?? r.name ?? "Untitled",
    date: r.release_date ?? r.first_air_date ?? "",
    poster: r.poster_path ?? null,
    rating: r.vote_average || 0,
    votes: r.vote_count || 0,
  };
}

async function getPage(q: Query, media: MediaType) {
  const path = `/discover/${media}`;
  if (q.page === 1) return tmdb<any>(path, buildParams(q, media));
  const first = await tmdb<any>(path, buildParams({ ...q, page: 1 }, media));
  if (q.page > first.total_pages) return { ...first, page: q.page, results: [] };
  return tmdb<any>(path, buildParams(q, media));
}

export async function discover(q: Query): Promise<DiscoverResult> {
  if (q.type !== "all") {
    const r = await getPage(q, q.type);
    return {
      items: r.results.map((x: any) => normalize(x, q.type as MediaType)),
      page: r.page,
      totalPages: Math.min(r.total_pages, 500),
      total: r.total_results,
    };
  }

  const [movies, tv] = await Promise.all([
    getPage(q, "movie"),
    getPage(q, "tv"),
  ]);

  const a = movies.results.map((x: any) => normalize(x, "movie"));
  const b = tv.results.map((x: any) => normalize(x, "tv"));
  const items: Item[] = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i]) items.push(a[i]);
    if (b[i]) items.push(b[i]);
  }

  if (q.sort === "rating") items.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  if (q.sort === "az") items.sort((a, b) => a.title.localeCompare(b.title));
  if (q.sort === "newest" || q.sort === "oldest") items.sort((a, b) => {
    if (!a.date) return b.date ? 1 : 0;
    if (!b.date) return -1;
    return q.sort === "newest" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date);
  });
  return {
    items,
    page: q.page,
    totalPages: Math.min(Math.max(movies.total_pages, tv.total_pages), 500),
    total: movies.total_results + tv.total_results,
  };
}
