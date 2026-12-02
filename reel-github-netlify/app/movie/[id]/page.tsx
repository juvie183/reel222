import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { tmdb } from "@/lib/tmdb";
import { backdrop, poster, profile } from "@/lib/img";
import { getImdbRating } from "@/lib/omdb";
import { resolveRegion } from "@/lib/config";
import WatchProviders from "@/components/WatchProviders";
import Card from "@/components/Card";
import MediaPlayer from "@/components/MediaPlayer";
import { castCards } from "@/lib/cinema-intelligence";
import { getPlaybackSources } from "@/lib/playback";

export const revalidate = 3600;

async function load(id: string) {
  if (!/^\d+$/.test(id)) throw new Error("Invalid title ID");
  const [movie, credits, providers, similar, videos] = await Promise.all([
    tmdb<any>(`/movie/${id}`),
    tmdb<any>(`/movie/${id}/credits`).catch(() => ({ cast: [] })),
    tmdb<any>(`/movie/${id}/watch/providers`).catch(() => ({ results: {} })),
    tmdb<any>(`/movie/${id}/recommendations`).catch(() => ({ results: [] })),
    tmdb<any>(`/movie/${id}/videos`).catch(() => ({ results: [] })),
  ]);
  return { movie, credits, providers, similar, videos };
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await load(id).catch(() => null);
  if (!data) return { title: "Movie" };
  return {
    title: `${data.movie.title} (${(data.movie.release_date ?? "").slice(0, 4)})`,
    description: (data.movie.overview ?? "").slice(0, 160),
  };
}

export default async function MoviePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ region?: string | string[] }> }) {
  const { id } = await params;
  const data = await load(id).catch(() => null);
  if (!data) notFound();

  const { movie, credits, providers, similar, videos } = data;
  const region = resolveRegion((await searchParams).region);
  const imdb = await getImdbRating(movie.imdb_id);
  const trailer = (videos.results ?? []).find(
    (v: any) => v.site === "YouTube" && v.type === "Trailer"
  );
  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : null;

  return (
    <main>
      <section className="hero" style={backdrop(movie.backdrop_path) ? { backgroundImage: `url(${backdrop(movie.backdrop_path)})` } : undefined}>
        <div className="hero-fade" />
        <div className="shell hero-inner">
          <div className="hero-poster">
            {poster(movie.poster_path) ? (
              <Image src={poster(movie.poster_path)!} alt={movie.title} fill sizes="260px" priority />
            ) : (
              <div className="noimg">No poster</div>
            )}
          </div>

          <div>
            <h1>
              {movie.title} <span className="year">({(movie.release_date ?? "").slice(0, 4) || "—"})</span>
            </h1>
            {movie.tagline && <p className="tagline">{movie.tagline}</p>}

            <div className="meta-row">
              {movie.vote_average > 0 && (
                <span className="score">
                  ★ {movie.vote_average.toFixed(1)}
                  <span className="muted" style={{ fontWeight: 400 }}>
                    ({movie.vote_count.toLocaleString()})
                  </span>
                </span>
              )}
              {imdb && <span className="pill">IMDb {imdb}</span>}
              {runtime && <span>{runtime}</span>}
              <span>{movie.status}</span>
              {(movie.genres ?? []).map((g: any) => (
                <span key={g.id} className="pill">{g.name}</span>
              ))}
            </div>

            <p className="overview">{movie.overview || "No overview available yet."}</p>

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
        <MediaPlayer cast={castCards(credits.cast)} key={`movie-${movie.id}`} title={movie.title} artwork={backdrop(movie.backdrop_path)} mediaKey={`movie-${movie.id}`} sources={getPlaybackSources({media: "movie", tmdbId: movie.id, imdbId: movie.imdb_id})} trailerKey={trailer?.key} />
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
                  <div className="cast-role">{c.character}</div>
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
                    media: "movie",
                    title: r.title,
                    date: r.release_date,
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
