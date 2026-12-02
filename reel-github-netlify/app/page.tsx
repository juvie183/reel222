import { DEFAULT_REGION } from "@/lib/config";
import { discover } from "@/lib/discover";
import { parseQuery } from "@/lib/query";
import { GENRES } from "@/lib/genres";
import { getProviders } from "@/lib/providers";
import type { Query } from "@/lib/types";
import FilterBar from "@/components/FilterBar";
import Card from "@/components/Card";
import Pager from "@/components/Pager";
import PosterShelf from "@/components/PosterShelf";
import CatalogueGrid from "@/components/CatalogueGrid";
import { hrefFor } from "@/lib/query";

type SP = Record<string, string | string[] | undefined>;

function heading(q: Query) {
  const base = q.type === "movie" ? "Movies" : q.type === "tv" ? "Series" : "Movies & Series";
  if (!q.genres.length) return base;
  const labels = q.genres
    .map((k) => GENRES.find((g) => g.key === k)?.label)
    .filter(Boolean)
    .join(", ");
  return `${base} · ${labels}`;
}

export default async function HomePage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = parseQuery(sp, DEFAULT_REGION);

  const landing = !sp.sort && q.page === 1 && q.sort === "popularity" && !q.genres.length && !q.yearFrom && !q.yearTo && !q.rating && !q.votes && !q.lang && !q.country && !q.providers.length && !q.monetization.length;
  const shelfQuery: Query = {...q, type:q.type === "tv" ? "tv" : "movie", page:1, sort:"popularity"};
  const [result, providers, top] = await Promise.all([
    discover(q).catch(() => null),
    getProviders(q.region).catch(() => []),
    landing && q.type === "all" ? discover(shelfQuery).catch(() => null) : Promise.resolve(null)
  ]);
  const topItems = (top?.items ?? (landing ? result?.items : []) ?? []).slice(0,12);
  const mainQuery: Query = landing ? {...q,sort:"newest"} : q;
  const listing = landing ? await discover(mainQuery).catch(()=>null) : result;
  const title = landing ? (q.type === "tv" ? "New TV Series" : q.type === "movie" ? "New Movies" : "New Movies & Series") : heading(q);
  return <main className="shell catalogue-shell">
    <div className="catalogue-path"><a href="/">Home</a><span>›</span><span>{heading(q)}</span></div>
    <div className="home">
      <FilterBar q={q} providers={providers} />
      <section className="catalogue-content">
        {landing && <PosterShelf title={q.type === "tv" ? "Top TV Series" : "Top Movies"} items={topItems} href={hrefFor({...shelfQuery,browse:true})} region={q.region}/>}
        <div className="page-head catalogue-heading"><h1>{title}</h1><div className="quick-links"><a href={hrefFor({...q,sort:'popularity',page:1,browse:true})}>Popular</a><a href={hrefFor({...q,sort:'newest',page:1})}>Latest</a><a href={hrefFor({...q,sort:'rating',page:1})}>Top rated</a></div></div>
        {!listing && <div className="empty">Couldn’t load titles. Check your TMDB API key and internet connection.</div>}
        {listing && !listing.items.length && <div className="empty">No matches. Try removing a filter.</div>}
        {listing && listing.items.length > 0 && <><CatalogueGrid count={`${listing.total.toLocaleString()} titles`}>
          {listing.items.map(item=><Card key={`${item.media}-${item.id}`} item={item} region={q.region}/>)}
        </CatalogueGrid><Pager q={mainQuery} page={listing.page} totalPages={listing.totalPages}/></>}
      </section>
    </div>
  </main>;
}
