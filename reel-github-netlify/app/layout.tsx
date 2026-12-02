import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { WatchWelcome } from "@/components/WatchPlanner";
import SearchBox from "@/components/SearchBox";
import BigScreen from "@/components/BigScreen";

export const metadata: Metadata = {
  title: { default: "Reel — discover movies & series", template: "%s · Reel" },
  description: "Browse and filter movies and TV series, and find where to stream them.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <div className="shell masthead">
            <Link href="/" className="logo" aria-label="Reel home"><span className="brand-symbol" aria-hidden="true">▶</span><span>RE<span className="brand-yellow">EL</span></span></Link>
            <span className="brand-subtitle">Movies &amp; TV Series</span>
            <BigScreen />
            <Link href="/about" className="masthead-about">About REEL</Link>
          </div>
          <div className="navigation-strip"><div className="shell topbar-inner">
            <details className="browse-menu"><summary>☰ Browse</summary><div className="browse-dropdown">
              <Link href="/">All titles</Link><Link href="/?type=movie">Movies</Link><Link href="/?type=tv">TV Series</Link><Link href="/?type=movie&sort=newest">New movies</Link><Link href="/?type=tv&sort=newest">New series</Link><Link href="/?sort=rating">Top rated</Link><Link href="/assistant">REEL AI</Link><Link href="/planner">Watch planner</Link>
            </div></details>
            <nav className="topnav" aria-label="Main navigation"><Link href="/">Home</Link><Link href="/?type=movie">Movies</Link><Link href="/?type=tv">Series</Link><Link href="/?sort=newest">New</Link><Link href="/?sort=rating">Top rated</Link></nav>
            <SearchBox />
            <Link className="nav-other nav-ai" href="/assistant">✦ REEL AI</Link><Link className="nav-other" href="/sources">Sources</Link>
          </div></div>
        </header>

        <WatchWelcome />
        {children}

        <footer className="footer">
          This product uses the TMDB API but is not endorsed or certified by TMDB.
          <p>Streaming availability data is provided by <a href="https://www.justwatch.com/">JustWatch</a>. <Link className="provider-link" href="/about">About & credits</Link></p>
        </footer>
      </body>
    </html>
  );
}
