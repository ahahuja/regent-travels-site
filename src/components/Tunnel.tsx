// v2 section 2: a pinned perspective tunnel (after the 21st.dev "perspective tunnel hero"). Scrolling carries
// Regent's destination cards out of the depth of a ringed tunnel, past the copy and off screen. The copy lands
// in the Linnea "about" layout (big caps headline, hairline, label column + lead) and stays; the metrics row
// sit inside the same landing block. Server markup is the static version (no JS / reduced motion).
import { tunnel } from '@/data/site';
import { RollLabel } from './RollLabel';
import { TunnelMotion } from './TunnelMotion';

export function Tunnel() {
  const { title, titleLines, titleMuted, label, intro, body, cta, stats, cards } = tunnel;
  // Two passes through the list so the tunnel stays full; the second pass is decorative.
  const flights = [...cards.map((c) => ({ ...c, dup: false })), ...cards.map((c) => ({ ...c, dup: true }))];
  return (
    <section id="about" className="tunnel" aria-labelledby="tunnel-title">
      <div className="tunnel__pin">
        <div className="tunnel__stage">
          <div className="tunnel__space" aria-hidden="true">
            {Array.from({ length: 7 }, (_, i) => <i key={i} className="tunnel__ring" />)}
          </div>
          <ul className="tunnel__cards">
            {flights.map((c, i) => (
              <li key={i} className={`tunnel__card tunnel__card--${['tall', 'square', 'wide', 'tall'][i % 4]}`} aria-hidden={c.dup || undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.img} alt={c.dup ? '' : `${c.name}, ${c.place}`} width={562} height={812} loading="lazy" decoding="async" />
                <p className="tunnel__name">{c.name}<span>{c.place}</span></p>
              </li>
            ))}
          </ul>
          <div className="tunnel__copy">
            <h2 id="tunnel-title" className="tunnel__title" aria-label={title}>
              {titleLines.map((l) => (
                <span key={l} className="tunnel__line" aria-hidden="true">
                  {l.split(' ').map((w, i) => <span key={i} className={w === titleMuted ? 'is-muted' : undefined}>{w} </span>)}
                </span>
              ))}
            </h2>
            <div className="tunnel__about">
              <div className="tunnel__aside">
                <p className="label">{label}</p>
                <p className="tunnel__intro">{intro}</p>
                <a href={cta.href} className="btn btn--line tunnel__cta"><RollLabel text={cta.label} /></a>
              </div>
              <p className="tunnel__lead">
                {body.split(' ').map((w, i) => <span key={i} className="tunnel__w">{w} </span>)}
              </p>
            </div>
            <ul className="tunnel__stats">
              {stats.map((s) => (
                <li key={s.label} className="tunnel__stat">
                  <p className="tunnel__num"><span data-count={s.value}>{s.value}</span>{s.suffix}</p>
                  <p className="tunnel__stat-label">{s.label}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <TunnelMotion />
    </section>
  );
}
