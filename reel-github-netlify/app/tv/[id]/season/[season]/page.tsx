import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { tmdb } from "@/lib/tmdb";
import { resolveRegion } from "@/lib/config";
import { still, backdrop } from "@/lib/img";
import MediaPlayer from "@/components/MediaPlayer";
import { castCards } from "@/lib/cinema-intelligence";
import { getPlaybackSources } from "@/lib/playback";

export const revalidate = 3600;

export default async function SeasonPage({
  params, searchParams,
}: {
  params: Promise<{ id: string; season: string }>;
  searchParams: Promise<{ region?: string | string[]; episode?: string | string[] }>;
}) {
  const route = await params;
  if (!/^\d+$/.test(route.id)) notFound();
  if (!/^\d+$/.test(route.season)) notFound();
  const query = await searchParams;
  const region = resolveRegion(query.region);
  const data = await Promise.all([
    tmdb<any>(`/tv/${route.id}`).catch(() => null),
    tmdb<any>(`/tv/${route.id}/season/${route.season}`).catch(() => null),
  ]).then(([show, season]) => (show && season ? { show, season } : null));

  if (!data) notFound();
  const { show, season } = data;
  const episodes: any[] = season.episodes ?? [];
  const requested = Array.isArray(query.episode) ? query.episode[0] : query.episode;
  const active = episodes.find(ep => String(ep.episode_number) === requested) ?? episodes[0];

  const credits = active ? await tmdb<any>(`/tv/${route.id}/season/${route.season}/episode/${active.episode_number}/credits`).catch(()=>null) : null;
  const cast = castCards([...(credits?.cast ?? []), ...(credits?.guest_stars ?? active?.guest_stars ?? [])]);
  const activeIndex = episodes.findIndex(ep => ep.episode_number === active?.episode_number);
  const previous = activeIndex > 0 ? episodes[activeIndex - 1] : undefined;
  const next = activeIndex >= 0 ? episodes[activeIndex + 1] : undefined;
  const episodeHref = (number: number) => `?region=${region}&episode=${number}#watch`;
  const seasons = (show.seasons ?? []).filter((s: any) => s.episode_count > 0);

  return (
    <main className="shell" style={{ paddingTop: 36, paddingBottom: 80 }}>
      <p className="muted" style={{ fontSize: 13, margin: 0 }}>
        <Link href={`/tv/${show.id}?region=${region}`} style={{ color: "var(--accent)" }}>
          ← {show.name}
        </Link>
      </p>

      <div className="page-head" style={{ paddingTop: 12 }}>
        <h1>{season.name}</h1>
        <p>
          {season.episodes?.length ?? 0} episodes
          {season.air_date ? ` · premiered ${season.air_date}` : ""}
        </p>
      </div>

      {season.overview && <p className="overview" style={{ marginBottom: 10 }}>{season.overview}</p>}

      {active && <MediaPlayer cast={cast} key={`${show.id}-${season.season_number}-${active.episode_number}`} title={`${show.name} · S${season.season_number} E${active.episode_number}: ${active.name}`} artwork={still(active.still_path) ?? backdrop(show.backdrop_path)} mediaKey={`tv-${show.id}-${season.season_number}-${active.episode_number}`} sources={getPlaybackSources({media: "tv", tmdbId: show.id, season: season.season_number, episode: active.episode_number})} />}
      {active && <section className="episode-nav" aria-label="Season and episode navigation">
        <div className="episode-nav-head"><strong>Season {season.season_number} · Episode {active.episode_number}</strong><div className="episode-nav-links">{previous ? <Link href={episodeHref(previous.episode_number)}>← Previous</Link> : <span>← Previous</span>}{next ? <Link href={episodeHref(next.episode_number)}>Next →</Link> : <span>Next →</span>}</div></div>
        <div className="season-links">{seasons.map((s: any) => <Link key={s.id} aria-current={s.season_number === season.season_number ? 'true' : undefined} href={`/tv/${show.id}/season/${s.season_number}?region=${region}#watch`}>{s.name}</Link>)}</div>
        <div className="episode-grid">{episodes.map(ep => <Link key={ep.id} href={episodeHref(ep.episode_number)} aria-current={ep.episode_number === active.episode_number ? 'true' : undefined} title={ep.name} aria-label={`Episode ${ep.episode_number}: ${ep.name}`}>{ep.episode_number}</Link>)}</div>
      </section>}
      <div>
        {(season.episodes ?? []).map((ep: any) => (
          <article key={ep.id} className="episode">
            <div className="episode-still">
              {still(ep.still_path) ? (
                <Image src={still(ep.still_path)!} alt={ep.name} fill sizes="190px" />
              ) : null}
            </div>
            <div>
              <div className="ep-num">Episode {ep.episode_number}</div>
              <div className="ep-title">{ep.name}</div>
              <Link className="chip" data-on={ep.episode_number === active?.episode_number} href={episodeHref(ep.episode_number)} aria-current={ep.episode_number === active?.episode_number ? "true" : undefined}>Select episode</Link>
              <div className="ep-meta">
                {ep.air_date || "Air date TBA"}
                {ep.runtime ? ` · ${ep.runtime}m` : ""}
                {ep.vote_average ? ` · ★ ${ep.vote_average.toFixed(1)}` : ""}
              </div>
              <p className="overview" style={{ fontSize: 14 }}>
                {ep.overview || "No description yet."}
              </p>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
