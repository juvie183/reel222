'use client';
import {useEffect,useRef,useState} from 'react';
import NovaAvatar from './NovaAvatar';
const recapCache=new Map<string,string>();
export default function PauseRecap({title,position,context,automatic,onResume,onDismiss}:{title:string;position:string;context:string;automatic:boolean;onResume:()=>void;onDismiss:()=>void}){
 const [answer,setAnswer]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 const controller=useRef<AbortController|null>(null);
 const key=title+'\n'+context;
 async function recap(){if(!context.trim()||controller.current)return;const cached=recapCache.get(key);if(cached){setAnswer(cached);return;}
  const abort=new AbortController();controller.current=abort;setBusy(true);setMessage('');setAnswer('');
  const timer=setTimeout(()=>abort.abort(),45000);
  try{const res=await fetch('/api/assistant',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:'Give a very short recap based only on these completed watch notes or dialogue excerpts. No spoilers or additional events.',recap:{title,notes:context}}),signal:abort.signal});const data=await res.json();if(!res.ok||typeof data.answer!=='string')throw new Error(data.error||'Recap unavailable.');if(!abort.signal.aborted){if(recapCache.size>=20)recapCache.delete(recapCache.keys().next().value!);recapCache.set(key,data.answer);setAnswer(data.answer);}}
  catch(e){if(controller.current===abort)setMessage(abort.signal.aborted?'Recap request timed out.':e instanceof Error?e.message:'Recap unavailable.');}
  finally{clearTimeout(timer);if(controller.current===abort){controller.current=null;setBusy(false);}}
 }
 useEffect(()=>{setAnswer('');setMessage('');setBusy(false);if(automatic&&context.trim())void recap();return()=>{controller.current?.abort();controller.current=null;};},[key,automatic]);
 return <div className="cinema-pause" role="region" aria-label="Paused movie recap"><div className="cinema-pause-head"><span>✦ NOVA AI · PAUSED</span><button type="button" onClick={onDismiss} aria-label="Dismiss recap">✕</button></div><div className="nova-pause-identity"><NovaAvatar active={busy}/><div><div className="nova-kicker">NOVA / PAUSE RECAP</div><strong>{title}</strong><div className="note">Paused at {position}</div></div></div><p>{answer||(!context?'No watched dialogue or notes available yet. Your position is saved.':busy?'Preparing a short recap…':'Get a recap based on your saved notes or completed subtitle cues.')}</p>{message&&<p role="status">{message}</p>}<div className="cinema-pause-actions"><button type="button" onClick={onResume}>▶ Continue</button>{context&&!answer&&<button type="button" onClick={()=>void recap()} disabled={busy}>{busy?'Summarizing…':'AI recap'}</button>}</div></div>;
}
