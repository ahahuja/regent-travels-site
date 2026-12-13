// v2 section 2: a pinned perspective tunnel (after the 21st.dev "perspective tunnel hero"). Scrolling carries
// Regent's destination cards out of the depth of a ringed tunnel, past the copy and off screen. The copy lands
// in the Linnea "about" layout (big caps headline, hairline, label column + lead) and stays; the metrics row
// sit inside the same landing block. Server markup is the static version (no JS / reduced motion).
import { site, tunnel } from '@/data/site';

// Star with a partial fill (4.9 → the last star is 90% gold).
const Star = ({ fill }: { fill: number }) => {
  const id = `star-${Math.round(fill * 100)}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <defs><linearGradient id={id}><stop offset={fill} stopColor="#F5A623" /><stop offset={fill} stopColor="#D9DEE5" /></linearGradient></defs>
      <path fill={`url(#${id})`} d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" />
    </svg>
  );
};
// Google wordmark in its four brand colours, for "reviews on Google".
const GoogleMark = () => (
  <svg className="tunnel__google" viewBox="0 0 74 24" role="img" aria-label="Google">
    <text y="18" fontFamily="Arial, Helvetica, sans-serif" fontSize="20" fontWeight="500" letterSpacing="-0.5">
      <tspan fill="#4285F4">G</tspan><tspan fill="#EA4335">o</tspan><tspan fill="#FBBC05">o</tspan><tspan fill="#4285F4">g</tspan><tspan fill="#34A853">l</tspan><tspan fill="#EA4335">e</tspan>
    </text>
  </svg>
);
import { RollLabel } from './RollLabel';
import { plain, segments } from './rich';
import { TunnelMotion } from './TunnelMotion';

export function Tunnel({ data = tunnel }: { data?: typeof tunnel }) {
  const { title, titleLines, titleMuted, body, cta, stats, cards } = data;
  const { rating } = site;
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
            <h2 id="tunnel-title" className="tunnel__title" aria-label={plain(title)}>
              {titleLines.map((l) => (
                <span key={l} className="tunnel__line" aria-hidden="true">
                  {segments(l).flatMap((seg, j) => seg.t.split(' ').filter(Boolean).map((w, i) => (
                    <span key={`${j}-${i}`} className={[w === titleMuted && 'is-muted', seg.it && 'it'].filter(Boolean).join(' ') || undefined}>{w} </span>
                  )))}
                </span>
              ))}
            </h2>
            <div className="tunnel__about">
              <div className="tunnel__aside">
                <div className="tunnel__rating">
                  <p className="tunnel__score">
                    <span>{rating.score}</span>
                    <span className="tunnel__stars" role="img" aria-label={`${rating.score} out of 5 stars`}>
                      {[0, 1, 2, 3, 4].map((i) => <Star key={i} fill={Math.max(0, Math.min(1, rating.score - i))} />)}
                    </span>
                  </p>
                  <p className="tunnel__reviews">{rating.count} reviews on <GoogleMark /></p>
                </div>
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
