import Link from 'next/link';
import Card from './Card';
import type { Item } from '@/lib/types';
export default function PosterShelf({title,items,href,region}: {title:string; items:Item[];href:string;region:string}) {
  if(!items.length) return null;
  return <section className="poster-shelf"><div className="shelf-heading"><h2>{title}</h2><Link href={href}>View all »</Link></div><div className="shelf-track">{items.map(item=><Card key={`${item.media}-${item.id}`} item={item} region={region}/>)}</div></section>;
}
