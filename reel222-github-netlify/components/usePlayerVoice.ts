'use client';
import {useEffect,useRef,useState} from 'react';
import {voiceCommand,type VoiceCommand} from '@/lib/cinema';
type Recognition = {lang:string;continuous:boolean;interimResults:boolean;onresult:((e:{resultIndex:number;results:ArrayLike<{isFinal:boolean;0:{transcript:string}} >})=>void)|null;onerror:((e:{error:string})=>void)|null;onend:(()=>void)|null;start:()=>void;abort:()=>void};
export function usePlayerVoice(enabled:boolean, onCommand:(command:VoiceCommand)=>void){
 const [listening,setListening]=useState(false),[message,setMessage]=useState('');
 const instance=useRef<Recognition|null>(null),handler=useRef(onCommand);
 useEffect(()=>{handler.current=onCommand;},[onCommand]);
 function stop(){const r=instance.current;instance.current=null;if(r){r.onend=null;r.onresult=null;r.onerror=null;try{r.abort();}catch{}}setListening(false);}
 useEffect(()=>{if(!enabled)stop();return ()=>{const r=instance.current;instance.current=null;if(r){r.onresult=null;r.onend=null;r.onerror=null;try{r.abort();}catch{}}};},[enabled]);
 function toggle(){if(instance.current){stop();setMessage('Microphone off.');return;}if(!enabled)return;
  const w=window as unknown as {SpeechRecognition?:new()=>Recognition;webkitSpeechRecognition?:new()=>Recognition};const Constructor=w.SpeechRecognition||w.webkitSpeechRecognition;
  if(!Constructor){setMessage('Voice recognition is unavailable in this browser. Try Chrome on your computer.');return;}
  try{const r=new Constructor();instance.current=r;r.lang='en-US';r.continuous=true;r.interimResults=false;
   r.onresult=e=>{if(instance.current!==r)return;for(let i=e.resultIndex;i<e.results.length;i++){if(!e.results[i].isFinal)continue;const cmd=voiceCommand(e.results[i][0].transcript);if(cmd){handler.current(cmd);setMessage(`Voice command: ${cmd}`);}}};
   r.onerror=e=>{if(instance.current===r){stop();setMessage(`Voice recognition stopped (${e.error}). Enable the microphone to try again.`);}};
   r.onend=()=>{if(instance.current===r){stop();setMessage('Voice session ended. Enable the microphone again to listen.');}};
   r.start();setListening(true);setMessage('Listening for player commands.');
  }catch{stop();setMessage('Could not start the microphone. Check browser permissions.');}
 }
 return {listening,message,toggle,stop};
}
