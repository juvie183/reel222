import Image from "next/image";
import { logo } from "@/lib/img";

type Provider = { provider_id: number; provider_name: string; logo_path: string };
type RegionData = {
  link?: string;
  flatrate?: Provider[];
  free?: Provider[];
  ads?: Provider[];
  rent?: Provider[];
  buy?: Provider[];
};

export default function WatchProviders({
  data,
  region,
}: {
  data?: RegionData;
  region: string;
}) {
  if (!data) return <p className="muted">No streaming information for {region} yet.</p>;

  const groups: [string, Provider[] | undefined][] = [
    ["Stream", data.flatrate],
    ["Free", data.free],
    ["With ads", data.ads],
    ["Rent", data.rent],
    ["Buy", data.buy],
  ];
  const visible = groups.filter(([, list]) => list && list.length > 0);

  if (!visible.length) {
    return <p className="muted">No digital availability listed for {region}.</p>;
  }

  return (
    <div className="providers">
      <span className="muted" style={{fontSize: 12}}>Availability in {region} · <a href="https://www.justwatch.com/" target="_blank" rel="noreferrer">Data by JustWatch</a></span>
      {visible.map(([label, list]) => (
        <div key={label} className="provider-group">
          <span className="provider-label">{label}</span>
          <div className="provider-logos">
            {list!.map((p) => (
              <span key={p.provider_id} className="provider" title={p.provider_name}>
                <Image
                  src={logo(p.logo_path)!}
                  alt={p.provider_name}
                  width={34}
                  height={34}
                />
              </span>
            ))}
          </div>
        </div>
      ))}
      {data.link && (
        <a className="provider-link" href={data.link} target="_blank" rel="noreferrer">
          View watch options on TMDB (data by JustWatch) →
        </a>
      )}
    </div>
  );
}
