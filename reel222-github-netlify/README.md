# REEL v1.7 — protected player, quality controls, Gemini AI and watch planner

A black-and-yellow, dense movie and series catalogue inspired by the supplied WatchSoMuch reference. The live reference route could not be accessed; the design is reconstructed from archived screenshots and published descriptions, not a pixel-identical copy. REEL branding, TMDB and JustWatch credits, and existing provider configuration are retained. No subscriptions, upgrades, payments or advertisements were added. Movie/series labels are real metadata, not unverified WebRip/4K/audio/source claims. No new streaming endpoints were added. See v1.6 changes below.

New features: compact navigation with Browse menu and search, top movie/series shelf, recent-release catalogue, grid/list switch, additional origin-country filtering, and responsive detail styling. Latest sorting excludes future dates. Original streaming availability region remains configurable.


A Next.js App Router project with TMDB discovery, movie and TV details, people, search, cast, trailers, seasons and episodes, and regional streaming availability. Dark responsive UI. Reel links to legal viewing options; it does not host films or episodes.

## Quick start (Windows, macOS, Linux)

1. Install Node.js 22 LTS (Node >=20.9 is required) from https://nodejs.org/.
2. Extract this ZIP. Open a terminal in the `reel` folder (where `package.json` is located).
3. Run:

```sh
npm install
npm run dev
```

4. Open http://localhost:3000.

Your TMDB v3 API key has already been placed in `.env.local`. TMDB needs no additional configuration unless the key is invalid or revoked. Gemini requires its own API key (see below). Hidden files may not appear in Finder or Explorer. Do not share or upload the private ZIP or `.env.local` publicly; rotate the key because it was shared in a conversation. For a new key, replace `TMDB_API_KEY` in `.env.local`, then restart the server. `.gitignore` excludes credentials. `OMDB_API_KEY` is optional for movie IMDb scores; leave blank if you do not have one. `DEFAULT_REGION=US` preserves the original default; change to `SA`, `GB`, etc. to customize it.

## Production

```sh
npm run typecheck
npm run build
npm start
```

For hosting (e.g. Vercel), import the project and set `TMDB_API_KEY`, `OMDB_API_KEY` (optional), and `DEFAULT_REGION` in the host's environment settings. Do not commit the local key. This app needs a Node.js server; it is not a static HTML website.

## Notes

- Updated to Next.js 16 and React 19; asynchronous route params are awaited. Dependency ranges allow compatible security patches at install time. The first `npm install` creates a lockfile; commit that lockfile for repeatable deployments.
- In All mode, discovery combines the corresponding movie and TV pages; sorting applies within each combined page, not globally across the two TMDB catalogs. Use Movies or Series for a single globally API-sorted list.
- TMDB and JustWatch attribution is in the footer, About & credits page and watch-provider component. Check TMDB's license terms before commercial use: https://developer.themoviedb.org/docs/faq.
- TMDB links show where to watch, not direct playback links. Streaming availability can change.
- Installation and live TMDB access require internet. All 25 TypeScript source files passed syntax and local import checks, and mock-data query/pagination tests passed; the environment could not reach the npm registry, so full dependency installation, framework type-check, production build and live API requests have not been verified.

## Playback configuration (retained from v1.2)

Movie pages and selected episodes show a source picker with automatically generated external embed URLs. The provider configuration is in `config/embed-providers.json`. Eleven configured entries have movie and episode URL templates. Removed Videm and VidStorm (missing templates), MultiEmbed VIP (same service as SuperEmbed), Gomo (old secondary reference, no current verification), and 2Embed (security warnings). These removals do not establish that those services are offline. No live streams or production build have been tested. External playback iframes are sandboxed in v1.6 to block new windows and top-level navigation. External sites can change, collect data, or serve ads. Use only content you have rights to access.

To update a provider, edit its `movie` or `tv` HTTPS template and set `enabled` to `true`. Supported placeholders: `{tmdbId}`, `{imdbId}` (movie pages only), `{season}`, `{episode}`. A null template or missing ID makes the source unavailable for that title. To disable a provider, set `enabled` to `false`. Restart or rebuild after changes. Reference links for each configured format are included in the JSON. No server-side requests are made to these providers.

### Add a licensed movie or episode

