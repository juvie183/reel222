import Image from "next/image";
import { notFound } from "next/navigation";
import { tmdb } from "@/lib/tmdb";
import { profile } from "@/lib/img";
import { resolveRegion } from "@/lib/config";
import Card from "@/components/Card";

export const revalidate = 86400;

export default async function PersonPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ region?: string | string[] }> }) {
  const route = await params;
  if (!/^\d+$/.test(route.id)) notFound();
  const region = resolveRegion((await searchParams).region);
  const data = await Promise.all([
    tmdb<any>(`/person/${route.id}`),
    tmdb<any>(`/person/${route.id}/combined_credits`),
  ])
    .then(([person, credits]) => ({ person, credits }))
    .catch(() => null);

  if (!data) notFound();
  const { person, credits } = data;

  const known = [...(credits.cast ?? [])]
    .filter((c: any) => c.media_type === "movie" || c.media_type === "tv")
    .sort((a: any, b: any) => (b.popularity ?? 0) - (a.popularity ?? 0))
    .slice(0, 24);

  return (
    <main className="shell" style={{ paddingTop: 40, paddingBottom: 80 }}>
      <div style={{ display: "flex", gap: 28, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div style={{ position: "relative", width: 180, height: 180, borderRadius: "50%", overflow: "hidden", border: "1px solid var(--line)", background: "var(--panel-2)", flex: "none" }}>
          {profile(person.profile_path) ? (
            <Image src={profile(person.profile_path)!} alt={person.name} fill sizes="180px" priority />
          ) : null}
        </div>
        <div style={{ flex: 1, minWidth: 260 }}>
          <h1 style={{ fontSize: "clamp(24px,3vw,36px)" }}>{person.name}</h1>
          <p className="muted" style={{ margin: "8px 0 14px", fontSize: 13.5 }}>
            {person.known_for_department}
            {person.birthday ? ` · born ${person.birthday}` : ""}
            {person.place_of_birth ? ` · ${person.place_of_birth}` : ""}
          </p>
          <p className="overview">{person.biography || "No biography available."}</p>
        </div>
      </div>

      {known.length > 0 && (
        <section className="section">
          <h2>Known for</h2>
          <div className="grid">
            {known.map((c: any) => (
              <Card
                key={`${c.media_type}-${c.id}`}
                region={region}
                item={{
                  id: c.id,
                  media: c.media_type,
                  title: c.title ?? c.name,
                  date: c.release_date ?? c.first_air_date,
                  poster: c.poster_path,
                  rating: c.vote_average,
                }}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
