// Signature experiences, option B: the trip album (Arun, 13 Dec, from a polaroid reference). Pinned: the trip's photo
// fills the screen behind a hairline grid; a polaroid in the centre carries the same trip. Scrolling fires a soft
// shutter flash, the next print slides up and develops from milky white to full colour, and the last print is tossed
// onto a loose pile in the corner. Static version (no JS or reduced motion): the eight polaroids laid out as an album.
import { experiences } from '@/data/site';
import { RollLabel } from './RollLabel';
import { AlbumMotion } from './AlbumMotion';

// Fixed, slightly irregular resting angles for the pile (and the static album).
const tilt = [-6, 4, -2.5, 7, -8, 3, -4.5, 5.5];

export function Album() {
  const { label, items } = experiences;
  const n = String(items.length).padStart(2, '0');
  return (
    <section id="experiences-album" className="alb" aria-labelledby="alb-title">
      <div className="alb__pin">
        <div className="alb__stage">
          <div className="alb__bg" aria-hidden="true">
            {items.map((x) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={x.slug} className="alb__bgimg" src={`/experiences/featured/${x.slug}.webp`} alt="" width={1800} height={849} loading="lazy" decoding="async" />
            ))}
            <span className="alb__grid" />
          </div>
          <span className="alb__flash" aria-hidden="true" />

          <div className="xp__head alb__head">
            <p className="label">{label}</p>
            <h2 id="alb-title" className="sr-only">Signature experiences, as a trip album</h2>
          </div>
          <p className="alb__count" aria-hidden="true"><b>01</b> / {n}</p>

          <ol className="alb__prints">
            {items.map((x, i) => (
              <li key={x.slug} className={`alb__print${i === 0 ? ' is-active' : ''}`} data-i={i} data-tilt={tilt[i % tilt.length]} style={{ ['--tilt' as string]: `${tilt[i % tilt.length]}deg` }}>
                <article className="pol">
                  <header className="pol__top"><span>Experience</span><span>#{String(i + 1).padStart(3, '0')}</span></header>
                  <figure className="pol__photo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/experiences/featured/${x.slug}.webp`} alt={`${x.name}, ${x.place}`} width={1800} height={849} loading="lazy" decoding="async" />
                    <span className="pol__haze" aria-hidden="true" />
                  </figure>
                  <h3 className="pol__name xp__name">{x.name}</h3>
                  <p className="pol__place">{x.place}</p>
                  <p className="pol__line">{x.line}</p>
                  <footer className="pol__foot">
                    <a href={x.href} className="btn btn--line pol__cta" aria-label={`Explore the journey: ${x.name}`}><RollLabel text="Explore the journey" /></a>
                    <span className="pol__of">{i + 1} of {items.length}</span>
                  </footer>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <AlbumMotion />
    </section>
  );
}
