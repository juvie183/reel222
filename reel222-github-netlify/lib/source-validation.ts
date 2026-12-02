import { sourceRegistry } from './source-registry';

export type Target = { media: 'movie' | 'tv'; tmdbId: number; season?: number; episode?: number };
export type Source = { id: string; label: string; url: string; kind: 'embed' | 'video'; format?: 'hls'; };
const positive = (x: unknown): x is number => typeof x === 'number' && Number.isSafeInteger(x) && x > 0;
const nonnegative = (x: unknown): x is number => typeof x === 'number' && Number.isSafeInteger(x) && x >= 0;
const record = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
function trustedURL(raw: unknown): URL | null {
  if (typeof raw !== 'string') return null;
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:' || u.username || u.password || u.port || !u.hostname.includes('.') || /^(?:\d|\[)/.test(u.hostname) || /\.(localhost|local|internal|test|invalid)$/.test(u.hostname)) return null;
    return u;
  } catch { return null; }
}
export function selectSources(config: unknown, target: Target): Source[] {
  if (!record(config) || !Array.isArray(config.allowedOrigins) || !Array.isArray(config.sources) || !positive(target.tmdbId)) return [];
  if (target.media === 'tv' && (!nonnegative(target.season) || !positive(target.episode))) return [];
  const origins = new Set(config.allowedOrigins.flatMap((s: unknown) => {
    const u = trustedURL(s);
    return u && u.pathname === '/' && !u.search && !u.hash ? [u.origin] : [];
  }));
  const results: Source[] = [];
  const ids = new Set<string>();
  for (const row of config.sources) {
    if (!record(row) || row.authorized !== true || typeof row.rightsNote !== 'string' || !row.rightsNote.trim()) continue;
    if (row.media !== target.media || row.tmdbId !== target.tmdbId) continue;
    if (row.media === 'tv' && (row.season !== target.season || row.episode !== target.episode)) continue;
    if (row.media === 'movie' && (row.season !== undefined || row.episode !== undefined)) continue;
    if (typeof row.id !== 'string' || !/^[a-zA-Z0-9_-]{1,64}$/.test(row.id) || row.id === '__trailer' || ids.has(row.id)) continue;
    if (row.kind !== 'embed' && row.kind !== 'video') continue;
    if (typeof row.provider !== 'string') continue;
    const entry = sourceRegistry.find(p => p.id === row.provider);
    if (row.provider === 'videm') continue; // flagged service is not supported pending review
    if (!entry && row.provider !== 'custom') continue;
    const url = trustedURL(row.url);
    if (!url || !origins.has(url.origin)) continue;
    const label = typeof row.label === 'string' && row.label.trim() ? row.label.trim().slice(0, 80) : entry?.name ?? 'Licensed source';
    ids.add(row.id);
    results.push({ id: row.id, label, url: url.href, kind: row.kind, ...(row.kind === 'video' && row.format === 'hls' ? { format: 'hls' as const } : {}) });
  }
  return results;
}
