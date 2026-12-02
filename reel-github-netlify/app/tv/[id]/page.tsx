import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { tmdb } from "@/lib/tmdb";
import { backdrop, poster, profile } from "@/lib/img";
import { resolveRegion } from "@/lib/config";
import WatchProviders from "@/components/WatchProviders";
import Card from "@/components/Card";
import MediaPlayer from "@/components/MediaPlayer";
import { castCards } from "@/lib/cinema-intelligence";

export const revalidate = 3600;

async function load(id: string) {
  if (!/^\d+$/.test(id)) throw new Error("Invalid title ID");
  const [show, credits, providers, similar, videos] = await Promise.all([
    tmdb<any>(`/tv/${id}`),
    tmdb<any>(`/tv/${id}/aggregate_credits`).catch(() => ({ cast: [] })),
    tmdb<any>(`/tv/${id}/watch/providers`).catch(() => ({ results: {} })),
    tmdb<any>(`/tv/${id}/recommendations`).catch(() => ({ results: [] })),
    tmdb<any>(`/tv/${id}/videos`).catch(() => ({ results: [] })),
  ]);
  return { show, credits, providers, similar, videos };
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await load(id).catch(() => null);
  if (!data) return { title: "Series" };
  return {
    title: `${data.show.name} (${(data.show.first_air_date ?? "").slice(0, 4)})`,
    description: (data.show.overview ?? "").slice(0, 160),
  };
}

export default async function TvPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ region?: string | string[] }> }) {
  const { id } = await params;
  const data = await load(id).catch(() => null);
  if (!data) notFound();

  const { show, credits, providers, similar, videos } = data;
  const region = resolveRegion((await searchParams).region);
  const trailer = (videos.results ?? []).find(
    (v: any) => v.site === "YouTube" && v.type === "Trailer"
  );
  const seasons = (show.seasons ?? []).filter((s: any) => s.episode_count > 0);
  const firstSeason = seasons.find((s: any) => s.season_number > 0) ?? seasons[0];

  return (
    <main>
      <section className="hero" style={backdrop(show.backdrop_path) ? { backgroundImage: `url(${backdrop(show.backdrop_path)})` } : undefined}>
        <div className="hero-fade" />
        <div className="shell hero-inner">
          <div className="hero-poster">
            {poster(show.poster_path) ? (
              <Image src={poster(show.poster_path)!} alt={show.name} fill sizes="260px" priority />
            ) : (
              <div className="noimg">No poster</div>
            )}
          </div>

          <div>
            <h1>
              {show.name} <span className="year">({(show.first_air_date ?? "").slice(0, 4) || "—"})</span>
            </h1>
            {show.tagline && <p className="tagline">{show.tagline}</p>}

            <div className="meta-row">
              {show.vote_average > 0 && (
                <span className="score">
                  ★ {show.vote_average.toFixed(1)}
                  <span className="muted" style={{ fontWeight: 400 }}>
                    ({show.vote_count.toLocaleString()})
                  </span>
                </span>
              )}
              <span>{show.number_of_seasons} season{show.number_of_seasons === 1 ? "" : "s"}</span>
              <span>{show.number_of_episodes} episodes</span>
              <span>{show.status}</span>
              {(show.genres ?? []).map((g: any) => (
                <span key={g.id} className="pill">{g.name}</span>
              ))}
            </div>

            <p className="overview">{show.overview || "No overview available yet."}</p>

            {trailer && (
              <p style={{ marginTop: 18 }}>
                <a className="provider-link" href={`https://www.youtube.com/watch?v=${trailer.key}`} target="_blank" rel="noreferrer">
                  ▶ Watch trailer
                </a>
              </p>
            )}

            <WatchProviders data={providers?.results?.[region]} region={region} />
          </div>
        </div>
      </section>

      <div className="shell">
        {firstSeason && <section className="section"><h2>Watch episodes</h2><Link className="chip" data-on="true" href={`/tv/${show.id}/season/${firstSeason.season_number}?region=${region}#watch`}>▶ Choose an episode</Link></section>}
        {trailer && <MediaPlayer cast={castCards(credits.cast)} key={`tv-${show.id}`} title={show.name} artwork={backdrop(show.backdrop_path)} sources={[]} trailerKey={trailer.key} />}
        {seasons.length > 0 && (
          <section className="section">
            <h2>Seasons <span>browse episodes</span></h2>
            <div className="seasons">
              {seasons.map((s: any) => (
                <Link key={s.id} href={`/tv/${show.id}/season/${s.season_number}?region=${region}`} className="season-card">
                  <div className="season-thumb">
                    {poster(s.poster_path) ? (
                      <Image src={poster(s.poster_path)!} alt={s.name} fill sizes="64px" />
                    ) : null}
                  </div>
                  <div>
                    <strong>{s.name}</strong>
                    <div className="muted" style={{ fontSize: 13 }}>
                      {s.episode_count} episodes · {(s.air_date ?? "").slice(0, 4) || "TBA"}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {credits.cast?.length > 0 && (
          <section className="section">
            <h2>Cast <span>top billed</span></h2>
            <div className="cast">
              {credits.cast.slice(0, 14).map((c: any) => (
                <Link key={c.id} href={`/person/${c.id}?region=${region}`} className="cast-person">
                  <div className="avatar">
                    {profile(c.profile_path) ? (
                      <Image src={profile(c.profile_path)!} alt={c.name} fill sizes="110px" />
                    ) : null}
                  </div>
                  <div className="cast-name">{c.name}</div>
                  <div className="cast-role">{c.roles?.[0]?.character ?? ""}</div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {similar.results?.length > 0 && (
          <section className="section">
            <h2>More like this</h2>
            <div className="grid">
              {similar.results.slice(0, 18).map((r: any) => (
                <Card
                  key={r.id}
                  region={region}
                  item={{
                    id: r.id,
                    media: "tv",
                    title: r.name,
                    date: r.first_air_date,
                    poster: r.poster_path,
                    rating: r.vote_average,
                  }}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
