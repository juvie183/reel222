import "server-only";

const region = (process.env.DEFAULT_REGION || "US").toUpperCase();
export const DEFAULT_REGION = /^[A-Z]{2}$/.test(region) ? region : "US";

export function resolveRegion(value?: string | string[]) {
  const region = (Array.isArray(value) ? value[0] : value)?.toUpperCase();
  return region && /^[A-Z]{2}$/.test(region) ? region : DEFAULT_REGION;
}
