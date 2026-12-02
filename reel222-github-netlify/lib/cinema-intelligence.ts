import type { Cue } from './cinema';
export type Intro = {start:number;end:number};
export type CastCard = {id:number;name:string;character:string;image:string|null};
export function validIntro(value:unknown):value is Intro {
 if(!value||typeof value!=='object')return false;
 const {start,end}=value as Intro;
 return Number.isFinite(start)&&Number.isFinite(end)&&start>=0&&end>start&&end-start<=600&&end<=86400;
}
export function introTarget(intro:Intro|null,time:number,duration:number):number|null {
 return intro&&validIntro(intro)&&Number.isFinite(duration)&&intro.end<duration&&time>=intro.start&&time<intro.end?intro.end:null;
}
export function parseClock(text:string):number {
 const p=text.trim().split(':'); if(p.length>3||p.some(x=>!/^\d+(?:\.\d+)?$/.test(x)))return NaN;
 if(p.slice(1).some(x=>Number(x)>=60))return NaN;
 return p.reduce((sum,x)=>sum*60+Number(x),0);
}
export function castCards(raw:unknown):CastCard[] {
 if(!Array.isArray(raw))return [];
 const seen=new Set<string>(); const result:CastCard[]=[];
 for(const c of raw){
  const character=typeof c?.character==='string'?c.character:typeof c?.roles?.[0]?.character==='string'?c.roles[0].character:'';
  if(!Number.isSafeInteger(c?.id)||typeof c.name!=='string'||!character.trim())continue;
  const key=`${c.id}:${character}`;if(seen.has(key))continue;seen.add(key);
  result.push({id:c.id,name:c.name.slice(0,120),character:character.slice(0,180),image:typeof c.profile_path==='string'&&/^\/[\w.-]+$/.test(c.profile_path)?`https://image.tmdb.org/t/p/w185${c.profile_path}`:null});
  if(result.length>=40)break;
 }return result;
}
export function activeCueIndices(cues:Cue[],time:number):number[] {
 const found:number[]=[];for(let i=0;i<cues.length;i++){const c=cues[i];if(c.start>time)break;if(c.start<=time&&time<c.end)found.push(i);}return found;
}
export function translationBatch(cues:Cue[],time:number,translated:Record<number,string>):{id:number;text:string}[] {
 const result:{id:number;text:string}[]=[];let chars=0;
 for(let i=0;i<cues.length;i++){const c=cues[i];if(c.start>time+90)break;if(c.end<=time||Object.prototype.hasOwnProperty.call(translated,i))continue;
  const text=c.text.slice(0,700);if(chars+text.length>4500||result.length>=24)break;
  result.push({id:i,text});chars+=text.length;
 }return result;
}
export function validateTranslations(raw:unknown,expected:{id:number;text:string}[]):Record<number,string> {
 if(!Array.isArray(raw))throw new Error('Invalid translation response.');
 const allowed=new Set(expected.map(x=>x.id));const result:Record<number,string>={};
 for(const item of raw){if(!item||!allowed.has(item.id)||Object.prototype.hasOwnProperty.call(result,item.id)||typeof item.text!=='string'||!item.text.trim()||item.text.length>2400)throw new Error('Invalid translation response.');result[item.id]=item.text.trim();}
 if(Object.keys(result).length!==allowed.size)throw new Error('Incomplete translation response.');return result;
}
