'use client';
/** Pure CSS mascot. It has no access to camera images or movie frames. */
export default function NovaAvatar({active=false}:{active?:boolean}){
 return <div className={`nova-avatar${active?' nova-active':''}`} aria-hidden="true"><div className="nova-orbit"/><div className="nova-orbit nova-orbit-two"/><div className="nova-face"><b/><b/><span/></div></div>;
}
