'use client';
import { useState, type ReactNode } from 'react';

export default function CatalogueGrid({children, count}: {children: ReactNode; count: string}) {
  const [view,setView] = useState<'grid'|'list'>('grid');
  return <>
    <div className="catalogue-tools"><span>{count}</span><div className="view-controls" aria-label="Display mode"><button type="button" aria-pressed={view==='grid'} onClick={()=>setView('grid')}>▦ Posters</button><button type="button" aria-pressed={view==='list'} onClick={()=>setView('list')}>☷ List</button></div></div>
    <div className={`grid catalogue-grid ${view==='list'?'catalogue-list':''}`}>{children}</div>
  </>;
}
