'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Hls from 'hls.js';
import WatchTools from './WatchTools';
import { updateWatch, readWatch } from '@/lib/watch-plan';
import { PLAYER_SANDBOX, bestLevel, resolutionLabel, type Resolution } from '@/lib/quality';
import type { Source } from '@/lib/source-validation';
import { parseCaptions, recapContext, type Cue, type VoiceCommand } from '@/lib/cinema';
import { usePlayerVoice } from './usePlayerVoice';
import PauseRecap from './PauseRecap';
import CinemaIntelligence from './CinemaIntelligence';
import type { CastCard } from '@/lib/cinema-intelligence';

type Props = { title: string; sources: Source[]; trailerKey?: string; artwork?: string | null; mediaKey?: string; cast?: CastCard[] };
type Status = 'loading' | 'frame' | 'ready' | 'buffering' | 'slow' | 'error';
const preferenceKey = 'reel.player.source';
function readLocal(key: string) { try { return localStorage.getItem(key); } catch { return null; } }
function writeLocal(key: string, value: string) { try { localStorage.setItem(key, value); } catch {} }
function clock(seconds: number) { const n = Math.max(0, Math.floor(seconds)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; }

export default function MediaPlayer({ title, sources, trailerKey, artwork, mediaKey, cast = [] }: Props) {
  const trailer = trailerKey && /^[A-Za-z0-9_-]{11}$/.test(trailerKey) ? trailerKey : undefined;
  const [selected, setSelected] = useState<string | null>(null);
  const [preferred, setPreferred] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [status, setStatus] = useState<Status>('loading');
  const [theater, setTheater] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [viewportFull, setViewportFull] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [paused, setPaused] = useState(true);
  const [playTime,setPlayTime]=useState(0);
  const [novaCommand,setNovaCommand]=useState<{action:'nova'|'cast'|'intro';sequence:number}|null>(null);
  const companionPausing=useRef(false);
  const [pauseCard, setPauseCard] = useState<{position:string;context:string}|null>(null);
  const [autoRecap, setAutoRecap] = useState(false);
  const [cues, setCues] = useState<Cue[]>([]);
  const [captionNotice, setCaptionNotice] = useState('');
  const idleTimer = useRef<ReturnType<typeof setTimeout>|null>(null);
  const hasPlayed = useRef(false);
  const captionLoad = useRef(0);
  const [notice, setNotice] = useState('');
  const [resume, setResume] = useState(0);
  const [dimensions, setDimensions] = useState<Resolution | null>(null);
  const [levels, setLevels] = useState<{ index: number; label: string }[]>([]);
  const [quality, setQuality] = useState('highest');
  const hls = useRef<Hls | null>(null);
  const [localVideo,setLocalVideo]=useState<Source|null>(null);
  const [hidden, setHidden] = useState<string[]>([]);
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const lastSaved = useRef(-10);
  const visible = [...(localVideo?[localVideo]:[]),...sources].filter(s => !hidden.includes(s.id));
  const source = visible.find(s => s.id === selected);
  useEffect(()=>()=>{if(localVideo)URL.revokeObjectURL(localVideo.url);},[localVideo]);
  const isTrailer = selected === '__trailer' && !!trailer;
  const availableTrailer = trailer;
  const active = !!source || isTrailer;
  const best = visible.find(s => s.id === preferred) ?? visible.find(s => s.kind === 'video') ?? visible[0];
  const storageKey = source?.kind === 'video' && mediaKey ? `reel.progress.${mediaKey}.${source.id}` : null;

  useEffect(() => { setPreferred(readLocal(preferenceKey)); setAutoRecap(readLocal('reel.player.auto-recap') === 'true'); }, []);
  useEffect(() => {
    setLocalVideo(null); setCues([]); setCaptionNotice(''); captionLoad.current++; setPauseCard(null); hasPlayed.current=false;
    if (!mediaKey) { setHidden([]); return; }
    try { const saved: unknown = JSON.parse(readLocal(`reel.hidden.${mediaKey}`) ?? '[]'); setHidden(Array.isArray(saved) ? saved.filter((x): x is string => typeof x === 'string') : []); } catch { setHidden([]); }
  }, [mediaKey]);
  useEffect(() => {
    const onFull = () => { const full = document.fullscreenElement; setFullscreen(!!full && (full === frame.current || !!frame.current?.contains(full))); };
    document.addEventListener('fullscreenchange', onFull);
    return () => document.removeEventListener('fullscreenchange', onFull);
  }, []);
  useEffect(() => {
    if (!active || (status !== 'loading' && status !== 'buffering')) return;
    const timer = setTimeout(() => setStatus('slow'), 12000);
    return () => clearTimeout(timer);
  }, [active, selected, reload, status]);

  const isHls = source?.kind === 'video' && (source.format === 'hls' || /\.m3u8(?:$|[?#])/i.test(source.url));
  useEffect(() => {
    if (!isHls || !source || !video.current) return;
    const el = video.current;
    if (!Hls.isSupported()) {
      if (el.canPlayType('application/vnd.apple.mpegurl')) el.src = source.url;
      else setStatus('error');
      return () => { el.removeAttribute('src'); el.load(); };
    }
    const engine = new Hls({ capLevelToPlayerSize: false, autoStartLoad: false });
    hls.current = engine;
    engine.on(Hls.Events.MANIFEST_PARSED, () => {
      const options = engine.levels.map((level, index) => ({index, label: `${level.height ? `${level.height}p` : 'Unknown resolution'} · ${Math.round(level.bitrate / 1000)} kbps`}));
      setLevels(options);
      engine.currentLevel = bestLevel(engine.levels);
      engine.startLoad();
    });
    engine.on(Hls.Events.ERROR, (_event, data) => {
      if (data.fatal) { engine.stopLoad(); setStatus('error'); }
    });
    engine.attachMedia(el);
    engine.loadSource(source.url);
    return () => { engine.destroy(); hls.current = null; };
  }, [isHls, source, reload]);
  function changeQuality(value: string) {
    setQuality(value);
    if (hls.current) hls.current.currentLevel = value === 'auto' ? -1 : value === 'highest' ? bestLevel(hls.current.levels) : Number(value);
  }
  function measure() { const el = video.current; if (el && el.videoWidth && el.videoHeight) setDimensions({ width: el.videoWidth, height: el.videoHeight }); }
  function choose(id: string) {
    saveProgress(true); voice.stop(); setPlayTime(0); setNovaCommand(null); companionPausing.current=false; setPauseCard(null); setPaused(true); hasPlayed.current=false;
    setDimensions(null); setLevels([]); setQuality('highest'); setSelected(id); setStatus('loading'); setNotice(''); setResume(0); lastSaved.current = -10; setReload(n => n + 1);
    if (id !== '__trailer') { setPreferred(id); writeLocal(preferenceKey, id); }
  }
  function close() { saveProgress(true); voice.stop(); void exitCinema(); setPauseCard(null);setPaused(true);hasPlayed.current=false; setDimensions(null); setLevels([]); setSelected(null); setNotice(''); setResume(0); setStatus('loading'); }
  function hideSource() {
    if (!source) return;
    const next = [...new Set([...hidden, source.id])];
    setHidden(next);
    if (mediaKey) writeLocal(`reel.hidden.${mediaKey}`, JSON.stringify(next));
    close();
  }
  function restoreSources() { setHidden([]); if (mediaKey) writeLocal(`reel.hidden.${mediaKey}`, '[]'); }
  const cinemaFull = fullscreen || viewportFull;
  function showControls() {
    setControlsVisible(true);
    if(idleTimer.current) clearTimeout(idleTimer.current);
    if((source?.kind==='video' && video.current && !video.current.paused)||(source?.kind==='embed'||isTrailer)) idleTimer.current=setTimeout(()=>setControlsVisible(false),2500);
  }
  useEffect(()=>{showControls();return()=>{if(idleTimer.current)clearTimeout(idleTimer.current);};},[cinemaFull,paused,selected,source?.kind,isTrailer]);
  useEffect(()=>{
    if(!viewportFull)return;
    const previous=document.body.style.overflow;document.body.style.overflow='hidden';
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')setViewportFull(false);};
    window.addEventListener('keydown',escape);return()=>{document.body.style.overflow=previous;window.removeEventListener('keydown',escape);};
  },[viewportFull]);
  async function exitCinema(){
    setViewportFull(false);
    if(document.fullscreenElement && (document.fullscreenElement===frame.current||frame.current?.contains(document.fullscreenElement))) {try{await document.exitFullscreen();}catch{setNotice('Press Esc to leave fullscreen.');}}
  }
  async function toggleFullscreen() {
    if(cinemaFull){await exitCinema();return;}
    try{if(!frame.current?.requestFullscreen)throw new Error('Unavailable');await frame.current.requestFullscreen();}
    catch{setViewportFull(true);setNotice('Using browser-window cinema mode. Press F11 for a full browser screen if needed.');}
  }
  function playVideo(){const el=video.current;if(el)void el.play().catch(()=>setNotice('Playback was blocked. Click the video Play button.'));}
  function onDirectPause(){
    saveProgress(true);setPaused(true);showControls();
    const el=video.current;if(companionPausing.current){companionPausing.current=false;return;}if(!el||!hasPlayed.current||el.ended)return;
    const notes=mediaKey?readWatch().find(x=>x.key===mediaKey)?.notes||'':'';
    setPauseCard({position:clock(el.currentTime),context:recapContext(cues,el.currentTime,notes)});
  }
  function onDirectPlay(){hasPlayed.current=true;setPaused(false);setPauseCard(null);setStatus('ready');setResume(0);showControls();}
  function handleVoice(command:VoiceCommand){const el=video.current;if(!el)return;
    if(command==='play')playVideo();else if(command==='pause')el.pause();else if(command==='mute')el.muted=true;else if(command==='unmute')el.muted=false;
    else if(command==='forward'||command==='back'){if(Number.isFinite(el.duration))el.currentTime=Math.max(0,Math.min(el.duration,el.currentTime+(command==='forward'?10:-10)));}
    else if(command==='exit')void exitCinema();
    else if(command==='nova'||command==='cast'||command==='intro')setNovaCommand(old=>({action:command,sequence:(old?.sequence??0)+1}));
  }
  const voice=usePlayerVoice(source?.kind==='video',handleVoice);
  function openLocalVideo(file:File|undefined){
    if(!file)return;
    const id='local-'+Array.from(`${file.name}:${file.size}:${file.lastModified}`).reduce((hash,c)=>Math.imul(hash^c.charCodeAt(0),16777619),2166136261).toString(36).replace('-','n');
    const url=URL.createObjectURL(file);
    choose(id);setLocalVideo({id,label:'My local video',url,kind:'video'});
    setHidden(old=>old.filter(x=>x!==id));setCues([]);setCaptionNotice('');captionLoad.current++;
  }
  async function loadCaptions(file:File|undefined){
    const load=++captionLoad.current;setCues([]);setCaptionNotice('');
    if(!file)return;if(file.size>2_000_000){setCaptionNotice('Choose an SRT or VTT subtitle file under 2 MB.');return;}
    try{const parsed=parseCaptions(await file.text());if(load!==captionLoad.current)return;setCues(parsed);setCaptionNotice(parsed.length?`${parsed.length} subtitle cues loaded. Only completed dialogue is sent for recaps.`:'No supported subtitle cues found.');}catch{if(load===captionLoad.current)setCaptionNotice('Could not read subtitles.');}
  }
  function saveProgress(force = false) {
    const el = video.current;
    if (!storageKey || !el || !Number.isFinite(el.duration) || !Number.isFinite(el.currentTime)) return;
    const seconds = Math.floor(el.currentTime);
    if (force || Math.abs(seconds - lastSaved.current) >= 5) {
      const saved = el.duration - seconds < 15 ? 0 : seconds;
      writeLocal(storageKey, String(saved)); if (mediaKey) updateWatch(mediaKey,title,{seconds:saved,duration:el.duration,mode:'direct',sourceId:source?.id}); lastSaved.current = seconds;
    }
  }
  useEffect(() => { const save = () => saveProgress(true); window.addEventListener('pagehide',save); return () => window.removeEventListener('pagehide',save); }, [storageKey,mediaKey,title]);
  function onMetadata() {
    measure();
    setStatus('ready');
    const saved = storageKey ? Number(readLocal(storageKey)) : 0;
    if (video.current && Number.isFinite(saved) && saved > 10 && saved < video.current.duration - 15) { video.current.currentTime = saved; setResume(saved); }
  }
  function resumeVideo() { if (video.current) { video.current.currentTime = resume; setResume(0); } }

  return <section id="watch" className={`section media-player player-pro${theater ? ' player-theater' : ''}`} aria-label={`Watch ${title}`}>
    <div className="player-heading"><h2>Watch <span>{title}</span></h2><span className="player-count">{visible.length} configured {visible.length === 1 ? 'source' : 'sources'}</span></div>
    <div className="player-workspace">
      <div className="player-stage">
        <div ref={frame} className={`player-frame${viewportFull ? ' cinema-viewport' : ''}${cinemaFull && !controlsVisible && (!paused || source?.kind==='embed' || isTrailer) ? ' cinema-idle' : ''}`} onPointerMove={showControls} onPointerDown={showControls} onFocusCapture={showControls}>
          {source?.kind === 'video' ? <video ref={video} key={`${source.id}-${reload}`} src={isHls ? undefined : source.url} controls={!cinemaFull || controlsVisible || paused} playsInline onDoubleClick={()=>void toggleFullscreen()} onResize={measure} preload="metadata" onLoadedMetadata={onMetadata} onCanPlay={() => setStatus('ready')} onPlaying={onDirectPlay} onWaiting={() => setStatus('buffering')} onTimeUpdate={() => {saveProgress();if(video.current)setPlayTime(video.current.currentTime);}} onSeeked={()=>{if(video.current)setPlayTime(video.current.currentTime);}} onPause={onDirectPause} onEnded={() => {saveProgress(true);setPaused(true);setPauseCard(null);}} onError={() => setStatus('error')} /> : source ?
            <iframe key={`${source.id}-${reload}`} title={`${title} — ${source.label}`} src={source.url} sandbox={PLAYER_SANDBOX} allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" onLoad={() => setStatus('frame')} onError={() => setStatus('error')} /> : isTrailer ?
            <iframe key={`trailer-${reload}`} title={`${title} — trailer`} src={`https://www.youtube-nocookie.com/embed/${trailer}`} sandbox={PLAYER_SANDBOX} allow="fullscreen; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" onLoad={() => setStatus('frame')} onError={() => setStatus('error')} /> :
            <div className="player-placeholder">
              {artwork && <Image className="player-art" src={artwork} alt="" fill sizes="(max-width: 900px) 100vw, 1000px" />}
              <div className="player-intro">
                {best || availableTrailer ? <button type="button" className="player-play" aria-label={best ? `Load ${best.label}` : 'Watch trailer'} onClick={() => choose(best?.id ?? '__trailer')}>▶</button> : <span className="player-play player-no-source" aria-hidden="true">▷</span>}
                <strong>{best ? 'Ready to watch?' : availableTrailer ? 'Watch the trailer' : 'No playback sources configured'}</strong>
                <span>{best ? `Load ${best.label} or choose a source in the sidebar.` : availableTrailer ? 'Load the official YouTube trailer.' : 'Open your own video file, configure a licensed direct source, or check regional viewing options.'}</span>
              </div>
            </div>}
          {cinemaFull && <button type="button" className="cinema-exit" onClick={()=>void exitCinema()} aria-label="Exit fullscreen">✕ Exit fullscreen</button>}
          {source?.kind==='video' && pauseCard && paused && <PauseRecap title={title} position={pauseCard.position} context={pauseCard.context} automatic={autoRecap} onResume={playVideo} onDismiss={()=>setPauseCard(null)}/>}
          {source?.kind==='video' && <CinemaIntelligence key={`${source.id}-${reload}`} video={video} time={playTime} paused={paused} controls={controlsVisible} title={title} mediaKey={mediaKey} sourceId={source.id} command={novaCommand} cues={cues} cast={cast} onResume={playVideo} onOpen={()=>{setPauseCard(null);companionPausing.current=!!video.current&&!video.current.paused;}}/>}
          {active && status === 'loading' && <div className="player-loading" role="status"><span className="player-spinner" /> Loading player…</div>}
        </div>
        <div className="player-toolbar">
          <div className="player-now"><span className="player-indicator" data-active={active} /> <strong>{source?.label ?? (isTrailer ? 'Trailer' : 'Choose a source')}</strong><span className="player-kind">{source?.kind === 'video' ? 'Native video' : active ? 'Embedded player' : 'Standby'}</span></div>
          <div className="player-actions">
            <button type="button" disabled={!active} onClick={() => selected && choose(selected)}>↻ Reload</button>
            <button type="button" aria-pressed={theater} onClick={() => setTheater(v => !v)}>{theater ? '▣ Standard' : '▣ Theater'}</button>
            <button type="button" onClick={toggleFullscreen}>{cinemaFull ? 'Exit fullscreen' : '⛶ Fullscreen'}</button>
            <button type="button" disabled={!active} onClick={close}>✕ Close</button>
          </div>
        </div>
        {source?.kind==='video' && <div className="cinema-settings">
          <button type="button" aria-pressed={voice.listening} onClick={voice.toggle}>{voice.listening?'● Mic on — turn off':'🎙 Enable voice commands'}</button>
          <label><input type="checkbox" checked={autoRecap} onChange={e=>{setAutoRecap(e.target.checked);writeLocal('reel.player.auto-recap',String(e.target.checked));}}/> Gemini recap automatically on pause</label>
          <label>SRT / VTT for Arabic subtitles, NOVA and recaps (match the exact video) <input type="file" accept=".srt,.vtt" onChange={e=>void loadCaptions(e.target.files?.[0])}/></label>
          <p className="note">Say “continue”, “pause”, “mute”, “unmute”, “skip forward” or “go back”, “NOVA”, “show cast” or “skip intro”. Microphone access is optional; browser speech recognition may process audio online. AI sends completed subtitle excerpts or your saved notes to Gemini, not the movie video.</p>
          {voice.message&&<p role="status">{voice.message}</p>}{captionNotice&&<p role="status">{captionNotice}</p>}
        </div>}
        {source && <div className="quality-panel"><div><strong>Video quality</strong><span>{source.kind === 'embed' ? 'Unverified · external player' : dimensions ? resolutionLabel(dimensions.width, dimensions.height) + ' · measured' : 'Waiting for video metadata'}</span></div>{levels.length > 0 && <label>Quality preference <select value={quality} onChange={e => changeQuality(e.target.value)}><option value="highest">Highest available</option><option value="auto">Auto (less buffering)</option>{levels.map(level => <option key={level.index} value={String(level.index)}>{level.label}</option>)}</select></label>}{source.kind === 'video' && !levels.length && <span>Quality depends on the supplied stream and browser.</span>}</div>}
        <div className="player-feedback" aria-live="polite">
          {notice && <p>{notice}</p>}
          {active && status === 'slow' && <p>Still loading. You can reload or select another source.</p>}
          {active && status === 'buffering' && <p>Buffering video…</p>}
          {active && status === 'error' && <p role="alert">The player reported an error. Try reloading or selecting another source.</p>}
          {source && <button type="button" onClick={hideSource}>Hide this broken source for this title</button>}
          {source?.kind === 'embed' && status === 'frame' && <p>External player loaded. Pop-up and page-redirect protection is active. If the provider rejects this protection or shows ads, choose another source. Playback and quality are not verified.</p>}
          {resume > 0 && <button type="button" onClick={resumeVideo}>Resumed at {clock(resume)}</button>}
          {isTrailer && <a className="provider-link" href={`https://www.youtube.com/watch?v=${trailer}`} target="_blank" rel="noreferrer">Open trailer on YouTube</a>}
        </div>
      </div>
      <aside className="player-source-panel" aria-label="Playback sources">
        <div className="player-source-title"><strong>Playback sources</strong><span>{visible.length} configured</span></div>
        <div className="player-protection" role="note"><strong>Pop-up protection on</strong><span>All configured sources are available unless you hide one. Ads inside external players may still appear.</span></div>
        <label className="cinema-local note">Open your own movie file (stays on this device)<input type="file" accept="video/*,.mkv,.mp4,.webm,.mov" onChange={e=>{openLocalVideo(e.target.files?.[0]);e.target.value='';}}/></label>
        <div className="player-source-list">
          {visible.map((s, i) => <button type="button" key={s.id} className="player-source" aria-pressed={selected === s.id} onClick={() => choose(s.id)}><span className="player-source-number">{String(i + 1).padStart(2, '0')}</span><span className="player-source-name">{s.label}<small>{preferred === s.id ? 'Last used' : s.kind === 'video' ? 'Direct video' : 'External embed'}</small></span><span aria-hidden="true">{selected === s.id ? '●' : '▷'}</span></button>)}
          {availableTrailer && <button type="button" className="player-source" aria-pressed={isTrailer} onClick={() => choose('__trailer')}><span className="player-source-number">▶</span><span className="player-source-name">Trailer<small>YouTube</small></span><span aria-hidden="true">▷</span></button>}
          {!visible.length && !availableTrailer && <p className="note">No visible playback sources. Restore hidden sources below if available, or open your own video file.</p>}
        </div>
        {hidden.length > 0 && <button type="button" className="chip" onClick={restoreSources}>Restore hidden sources ({hidden.length})</button>}
        <p className="note">External embeds are sandboxed to block pop-ups and top-level redirects. Some providers may refuse to play. In-frame ads and redirects are still possible; REEL cannot remove them. Voice and automatic pause recaps work only with direct videos. Source labels do not indicate live availability. Only use trusted, authorized content. <a className="provider-link" href="/sources">Provider settings</a></p>
      </aside>
    </div>
    {mediaKey && <WatchTools mediaKey={mediaKey} title={title} embedded={source?.kind !== 'video'} />}
  </section>;
}
