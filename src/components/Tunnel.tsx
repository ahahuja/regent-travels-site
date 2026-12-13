// v2 section 2: a pinned perspective tunnel (after the 21st.dev "perspective tunnel hero"). Scrolling carries
// Regent's destination cards out of the depth of a ringed tunnel, past the copy and off screen. The copy stays.
// Server markup is the static version: with no JS or reduced motion the cards sit in a collage under the copy.
import { tunnel } from '@/data/site';
import { RollLabel } from './RollLabel';
import { TunnelMotion } from './TunnelMotion';

export function Tunnel() {
  const { title, body, cta, cards } = tunnel;
  // Two passes through the list so the tunnel stays full; the second pass is decorative.
  const flights = [...cards.map((c) => ({ ...c, dup: false })), ...cards.map((c) => ({ ...c, dup: true }))];
  return (
    <section className="tunnel" aria-labelledby="tunnel-title">
      <div className="tunnel__stage">
        <div className="tunnel__space" aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => <i key={i} className="tunnel__ring" />)}
        </div>
        <ul className="tunnel__cards">
          {flights.map((c, i) => (
            <li key={i} className="tunnel__card" aria-hidden={c.dup || undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.img} alt={c.dup ? '' : `${c.name}, ${c.place}`} width={562} height={812} loading="lazy" decoding="async" />
              <p className="tunnel__name"><span className="label">{c.place}</span>{c.name}</p>
            </li>
          ))}
        </ul>
        <div className="tunnel__copy">
          <h2 id="tunnel-title" className="tunnel__title" data-split="words">{title}</h2>
          <p className="tunnel__body" data-split="lines" data-delay="0.2">{body}</p>
          <a href={cta.href} className="btn btn--line tunnel__cta" data-reveal="fade" data-delay="0.4"><RollLabel text={cta.label} /></a>
        </div>
        <p className="tunnel__cue label" aria-hidden="true">Keep scrolling</p>
      </div>
      <TunnelMotion />
    </section>
  );
}
