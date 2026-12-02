"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { GENRES } from "@/lib/genres";
import { SORTS } from "@/lib/types";
import { hrefFor } from "@/lib/query";
import type { Query } from "@/lib/types";
import type { ProviderOption } from "@/lib/providers";

const REGIONS: [string, string][] = [
  ["US", "United States"], ["GB", "United Kingdom"], ["CA", "Canada"],
  ["AU", "Australia"], ["SA", "Saudi Arabia"], ["AE", "UAE"], ["IN", "India"],
  ["DE", "Germany"], ["FR", "France"], ["ES", "Spain"], ["IT", "Italy"],
  ["BR", "Brazil"], ["JP", "Japan"], ["KR", "South Korea"], ["TR", "Turkey"],
];

const LANGS: [string, string][] = [
  ["en", "English"], ["ar", "Arabic"], ["es", "Spanish"], ["fr", "French"],
  ["de", "German"], ["hi", "Hindi"], ["it", "Italian"], ["ja", "Japanese"],
  ["ko", "Korean"], ["pt", "Portuguese"], ["ru", "Russian"], ["tr", "Turkish"],
  ["zh", "Chinese"], ["nl", "Dutch"], ["sv", "Swedish"], ["pl", "Polish"],
];

const MONETIZATION: [string, string][] = [
  ["flatrate", "Stream"], ["free", "Free"], ["ads", "With ads"],
  ["rent", "Rent"], ["buy", "Buy"],
];

const RATINGS = [0, 5, 6, 6.5, 7, 7.5, 8, 8.5, 9];
const VOTES = [0, 50, 200, 1000, 5000];

export default function FilterBar({
  q,
  providers,
}: {
  q: Query;
  providers: ProviderOption[];
}) {
  const router = useRouter();
  const now = new Date().getFullYear();
  const years = Array.from({ length: now - 1949 }, (_, i) => now - i);

  const go = (patch: Partial<Query>) =>
    router.push(hrefFor({ ...q, ...patch, page: 1 }), { scroll: false });

  const toggle = (list: string[], v: string) =>
    list.includes(v) ? list.filter((x) => x !== v) : [...list, v];

  const genrePool =
    q.type === "all"
      ? GENRES.filter((g) => g.movie?.length && g.tv?.length)
      : GENRES.filter((g) => (q.type === "movie" ? g.movie : g.tv)?.length);

  return (
    <aside className="filters">
      <div className="row">
        <h3 style={{ margin: 0 }}>Filters</h3>
        <Link className="clear" href={hrefFor({type:q.type,genres:[],sort:"popularity",region:q.region,providers:[],monetization:[],page:1})}>Clear all</Link>
      </div>

      <h3>Status &amp; Type</h3>
      <div className="chips">
        {([["all", "All"], ["movie", "Movies"], ["tv", "Series"]] as const).map(([key, label]) => (
          <button
            key={key}
            className="chip"
            data-on={q.type === key}
            onClick={() => go({ type: key, genres: q.type === key ? q.genres : [] })}
          >
            {label}
          </button>
        ))}
      </div>

      <h3>Genres</h3>
      <div className="chips">
        {genrePool.map((g) => (
          <button
            key={g.key}
            className="chip"
            data-on={q.genres.includes(g.key)}
            onClick={() => go({ genres: toggle(q.genres, g.key) })}
          >
            {g.label}
          </button>
        ))}
      </div>
      {q.type === "all" && (
        <p className="note">Showing genres that exist for both movies and series.</p>
      )}

      <h3>Year</h3>
      <div className="field">
        <select
          value={q.yearFrom ?? ""}
          onChange={(e) => go({ yearFrom: e.target.value ? Number(e.target.value) : undefined })}
          aria-label="Year from"
        >
          <option value="">From</option>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <select
          value={q.yearTo ?? ""}
          onChange={(e) => go({ yearTo: e.target.value ? Number(e.target.value) : undefined })}
          aria-label="Year to"
        >
          <option value="">To</option>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      <h3>Popularity &amp; Rating</h3>
      <div className="field">
        <select
          value={q.rating ?? 0}
          onChange={(e) => go({ rating: Number(e.target.value) || undefined })}
          aria-label="Minimum rating"
        >
          {RATINGS.map((r) => (
            <option key={r} value={r}>{r === 0 ? "Any" : `${r}+`}</option>
          ))}
        </select>
      </div>

      <h3>Minimum votes</h3>
      <div className="field">
        <select
          value={q.votes ?? 0}
          onChange={(e) => go({ votes: Number(e.target.value) || undefined })}
          aria-label="Minimum votes"
        >
          {VOTES.map((v) => (
            <option key={v} value={v}>{v === 0 ? "Any" : `${v.toLocaleString()}+`}</option>
          ))}
        </select>
      </div>

      <h3>Language</h3>
      <div className="field">
        <select
          value={q.lang ?? ""}
          onChange={(e) => go({ lang: e.target.value || undefined })}
          aria-label="Original language"
        >
          <option value="">Any</option>
          {LANGS.map(([code, label]) => (
            <option key={code} value={code}>{label}</option>
          ))}
        </select>
      </div>

      <h3>Country of origin</h3>
      <div className="field"><select aria-label="Country of origin" value={q.country ?? ""} onChange={e=>go({country:e.target.value || undefined})}><option value="">Any country</option>{REGIONS.map(([code,label])=><option key={code} value={code}>{label}</option>)}</select></div>
      <h3>Sort by</h3>
      <div className="field">
        <select value={q.sort} onChange={(e) => go({ sort: e.target.value as Query["sort"], browse: true })}>
          {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
      </div>

      <h3>Where to watch</h3>
      <div className="field" style={{ marginBottom: 10 }}>
        <select value={q.region} onChange={(e) => go({ region: e.target.value, providers: [] })}>
          {REGIONS.map(([code, label]) => (
            <option key={code} value={code}>{label}</option>
          ))}
        </select>
      </div>
      <div className="chips">
        {providers.map((p) => (
          <button
            key={p.id}
            className="chip"
            data-on={q.providers.includes(String(p.id))}
            onClick={() => go({ providers: toggle(q.providers, String(p.id)) })}
            title={p.name}
          >
            {p.logo && <Image src={p.logo} alt="" width={16} height={16} style={{ borderRadius: 4 }} />}
            {p.name}
          </button>
        ))}
      </div>

      <h3>Availability</h3>
      <div className="chips">
        {MONETIZATION.map(([key, label]) => (
          <button
            key={key}
            className="chip"
            data-on={q.monetization.includes(key)}
            onClick={() => go({ monetization: toggle(q.monetization, key) })}
          >
            {label}
          </button>
        ))}
      </div>
    </aside>
  );
}
