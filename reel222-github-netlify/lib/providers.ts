import { tmdb } from "./tmdb";
import { logo } from "./img";

export type ProviderOption = { id: number; name: string; logo: string | null };

export async function getProviders(region: string): Promise<ProviderOption[]> {
  const [movies, tv] = await Promise.all([
    tmdb<any>("/watch/providers/movie", { watch_region: region }, 86400),
    tmdb<any>("/watch/providers/tv", { watch_region: region }, 86400),
  ]);

  const seen = new Map<number, ProviderOption>();
  for (const p of [...(movies.results ?? []), ...(tv.results ?? [])]) {
    if (!seen.has(p.provider_id)) {
      seen.set(p.provider_id, {
        id: p.provider_id,
        name: p.provider_name,
        logo: logo(p.logo_path),
      });
    }
  }
  return [...seen.values()].slice(0, 24);
}
