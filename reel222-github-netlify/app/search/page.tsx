import Link from "next/link";
import Image from "next/image";
import { tmdb } from "@/lib/tmdb";
import { profile } from "@/lib/img";
import { resolveRegion } from "@/lib/config";
import Card from "@/components/Card";
import CatalogueGrid from "@/components/CatalogueGrid";
import type { Item } from "@/lib/types";

type SP = Record<string, string | string[] | undefined>;
function one(sp: SP, k: string) { const v = sp[k]; return (Array.isArray(v) ? v[0] : v) ?? ""; }
export default async function SearchPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = one(sp, "q").trim().slice(0, 200);
  const raw = one(sp, "type");
  const filter = ["movie", "tv", "person"].includes(raw) ? raw : "";
  const region = resolveRegion(sp.region);
  const page = Math.min(500, Math.max(1, Math.floor(Number(one(sp, "page")) || 1)));
  const data = q ? await tmdb<any>(`/search/${filter || "multi"}`, { query: q, page, include_adult: false }).catch(() => null) : null;
  const rows = (data?.results ?? []) as any[];
  const totalPages = Math.min(data?.total_pages ?? 0, 500);
  const href = (type: string, p = 1) => `/search?${new URLSearchParams({ q, region, ...(type ? { type } : {}), ...(p > 1 ? { page: String(p) } : {}) })}`;
  return <main className="shell" style={{ paddingTop: 32, paddingBottom: 80 }}>
    <div className="page-head"><h1>{q ? `Results for “${q}”` : "Search"}</h1><p>Find movies, series and people.</p></div>
    {q && <div className="tabs">{[["", "All"], ["movie", "Movies"], ["tv", "Series"], ["person", "People"]].map(([key, label]) => <Link key={label} className="tab" data-on={filter === key} href={href(key)}>{label}</Link>)}</div>}
    {q && !data && <p className="empty">Search is temporarily unavailable. Check your TMDB key and connection.</p>}
    {data && !rows.length && <p className="empty">Nothing found for that search.</p>}
    {rows.length > 0 && <CatalogueGrid count={`${(data?.total_results ?? rows.length).toLocaleString()} results`}>{rows.map(r => {
      const media = filter || r.media_type;
      if (media === "person") return <Link key={`person-${r.id}`} className="card" href={`/person/${r.id}?region=${region}`}><div className="card-format" data-media="tv">Person</div><div className="card-img">{profile(r.profile_path) ? <Image src={profile(r.profile_path)!} alt={r.name} fill sizes="200px" /> : <div className="noimg">No photo</div>}</div><div className="card-meta"><div className="card-title">{r.name}</div><div className="card-sub">{r.known_for_department || "Person"}</div></div></Link>;
      if (media !== "movie" && media !== "tv") return null;
      const item: Item = { id: r.id, media, title: r.title ?? r.name ?? "Untitled", date: r.release_date ?? r.first_air_date, poster: r.poster_path, rating: r.vote_average };
      return <Card key={`${media}-${r.id}`} item={item} region={region} />;
    })}</CatalogueGrid>}
    {totalPages > 1 && <nav className="pager" aria-label="Search pages">{page > 1 ? <Link href={href(filter, page - 1)}>← Prev</Link> : <span className="disabled">← Prev</span>}<span>Page {page} of {totalPages}</span>{page < totalPages ? <Link href={href(filter, page + 1)}>Next →</Link> : <span className="disabled">Next →</span>}</nav>}
  </main>;
}
