"use client";
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) { return <main className="shell empty"><h1>Something went wrong</h1><p>Check your connection and TMDB configuration, then try again.</p><button className="chip" onClick={reset}>Try again</button></main>; }
