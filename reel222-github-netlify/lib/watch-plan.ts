export type WatchEntry = { key: string; title: string; path: string; seconds?: number; duration?: number; mode?: 'direct'|'manual'; sourceId?: string; notes?: string; scheduledAt?: string; updatedAt: number };
export const WATCH_STORAGE = 'reel.watch-plan.v1';
export function watchPath(key: string): string | null {
  const movie = /^movie-([1-9]\d*)$/.exec(key);
  if (movie) return `/movie/${movie[1]}#watch`;
  const tv = /^tv-([1-9]\d*)-(0|[1-9]\d*)-([1-9]\d*)$/.exec(key);
  return tv ? `/tv/${tv[1]}/season/${tv[2]}?episode=${tv[3]}#watch` : null;
}
export function formatTime(seconds: number) { const n = Math.max(0, Math.floor(seconds)); return `${Math.floor(n / 3600)}:${String(Math.floor(n / 60) % 60).padStart(2,'0')}:${String(n % 60).padStart(2,'0')}`; }
export function parseTime(value: string): number | null {
  if (!/^\d{1,3}:\d{2}(?::\d{2})?$/.test(value.trim())) return null;
  const p = value.trim().split(':').map(Number);
  if (p.slice(1).some(n => n >= 60)) return null;
  return p.reduce((a,b) => a * 60 + b,0);
}
export function localDateTime(date: Date) { const local = new Date(date.getTime() - date.getTimezoneOffset()*60000); return local.toISOString().slice(0,16); }
export function readWatch(): WatchEntry[] {
  try { const data: unknown = JSON.parse(localStorage.getItem(WATCH_STORAGE) || '[]'); if (!Array.isArray(data)) return []; return data.filter((x): x is WatchEntry => !!x && typeof x.key === 'string' && watchPath(x.key) === x.path && typeof x.title === 'string' && typeof x.updatedAt === 'number'); } catch { return []; }
}
export function updateWatch(key: string, title: string, patch: Partial<Omit<WatchEntry,'key'|'path'|'title'|'updatedAt'>>) {
  const path = watchPath(key); if (!path) return false;
  try { const all = readWatch(); const previous = all.find(x => x.key === key); const entry = {...previous,...patch,key,title,path,updatedAt:Date.now()}; localStorage.setItem(WATCH_STORAGE, JSON.stringify([entry,...all.filter(x=>x.key!==key)].slice(0,200))); window.dispatchEvent(new Event('reel-watch-change')); return true; } catch { return false; }
}
export function removeWatch(key: string) { try { localStorage.setItem(WATCH_STORAGE,JSON.stringify(readWatch().filter(x=>x.key!==key))); window.dispatchEvent(new Event('reel-watch-change')); } catch {} }