Edit `config/licensed-sources.json` (restart the dev server or rebuild for deployment). This is an operator-managed configuration file, not a public upload endpoint. Only HTTPS origins explicitly allowed in this file can be used. Use the exact URL for a title that you are permitted to distribute; do not use ID-based mass-aggregation templates. For example, this hypothetical configuration illustrates the format; replace the example URL, origin, ID and rights note with verified values:

```json
{
  "allowedOrigins": ["https://media.example.com"],
  "sources": [
    {"id":"movie-main","provider":"custom","media":"movie","tmdbId":123,"kind":"video","url":"https://media.example.com/licensed-film.mp4","authorized":true,"rightsNote":"Your distribution license reference"},
    {"id":"episode-main","provider":"custom","media":"tv","tmdbId":456,"season":1,"episode":2,"kind":"embed","url":"https://media.example.com/approved-episode-player","authorized":true,"rightsNote":"Your distribution license reference"}
  ]
}
```

Additional entries for the same title appear as selectable sources. `kind: video` uses the browser's native video player (browser-supported files, e.g. MP4); `kind: embed` uses a sandboxed iframe. New windows and top-level navigation are restricted; in-frame ads, navigation and tracking may remain. Only allow independent, trusted origins; do not authorize the Reel application's own origin. External sites may refuse embedding, and an iframe load event cannot prove that a video plays. The configuration is bundled on the server, but selected URLs are necessarily sent to viewers: do not put secret keys or long-lived credentials in URLs. The `authorized` and `rightsNote` fields are operator attestations, not license verification.

Provider IDs are listed in `lib/source-registry.ts`; the historical registry lists 16 names for operator configuration compatibility, but Videm is deliberately blocked. The active provider directory lists only the 11 configured entries. Approved provider-specific URLs may be entered using the same per-title schema. The original TMDB API key and regional JustWatch results are unchanged.

### Research and verification

Reviewed provider documentation or secondary references for the 16 requested names on 2026-12-01. Public documentation was found for SuperEmbed/MultiEmbed, VidSrc, VidLink, VidFast, VidCore, AutoEmbed, EmbedMaster, VidAPI, CineSrc, VidNest and XXIKU; 2Embed, Gomo.to and VidStorm had secondary references rather than established current operator documentation. Recent Gridinsoft reports flag Videm. Documentation is not proof of availability, safety or rights. No full movie streams were tested.

Run `npm run test:sources` after installing dependencies. Source validation tests cover allowlisted origins, per-title and episode matching, required rights attestation, rejected URL schemes, duplicate IDs, reserved IDs and blocked Videm. Live playback, full Next.js build and dependency-backed type checking are not verified in the offline build environment.

## REEL 1.4 player upgrade

- Responsive playback workspace with artwork, source sidebar, theater mode, fullscreen and reload/close controls.
- Last-selected source is remembered locally. Nothing embeds until the viewer clicks a source or play button.
- Loading, slow-load, and video-error messages. An iframe load event is not evidence that a stream works.
- Direct video files use browser-native play/pause, seeking, volume, captions when available, and fullscreen. Local resume positions are saved for finite-duration direct videos; browser/codec support varies. The site cannot read progress, quality or subtitles from third-party cross-origin iframes.
- Season and episode navigation includes previous/next and numbered episode buttons.
- Historical v1.4 behavior: playback iframes were sandboxed. Superseded by v1.5 below. Use authorized playback sources only.
- No new npm dependencies. Browser playback and production build still need local verification.

## REEL 1.5 player cleanup (historical; sandbox removal superseded by 1.6)

- Removed sandbox from external playback frames at the operator's request. YouTube trailer sandbox remains unchanged. This may resolve provider-side sandbox messages, but provider restrictions, browser policies and network outages may still block playback. Unsandboxed frames increase risk of pop-ups and redirects; do not trust unknown content.
- Removed incomplete, redundant and higher-risk entries from the default provider list; no replacements guessed.
- Hide a failed source for the current movie or episode; restore hidden sources from the sidebar. Preferences are stored locally on your browser. A loaded iframe is not proof of working video.
- Deduplicate source URLs and IDs; prioritize operator-approved sources, preserve progress before switching, and link series pages directly to episode selection.
- Live playback and full dependency-backed production build are unverified; npm DNS is unavailable in the build environment.

