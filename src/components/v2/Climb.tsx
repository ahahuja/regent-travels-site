// The altitude climb, recomposed for /v2: the photo runs the full width at its own proportions, the words and the
// altimeter sit under it, and the ground goes from daylight to space. Same eight stops as the original.
import { climb } from '@/data/site';
import { v2 } from '@/data/v2';
import { RollLabel } from '../RollLabel';
import { rulerY } from '../climbScale';

const fmt = (n: number) => n.toLocaleString('en-US');

export function Climb() {
  return (
    <section id="experiences" className="v2-climb" aria-labelledby="v2-climb-title">
      <h2 id="v2-climb-title" className="v2-h2 v2-climb__title">{v2.climb.title}</h2>
      <div className="v2-climb__pin">
        <div className="v2-climb__stage">
          <ol className="v2-climb__list">
            {climb.stops.map((s, i) => (
              <li key={s.slug} className={`v2-climb__stop${i === 0 ? ' is-active' : ''}`} data-alt={s.alt}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <figure className="v2-climb__photo"><img src={`/experiences/featured/${s.slug}.webp`} alt={`${s.name}, ${s.place}`} width={1800} height={849} loading="lazy" decoding="async" /></figure>
                <div className="v2-climb__text">
                  <h3>{s.name}</h3>
                  <p className="v2-climb__where">{s.place}<span className="v2-climb__alt">, {fmt(s.alt)} m</span></p>
                  <p className="v2-climb__line">{s.line}</p>
                  <a href={s.href} className="v2-link" aria-label={`See this trip: ${s.name}`}><RollLabel text="See this trip" /></a>
                </div>
              </li>
            ))}
          </ol>
          <p className="v2-climb__meter" aria-hidden="true"><span className="v2-climb__num">0</span> m <small>above sea level</small></p>
          <div className="v2-climb__ruler" role="group" aria-label="Choose a trip by altitude">
            {climb.stops.map((s, i) => (
              // Two trips start at sea level, so the second dot steps aside.
              <button key={s.slug} type="button" data-i={i} aria-label={`${s.place}, ${fmt(s.alt)} m`} style={{ ['--x' as string]: i === 1 ? 0.06 : rulerY(s.alt) }} />
            ))}
            <i />
          </div>
        </div>
      </div>
    </section>
  );
}
