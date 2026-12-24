'use client';
// Destinations as six tall windows, one per region. The open one widens to show its photo and every country in it.
import { useState } from 'react';
import { destinations, regions } from '@/data/destinations';
import { v3 } from '@/data/v3';
import { Photo } from './Photo';

export function Regions() {
  const [open, setOpen] = useState(0);
  return (
    <section id="destinations" className="v3-regions" data-tone="dark" aria-label="Destinations">
      {regions.map((r, i) => (
        <div key={r} className={`v3-region${i === open ? ' is-open' : ''}`} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOpen(i); }}>
          <Photo photo={v3.regions[r]} />
          <h2><button type="button" aria-expanded={i === open} aria-controls={`v3-region-${i}`} onClick={() => setOpen(i)} onFocus={() => setOpen(i)}>{r}</button></h2>
          <ul id={`v3-region-${i}`} inert={i !== open}>
            {destinations.filter((d) => d.region === r).map((d) => <li key={d.name}><a href={d.href}>{d.name}</a></li>)}
          </ul>
        </div>
      ))}
    </section>
  );
}
