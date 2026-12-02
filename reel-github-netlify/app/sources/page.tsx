import { embedProviders } from '@/lib/embed-providers';
export const metadata = { title: 'Playback providers' };
export default function SourcesPage() {
  const configured = embedProviders.filter(p => p.enabled && (p.movie || p.tv));
  return <main className="shell sources-page"><div className="page-head"><h1>Playback providers</h1><p>{configured.length} configured services · playback not verified</p></div>
    <p className="overview">Select a source on a movie or episode page. Players load only after selection. Edit config/embed-providers.json to disable templates. Hide failed sources for individual titles using the player controls.</p>
    <div className="source-grid">{configured.map(p => <article className="source-review" key={p.id}><h2>{p.name}</h2><div className="muted">{[p.movie && 'Movies', p.tv && 'Episodes'].filter(Boolean).join(' · ')}</div><p>External player; actual playback unverified.</p><span className="pill">Configured</span></article>)}</div>
    <p className="note">External playback iframes block pop-ups and top-level redirects; some providers may reject the sandbox, and in-frame advertisements may remain. Only use authorized content from trusted providers. Official regional viewing options remain available via JustWatch and TMDB.</p></main>;
}
