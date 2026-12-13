// Section after the passport: dawn across the map (Arun, 13 Dec). The page crossfades from cream to night as you
// arrive; the section pins while the sunrise line sweeps west across a dotted world, waking each destination in
// turn with its postcard; then the page fades back to cream. Drawn on a canvas by DawnMotion.
import { dawn } from '@/data/site';
import { rich, plain } from './rich';
import { DawnMotion } from './DawnMotion';

export function Dawn() {
  const { label, title, lead, pins } = dawn;
  const first = pins[0];
  return (
    <section id="begin-anywhere" className="dw" aria-labelledby="dw-title">
      <div className="dw__pin">
        <div className="dw__stage">
          <canvas className="dw__canvas" aria-hidden="true" />
          <div className="dw__intro">
            <div className="xp__head dw__head">
              <p className="label">{label}</p>
              <h2 id="dw-title" className="dw__title" aria-label={plain(title).replace('\n', ' ')}>
                <span aria-hidden="true">{title.split('\n').map((l, k) => <span key={k} className="dw__line">{rich(l)} </span>)}</span>
              </h2>
            </div>
            <p className="dw__lead">{lead}</p>
            <p className="dw__sun" aria-hidden="true">Sunrise · <span>{first.name}</span></p>
          </div>
          <a className="dw__card" href={first.href}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="dw__img" src={first.img} alt="" loading="lazy" decoding="async" />
            <span className="dw__compass" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" /></svg></span>
            <span className="dw__go" aria-hidden="true">Explore</span>
            <span className="dw__txt"><span className="dw__reg">{first.region}</span><span className="dw__name">{first.name}</span></span>
          </a>
          <ul className="sr-only">{pins.map((p) => <li key={p.name}><a href={p.href}>{p.name}, {p.region}</a></li>)}</ul>
        </div>
      </div>
      <DawnMotion />
    </section>
  );
}
