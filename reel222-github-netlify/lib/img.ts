const CDN = "https://image.tmdb.org/t/p";
export const img = (path: string | null | undefined, size: string) =>
  path ? `${CDN}/${size}${path}` : null;

export const poster = (p?: string | null) => img(p, "w500");
export const backdrop = (p?: string | null) => img(p, "w1280");
export const profile = (p?: string | null) => img(p, "w185");
export const still = (p?: string | null) => img(p, "w300");
export const logo = (p?: string | null) => img(p, "w45");