## REEL 1.6 — pop-up protection, true resolution and AI

- External playback frames use `sandbox="allow-scripts allow-same-origin allow-presentation"`. No pop-up or top-level navigation permission is granted. This relies on browser enforcement and independent cross-origin providers. Never configure your own application's origin as an embed. Ads and navigation within an iframe may still occur; providers that reject sandboxed playback must be skipped or hidden, not opened unprotected.
- Direct video sources report the browser's intrinsic decoded frame dimensions (`videoWidth`, `videoHeight`), including changes during playback. This measures frame size, not original master quality, bitrate fidelity or upscaling. Cross-origin embeds are always marked unverified, never claimed to be 1080p.
- Direct HLS playlists (.m3u8 or `"format":"hls"` on an authorized `kind: video` entry) use hls.js when supported. Highest advertised rendition is selected by default; manual choices and adaptive Auto mode are available. Highest quality can cause buffering; select Auto if needed. Native HLS fallback may not expose rendition selection. HLS origins must support browser requests and CORS where required. No HLS extraction or iframe stream inspection is performed. The existing approved source configuration is empty, so these native quality controls require an authorized direct source to be added.
- Gemini assistant: open `.env.local`, set `GEMINI_API_KEY` to your own key (obtain it from https://aistudio.google.com/apikey), and restart the server. The default `GEMINI_MODEL=gemini-3.8-flash` is configurable; choose a model enabled for your account. Visit `/assistant` or click REEL AI. Gemini receives your question and optional public TMDB search/trending context, not your API keys or playback URLs. AI answers are plain text and may be inaccurate. The TMDB result links are context, not necessarily the model's recommendations.
- The AI endpoint is intended for private local use; run `npm run dev -- --hostname 127.0.0.1` for a loopback-only development server. It has basic request-size, origin and per-process rate limits, not real authentication. Before exposing it to other users, implement authentication, shared rate limiting and spending caps; only then consider `GEMINI_ALLOW_REMOTE=true` and `REEL_APP_ORIGIN` set to your exact site origin. Keep all credentials server-side. Google API access may incur charges.
- Validation: 14 automated configuration/quality tests passed; source syntax checks performed. No live provider, Gemini, dependency-backed build or browser playback validation was performed. The Gemini key has not been supplied and remains blank. No promise of universal 1080p or popup-free in-frame content.

## REEL 1.7 — watch planner and saved progress

- The welcome banner asks when you would like to watch. Browse any movie or episode, open the player’s **Watch later, resume & Gemini recap** panel, and choose a date/time. The planner is at `/planner`. Reminders appear on the site while it is open or on your next visit. They do not run while your browser is closed, start videos automatically, or send external notifications. Times use your browser timezone.
- Direct video sources save position approximately every five seconds, on pause/close and pagehide. Selecting the same source again seeks to its saved timestamp when metadata loads. Different cuts may not match; bookmarks for external frames are manual and must be sought using the provider controls. Watch history, notes and schedules are local to this browser, not synced.
- Gemini recaps summarize your manually entered notes only. REEL cannot inspect external videos or reliably infer what happened at a particular timestamp from TMDB metadata. Your notes and title are sent to Gemini only when you request a recap. Use the separate AI assistant for personalized schedule suggestions and recommendations. Apply schedules in the planner.
- Earlier releases offered a direct-only mode. As of 2.2 the source list is always visible; local or authorized direct videos remain an alternative to external frames. Trailer frames remain sandboxed. HLS selects the highest available rendition by default; actual decoded dimensions appear when the browser provides them. External iframe quality cannot be checked or forced.
- The Gemini key is blank. Get your key at https://aistudio.google.com/apikey and set `GEMINI_API_KEY` in `.env.local`; restart. Never add it to client-side code or share your private ZIP. No new provider URLs were added.
- Tests: `npm run test:sources` and `npm run test:watch`. Live Gemini requests, external streaming playback and full production builds require network access and dependencies; they have not been verified here.

## v1.8 — TV and home-network startup

On Windows, extract the whole project and double-click `START-REEL-TV.bat`. It installs dependencies if needed, builds REEL and starts it on all IPv4 interfaces on port 3000. Alternatively run `npm install`, `npm run build`, and `npm run tv`. For development use `npm run tv:dev`. The launcher prints private LAN URLs and passes the exact private IP addresses to Next's development origin configuration. Use the URL belonging to your real Wi-Fi or Ethernet adapter, not a VPN/virtual adapter. Keep the server running and your computer awake. Do not forward port 3000 to the internet. Allow Node.js on trusted private networks only; do not disable the firewall.

On the TV, enter `http://YOUR-COMPUTER-IP:3000/tv-check.html` (not localhost and not HTTPS). This static page has no dependencies on TMDB, Gemini or video sources. If it works, open the REEL home link. If it fails, try the same address from a phone on the same Wi-Fi, with mobile data off. Check guest Wi-Fi/client isolation, firewall, and the server terminal. If the test page works but REEL does not, the TV's older browser may not support Next.js 16 (Chrome 111+/Safari 16.4+ are among its official targets). Use casting, HDMI or a newer streaming device if necessary. The basic module check does not establish full compatibility. If only playback fails, the third-party embed, sandbox policy, or browser media support may be the cause. No player protections or Gemini remote access settings were relaxed.

`npm run test:lan` checks the launcher address filtering and diagnostic page. These are local checks, not a TV compatibility or network certification. Full Next.js builds and device testing require your installed dependencies and actual home network.

## v1.9 — Big-screen mirroring (recommended for LG)

Extract the entire archive. Double-click `START-REEL-MIRROR.bat` on Windows. It installs dependencies if needed, starts the local development server on 127.0.0.1:3000, and opens REEL with its big-screen layout when the diagnostic page responds. Close any old server on port 3000 before starting. You can also run `npm install` and `npm run mirror`. Keep the computer and terminal running. The screen-sharing launcher does not expose REEL to the home network; the previous LAN launcher remains available separately. If the browser fails to open, visit http://localhost:3000/?bigscreen=1 manually. Using localhost preserves history already stored under that address in the same browser; 127.0.0.1 is a fallback but has separate browser storage.

Press Win+K on the PC, select your LG TV (enable Screen Share if necessary), and accept the request. Press Win+P > Duplicate if needed. Both devices must support Miracast. HDMI is the fallback: connect the cable, select the TV input and choose the appropriate projection mode. On Mac, use compatible AirPlay or HDMI. Use the player’s Fullscreen control and select the TV as audio output if needed. The TV mode switch and Connect TV help are in the masthead. TV mode is remembered in the current browser; it does not initiate an OS-level connection or change media resolution. Some protected content may not mirror. No media capture, relaying, or DRM bypass is implemented. Existing playback sandbox and Gemini settings remain unchanged. No physical TV or Windows wireless display testing was performed in the build environment.

## REEL 2.0 — Clean Cinema, voice and pause recaps

- Historical change: 2.0 defaulted to direct-only playback. Version 2.2 removes that filter and ignores the old saved clean-mode preference. Pop-up/top-navigation sandbox protection remains enabled. No guarantee of third-party ad removal.
- The licensed-source configuration starts empty. To try native playback immediately, open a movie/episode and choose **Open your own movie file** in the source sidebar. The file is opened locally through an object URL, not uploaded. Browser codec support varies; use a matching file you are authorized to watch. Alternatively configure licensed direct HTTPS video sources as described above.
- Use REEL's **Fullscreen** button (not the browser-native video fullscreen button) for the player-only view. Controls disappear during direct playback after 2.5 seconds of inactivity and reappear on movement or focus. Native fullscreen is requested first; fallback fills the browser viewport (F11 can hide desktop browser chrome). Esc exits native fullscreen or the fallback when the parent page has focus; the top-right Exit fullscreen button also works. External players control their own buttons. Native video fullscreen on some browsers cannot show REEL overlays.
- Before watching, select a direct video source, click **Enable voice commands**, and grant microphone access. Say “continue”, “pause”, “mute”, “unmute”, “skip forward”, “go back” or “exit fullscreen”; optional “REEL” prefix. Recognition is browser-dependent (try desktop Chrome), can send audio to the browser vendor, and may end on its own. Turn it off anytime; source changes stop listening. No microphone is started automatically. Voice cannot control embedded players.
- On pause, a small overlay shows the position and offers Continue and AI recap. Enable automatic Gemini recap if you want completed subtitle excerpts or saved notes sent to Google on pause. The optional SRT/VTT file must match the exact movie/episode; only cues ending before the current position are included (recent excerpts capped at 2600 characters). If no captions or notes are available, the card shows position only. The AI does not watch the video and cannot guarantee a complete or spoiler-free recap if the supplied notes/subtitles contain spoilers or are out of sync. A configured, supported Gemini model and API key are required. The existing local-only API restriction stays enabled.
- Use START-REEL-MIRROR.bat and Windows+K for LG screen mirroring, or HDMI. No TV browser required. Direct video, microphone and actual fullscreen have not been tested on your physical TV.
- Run npm run test:cinema for voice parsing and caption boundary tests. All tests are logic tests; full production build and live APIs/playback are not verified here.

## REEL 2.1 — NOVA cinema intelligence

Start with `START-REEL-MIRROR.bat` on Windows, or run `npm install` and `npm run dev`. Open a movie/episode and select a local video file or authorized direct MP4/HLS source. The player-only overlay works in fullscreen and mirrors to LG via Windows + K. Third-party iframes are not controllable by these features. As of 2.2, external sources and trailers remain selectable by default; the licensed direct-source list may be empty until you configure it.

- **NOVA AI:** Click the turquoise NOVA button inside the player (or say “NOVA” after enabling voice commands). The player pauses and displays an animated robot/orbit interface. Ask about completed subtitle dialogue, request a short recap, explain a scene, or find explicitly mentioned clues. The Speak answer button uses your browser's text-to-speech voice. Answers depend on your input; NOVA does not inspect video or identify faces. Saved notes may contain spoilers if you wrote them after the current position.
- **Cast:** Click Cast (or say “show cast”) to search TMDB's credited fictional character and actor names and open animated character cards. This is catalogue lookup, not automatic recognition of whoever is currently on screen. Credits can themselves contain spoilers. TV uses episode credits when available.
- **Intro:** Pause at the start/end of the actual opening sequence and use the current-position buttons, or enter the known mm:ss times. Save the markers and enable automatic skipping. Markers are stored in this browser per title and video source, not guessed by AI. Automatic skipping happens once when playback enters the saved range; a manual Skip intro button or voice command is also available. Do not reuse markers for different edits of the same video.
- **Arabic subtitles:** Load the matching SRT/VTT file under the player, then choose CC / عربي → العربية and continue. Only currently active subtitle cues appear. The player requests small upcoming text batches from Gemini, caches them in session memory, and shows original text when translations are pending. No speech-to-text or video upload is performed. If a request fails, reopen the subtitle panel and retry. Translation is optional, may be delayed, and may consume API quota/cost. No Gemini key is exposed to the browser.
- **Voice:** The existing optional microphone setting supports Continue, Pause, Mute, Unmute, Skip forward, Go back, Exit fullscreen, NOVA, Show cast, and Skip intro. Speech recognition availability depends on the browser. Speech synthesis is opt-in via the Speak answer button; voices vary with installed browser/OS voices.

Set `GEMINI_API_KEY` in `.env.local` and restart. `GEMINI_MODEL` must be supported by your account; the existing model setting was preserved. The same local-only access checks and shared 8-request/minute in-process rate limit apply to the assistant, recaps and subtitle translation. Do not enable public remote access without authentication and durable rate limiting. TMDB and Gemini keys remain server-side; do not publish the ZIP with secrets. No subscriptions were added.

Run `npm run test:intelligence` for marker, catalogue and subtitle validation tests. Full dependency installation, production builds, Gemini calls, physical TV playback and browser interaction are not verified in the packaging environment.

## REEL 2.2 — source visibility fix

All previously configured movie and episode sources are visible by default. The old direct-only preference is no longer read, even in browsers where it was saved. The source list still respects intentionally hidden entries; Restore hidden sources brings them back. No provider URLs were added or removed. Local video selection and NOVA direct-video features remain available. External frames still load only after selection and use the existing sandbox that prevents pop-up windows and top-level navigation. Ads rendered inside a third-party frame cannot be selectively removed by REEL; some providers may refuse protected playback. No live source validation or ad-free guarantee. Run `npm run test:player` to check the source visibility regression and sandbox integration.
