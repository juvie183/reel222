import 'server-only';
import { getEmbedSources, type EmbedTarget } from './embed-providers';
import { getLicensedSources } from './licensed-sources';
export function getPlaybackSources(target: EmbedTarget) {
  const seenIds = new Set<string>();
  const seenUrls = new Set<string>();
  return [...getLicensedSources(target), ...getEmbedSources(target)].filter(source => {
    if (seenIds.has(source.id) || seenUrls.has(source.url)) return false;
    seenIds.add(source.id); seenUrls.add(source.url); return true;
  });
}
