'use client';
// Destination finder for /v2: region buttons and a name search over Regent's real 70 destinations. Everything stays
// in place; the names and the part of the map that don't match step back.
import { useState } from 'react';
import { destinations, regions, type Region } from '@/data/destinations';
import { mapDots } from '@/data/mapDots';
import { v2 } from '@/data/v2';

// Rough continent split for the dotted map. shortcut: straight-line borders, swap for real shapes if the map ever carries data.
function regionOf(lon: number, lat: number): Region {
  if (lon < -30 || (lon < -12 && lat > 66.5)) return lat > 12 || (lat > 7.5 && lon < -77) ? 'North America' : 'South America';
  if ((lat < -10 && lon > 110) || (lat < 0 && lon > 138)) return 'Australia';
  if (lat < (lon < 0 ? 35.9 : lon < 12 ? 37.4 : 33) && lon < (lat < 12 ? 52 : 32 + (30 - lat) * 0.6)) return 'Africa';
  if (lon < 27 || (lon < 60 && lat > 46) || (lon < 40 && lat > 43)) return 'Europe';
  return 'Asia';
}
const land = Object.fromEntries(regions.map((r) => [r, ''])) as Record<Region, string>;
for (let i = 0; i < mapDots.length; i += 2) {
  const lon = mapDots[i] / 10, lat = mapDots[i + 1] / 10;
  land[regionOf(lon, lat)] += `M${+(lon + 180).toFixed(1)} ${+(80 - lat).toFixed(1)}h0`;
}

export function Places() {
  const [region, setRegion] = useState<Region | null>(null);
  const [q, setQ] = useState('');
  const term = q.trim().toLowerCase();
  const on = (d: (typeof destinations)[number]) => (term ? d.name.toLowerCase().includes(term) : !region || d.region === region);
  const found = destinations.filter(on);
  const lit = new Set(found.map((d) => d.region));

  return (
    <section id="destinations" className="v2-places" aria-labelledby="v2-places-title">
      <div className="v2-places__head">
        <h2 id="v2-places-title" className="v2-h2">{v2.places.title}</h2>
        <label className="v2-places__search">
          <span>Search by country</span>
          <input type="search" value={q} placeholder="Japan" autoComplete="off" onChange={(e) => { setQ(e.target.value); setRegion(null); }} />
        </label>
      </div>
      <svg className="v2-places__map" viewBox="0 0 360 136" aria-hidden="true">
        {regions.map((r) => <path key={r} d={land[r]} className={lit.has(r) ? 'is-on' : ''} />)}
      </svg>
      <div className="v2-places__find">
        <div className="v2-places__regions" role="group" aria-label="Region">
          {[null, ...regions].map((r) => (
            <button key={r ?? 'all'} type="button" aria-pressed={!term && region === r} onClick={() => { setRegion(r); setQ(''); }}>{r ?? 'All regions'}</button>
          ))}
        </div>
        <p className="v2-places__count" role="status">
          {found.length ? `${found.length} ${found.length === 1 ? 'destination' : 'destinations'}` : 'Not on our list yet. Ask us about it.'}
        </p>
      </div>
      <ul className="v2-places__names">
        {destinations.map((d) => <li key={d.name} inert={!on(d)}><a href={d.href}>{d.name}</a></li>)}
      </ul>
    </section>
  );
}
