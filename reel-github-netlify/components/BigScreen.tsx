'use client';
import { useEffect, useState } from 'react';

const KEY = 'reel.big-screen';
export default function BigScreen() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    let stored = false;
    try { stored = localStorage.getItem(KEY) === 'true'; } catch {}
    const requested = new URLSearchParams(window.location.search).get('bigscreen');
    const next = requested === '1' ? true : requested === '0' ? false : stored;
    setEnabled(next);
    document.body.dataset.bigScreen = String(next);
    try { localStorage.setItem(KEY, String(next)); } catch {}
    if (requested === '1' || requested === '0') {
      const url = new URL(window.location.href); url.searchParams.delete('bigscreen');
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
    }
  }, []);
  function toggle() {
    const next = !enabled;
    setEnabled(next);
    document.body.dataset.bigScreen = String(next);
    try { localStorage.setItem(KEY, String(next)); } catch {}
  }
  return <div className="big-screen-nav"><button type="button" className="big-screen-toggle" aria-pressed={enabled} onClick={toggle}>{enabled ? 'Exit TV mode' : '▣ TV mode'}</button><a href="/big-screen" className="big-screen-help">Connect TV</a></div>;
}
