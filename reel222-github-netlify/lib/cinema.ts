export type VoiceCommand = 'play'|'pause'|'mute'|'unmute'|'forward'|'back'|'exit'|'nova'|'cast'|'intro';
export function voiceCommand(text:string):VoiceCommand|null {
 const phrase=text.toLowerCase().trim().replace(/[.!?,]+$/g,'').replace(/^reel\s*[, ]\s*/,'').trim();
 const commands:Record<string,VoiceCommand>={'continue':'play','resume':'play','play':'play','pause':'pause','stop':'pause','mute':'mute','unmute':'unmute','skip forward':'forward','go back':'back','exit fullscreen':'exit','nova':'nova','show cast':'cast','skip intro':'intro'};
 return Object.prototype.hasOwnProperty.call(commands,phrase)?commands[phrase]:null;
}
export type Cue={start:number;end:number;text:string};
function stamp(value:string):number {
 const m=/^(?:(\d+):)?(\d{2}):(\d{2})[.,](\d{3})$/.exec(value);
 return m ? Number(m[1]||0)*3600+Number(m[2])*60+Number(m[3])+Number(m[4])/1000 : NaN;
}
export function parseCaptions(raw:string):Cue[] {
 return raw.replace(/^\uFEFF/,'').replace(/\r/g,'').split(/\n\s*\n/).flatMap(block=>{
  const lines=block.split('\n'); const idx=lines.findIndex(line=>line.includes('-->'));
  if(idx<0||/^\s*(NOTE|STYLE|REGION)\b/.test(lines[0]))return [];
  const m=/^\s*(\S+)\s+-->\s+(\S+)/.exec(lines[idx]); if(!m)return [];
  const start=stamp(m[1]),end=stamp(m[2]); const text=lines.slice(idx+1).join(' ').replace(/<[^>]*>/g,'').trim();
  return Number.isFinite(start)&&Number.isFinite(end)&&start>=0&&end>=start&&text?[{start,end,text}]:[];
 }).sort((a,b)=>a.start-b.start);
}
export function recapContext(cues:Cue[],seconds:number,notes:string):string {
 const watched=cues.filter(c=>c.end<=seconds).map(c=>c.text).join('\n').slice(-2600);
 return watched ? `Dialogue excerpts from completed subtitles only, up to the pause position:\n${watched}` : notes.trim().slice(0,2600);
}
