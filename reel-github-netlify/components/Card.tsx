import Image from "next/image";
import Link from "next/link";
import { poster } from "@/lib/img";
import type { Item } from "@/lib/types";

export default function Card({ item, region }: { item: Item; region?: string }) {
  const href = `/${item.media}/${item.id}${region ? `?region=${encodeURIComponent(region)}` : ""}`;
  const src = poster(item.poster);
  const year = item.date?.slice(0, 4);

  return (
    <Link href={href} className="card">
      <div className="card-format" data-media={item.media}>{item.media === "tv" ? "TV Series" : "Movie"}</div>
      <div className="card-img">
        {src ? (
          <Image src={src} alt={item.title} fill sizes="(max-width:620px) 32vw, 160px" />
        ) : (
          <div className="noimg">No poster</div>
        )}
      </div>
      <div className="card-meta">
        <div className="card-title">{item.title}{year ? ` (${year})` : ""}</div>
        <div className="card-sub">
          <span>
            {item.media === "tv" ? "Series" : "Movie"}
            
          </span>
          {item.rating ? <span className="star">★ {item.rating.toFixed(1)}</span> : null}
        </div>
      </div>
    </Link>
  );
}
