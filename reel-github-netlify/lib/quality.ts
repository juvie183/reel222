export type Resolution = { width: number; height: number };
export const PLAYER_SANDBOX = 'allow-scripts allow-same-origin allow-presentation';
export function resolutionLabel(width: number, height: number) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return 'Resolution not measured';
  return `${width} × ${height} pixels${height >= 2160 ? ' · 2160p or higher' : height >= 1080 ? ' · 1080p or higher' : height >= 720 ? ' · HD' : ''}`;
}
export function bestLevel(levels: { height: number; width: number; bitrate: number }[]) {
  return levels.reduce((best, level, i) => best < 0 || level.height > levels[best].height || (level.height === levels[best].height && (level.width > levels[best].width || (level.width === levels[best].width && level.bitrate > levels[best].bitrate))) ? i : best, -1);
}
