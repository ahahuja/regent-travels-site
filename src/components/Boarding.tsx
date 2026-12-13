// Section 6: how it works, as boarding passes (Arun, 13 Dec). Regent's three steps, Book, Pay, Fly, are three
// boarding passes in a stack. Scrolling tears each pass's stub off along the perforation, then the pass is waved
// away to reveal the next; the last stub tears as you reach the end. Static version: the three passes in a column.
import { steps } from '@/data/site';
import { rich, plain } from './rich';
import { FlightCta } from './FlightCta';
import { BoardingMotion } from './BoardingMotion';
import { BoardingArt } from './BoardingArt';

const PlaneGlyph = () => (
  <svg className="bp__plane" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
  </svg>
);
// Decorative barcode: fixed bar widths so every render matches.
const bars = [2, 1, 3, 1, 1, 2, 4, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 4, 1, 1, 3, 1, 2, 2, 1, 3];

export function Boarding() {
  const { label, title, lead, passes, cta } = steps;
  const N = passes.length;
  return (
    <section id="how-it-works" className="bp-sec" aria-labelledby="bp-title">
      <div className="bp-sec__pin">
        <div className="bp-sec__stage">
          <BoardingArt />
          <div className="bp-sec__intro">
            <div className="xp__head bp-sec__head">
              <p className="label">{label}</p>
              <h2 id="bp-title" className="bp-sec__title" aria-label={plain(title).replace('\n', ' ')}><span aria-hidden="true">{title.split('\n').map((l, k) => <span key={k} className="bp-sec__line">{rich(l)} </span>)}</span></h2>
            </div>
            <p className="bp-sec__lead">{lead}</p>
            <FlightCta href={cta.href} label={cta.label} className="bp-sec__cta bp-sec__cta--side" />
          </div>
          <ol className="bp-stack">
            {passes.map((s, i) => (
              <li key={s.word} className="bp" data-i={i} style={{ zIndex: N - i }}>
                <article className="bp__ticket" aria-label={`Step ${i + 1} of ${N}: ${s.word}`}>
                  <div className="bp__main">
                    <p className="bp__top"><span>Regent Travels</span><span>Boarding pass</span></p>
                    <div className="bp__route" aria-hidden="true">
                      <p><small>From</small><b>{s.from}</b></p>
                      <span className="bp__path"><i /><PlaneGlyph /><i /></span>
                      <p><small>To</small><b>{s.to}</b></p>
                    </div>
                    <h3 className="bp__step"><span className="bp__num">{String(i + 1).padStart(2, '0')}</span><span className="bp__word">{s.word}</span></h3>
                    <p className="bp__text">{s.text}</p>
                    <dl className="bp__fields">
                      <div><dt>Passenger</dt><dd>You</dd></div>
                      <div><dt>Class</dt><dd>{s.field}</dd></div>
                      <div><dt>Step</dt><dd>{i + 1} of {N}</dd></div>
                    </dl>
                  </div>
                  <div className="bp__stub" aria-hidden="true">
                    <p className="bp__top"><span>Step</span></p>
                    <b className="bp__stubnum">{String(i + 1).padStart(2, '0')}</b>
                    <span className="bp__stubword">{s.word}</span>
                    <span className="bp__bars">{bars.map((w, k) => <i key={k} style={{ width: `${w * 2}px` }} />)}</span>
                  </div>
                </article>
              </li>
            ))}
          </ol>
          {/* Centred layout (Arun, 13 Dec): the call to action sits under the passes. ?bp=side restores the side layout. */}
          <FlightCta href={cta.href} label={cta.label} className="bp-sec__cta bp-sec__cta--below" />
        </div>
      </div>
      <BoardingMotion />
    </section>
  );
}
