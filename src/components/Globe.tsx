// Section after the passport: the night globe (Arun, 13 Dec). The page crossfades from cream to night blue as
// you arrive and back to cream as you leave. A dotted globe turns slowly; orange arcs leave Mumbai for each pin.
// Hover (or pick from the list) and the destination's postcard pops out. Drawn on a canvas by GlobeMotion.
import { globe } from '@/data/site';
import { rich, plain } from './rich';
import { GlobeMotion } from './GlobeMotion';

export function Globe() {
  const { label, title, lead, pins } = globe;
  const first = pins[0];
  return (
    <section id="globe" className="gl" aria-labelledby="gl-title">
      <div className="gl__inner">
        <div className="gl__intro">
          <div className="xp__head gl__head">
            <p className="label">{label}</p>
            <h2 id="gl-title" className="gl__title" aria-label={plain(title).replace('\n', ' ')}>
              <span aria-hidden="true">{title.split('\n').map((l, k) => <span key={k} className="gl__line">{rich(l)} </span>)}</span>
            </h2>
          </div>
          <p className="gl__lead">{lead}</p>
          <ul className="gl__list" aria-label="Destinations on the globe">
            {pins.map((p, i) => <li key={p.name}><button type="button" data-i={i}>{p.name}</button></li>)}
          </ul>
        </div>
        <div className="gl__globe">
          <canvas className="gl__canvas" aria-hidden="true" />
          <a className="gl__card" href={first.href} aria-live="polite">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="gl__img" src={first.img} alt="" loading="lazy" decoding="async" />
            <span className="gl__compass" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 3l6 17-6-4-6 4z" /></svg></span>
            <span className="gl__go">Explore</span>
            <span className="gl__txt"><span className="gl__reg">{first.region}</span><span className="gl__name">{first.name}</span></span>
          </a>
        </div>
      </div>
      <GlobeMotion />
    </section>
  );
}
