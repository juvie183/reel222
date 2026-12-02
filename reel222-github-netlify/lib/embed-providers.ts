import config from '../config/embed-providers.json';
import type { Source, Target } from './source-validation';

export type EmbedTarget = Target & { imdbId?: string | null };
export const embedProviders = config;

export function getEmbedSources(target: EmbedTarget): Source[] {
  if (!Number.isSafeInteger(target.tmdbId) || target.tmdbId <= 0) return [];
  if (target.media === 'tv' && (!Number.isSafeInteger(target.season) || Number(target.season) < 0 || !Number.isSafeInteger(target.episode) || Number(target.episode) < 1)) return [];
  const values: Record<string, string> = {
    tmdbId: String(target.tmdbId),
    imdbId: /^tt\d+$/.test(target.imdbId ?? '') ? target.imdbId! : '',
    season: target.season === undefined ? '' : String(target.season),
    episode: target.episode === undefined ? '' : String(target.episode),
  };
  const seen = new Set<string>();
  return embedProviders.flatMap((p): Source[] => {
    const template = p[target.media];
    if (!p.enabled || !template) return [];
    let missing = false;
    const raw = template.replace(/\{(\w+)\}/g, (_, key: string) => {
      if (!values[key]) { missing = true; return ''; }
      return encodeURIComponent(values[key]);
    });
    if (missing || /[{}]/.test(raw)) return [];
    try {
      const url = new URL(raw);
      if (url.protocol !== 'https:' || url.username || url.password || seen.has(url.href)) return [];
      seen.add(url.href);
      return [{id: `external-${p.id}`, label: p.name, url: url.href, kind: 'embed'}];
    } catch { return []; }
  });
}
