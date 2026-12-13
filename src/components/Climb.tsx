// Section 3: Signature experiences as an altitude climb (Arun, 13 Dec). The eight journeys are ordered by how high
// they take you. Pinned: scrolling climbs from an overwater villa at sea level to the aurora 100 km up. A large
// altimeter counts the height, each photo rises in from below while the last one drops away, and the sky behind
// deepens from the cream ground to night. Static version (no JS or reduced motion): the same eight stops as a list.
import { climb } from '@/data/site';
import { plain } from './rich';
import { RollLabel } from './RollLabel';
import { ClimbMotion } from './ClimbMotion';
import { rulerY } from './climbScale';

const fmt = (n: number) => n.toLocaleString('en-US');
// Log ruler marks, honest powers of ten.
const marks = [0, 10, 100, 1000, 10000, 100000];
const markLabel = (n: number) => (n === 0 ? 'Sea level' : n >= 1000 ? `${fmt(n / 1000)} km` : `${n} m`);

// Deterministic star field for the night end of the climb.
const stars = Array.from({ length: 70 }, (_, i) => {
  const r = (k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  return { x: r(1) * 100, y: r(2) * 100, s: 0.6 + r(3) * 1.4, d: r(4) * 4 };
});

export function Climb() {
  const { label, title, stops, explore } = climb;
  return (
    <section id="experiences" className="alt" aria-labelledby="alt-title">
      <div className="alt__pin">
        <div className="alt__stage">
          <div className="alt__sky" aria-hidden="true">
            <svg className="alt__stars" viewBox="0 0 100 100" preserveAspectRatio="none">
              {stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.s * 0.08} style={{ animationDelay: `${s.d}s` }} />)}
            </svg>
            <span className="alt__aurora" />
          </div>

          <div className="xp__head alt__head">
            <p className="label">{label}</p>
            {/* Visible title removed (Arun, 13 Dec); kept for screen readers so the section stays labelled. */}
            <h2 id="alt-title" className="sr-only">{plain(title)}</h2>
          </div>

          <p className="alt__meter" aria-hidden="true">
            <span className="alt__num">0</span><span className="alt__unit">m</span>
            <span className="alt__above">above sea level</span>
          </p>

          <div className="alt__ruler" aria-hidden="true">
            <span className="alt__track" />
            {marks.map((m) => <span key={m} className="alt__mark" style={{ ['--y' as string]: rulerY(m) }}><i />{markLabel(m)}</span>)}
            {stops.map((s, i) => <span key={s.slug} className="alt__dot" data-i={i} style={{ ['--y' as string]: rulerY(s.alt) }} />)}
            <span className="alt__pos" />
          </div>

          <ol className="alt__list">
            {stops.map((s, i) => (
              <li key={s.slug} className={`alt__stop${i === 0 ? ' is-active' : ''}`} data-i={i} data-alt={s.alt}>
                <figure className="alt__photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/experiences/featured/${s.slug}.webp`} alt={`${s.name}, ${s.place}`} width={1800} height={849} loading="lazy" decoding="async" />
                </figure>
                <div className="alt__text">
                  <p className="alt__height"><b>{fmt(s.alt)} m</b> {s.where}</p>
                  <h3 className="xp__name alt__name">{s.name}</h3>
                  <p className="alt__place">{s.place}</p>
                  <p className="alt__line">{s.line}</p>
                  <a href={s.href} className="btn btn--line alt__cta" aria-label={`${explore}: ${s.name}`}><RollLabel text={explore} /></a>
                </div>
              </li>
            ))}
          </ol>

          <p className="alt__count" aria-hidden="true"><b>01</b> / {String(stops.length).padStart(2, '0')}</p>
        </div>
      </div>
      <ClimbMotion />
    </section>
  );
}
