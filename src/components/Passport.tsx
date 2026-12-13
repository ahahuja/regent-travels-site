// Section 5: reviews as a passport (Arun, 13 Dec). An open passport sits beside the 4.9 Google rating. Scrolling
// turns its pages: each spread holds one traveller's own words on the left and, on the right, the stamp of the
// place they went, which thuds onto the page as the spread settles. Phones: one page at a time, flipping up like
// a notepad. Static version: the reviews as a list of stamped cards. The book is decorative (aria-hidden); the list
// carries the reviews for screen readers.
import { passport, site } from '@/data/site';
import { rich, plain } from './rich';
import { GoogleMark, Star } from './Tunnel';
import { PassportMotion } from './PassportMotion';

type Review = (typeof passport.reviews)[number];

const mrz = (name: string) => `RGT<<${name.toUpperCase().replace(/[^A-Z]+/g, '<')}`.padEnd(30, '<').slice(0, 30);

export function Stamp({ r, i, scope }: { r: Review; i: number; scope: string }) {
  const id = `pp-arc-${scope}-${i}`;
  const round = i % 2 === 0;
  return (
    <svg className={`stamp stamp--${r.ink} ${round ? 'stamp--round' : 'stamp--rect'}`} viewBox="0 0 200 200" aria-hidden="true" focusable="false"
      style={{ ['--rot' as string]: `${[-12, 9, -6, 14, -9, 6][i % 6]}deg` }}>
      {round ? (
        <>
          <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" strokeWidth="5" />
          <circle cx="100" cy="100" r="80" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="100" cy="100" r="52" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path id={id} d="M 100 100 m -66 0 a 66 66 0 1 1 132 0 a 66 66 0 1 1 -132 0" fill="none" />
          <text className="stamp__arc"><textPath href={`#${id}`} startOffset="0" textLength="405">REGENT TRAVELS ★ MUMBAI ★ {r.note.toUpperCase()} ★</textPath></text>
          <text className="stamp__place" x="100" y="108" textAnchor="middle" {...(r.stamp.length > 7 ? { textLength: 92, lengthAdjust: 'spacingAndGlyphs' } : {})}>{r.stamp.toUpperCase()}</text>
        </>
      ) : (
        <>
          <rect x="10" y="38" width="180" height="124" rx="14" fill="none" stroke="currentColor" strokeWidth="5" />
          <rect x="20" y="48" width="160" height="104" rx="8" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <text className="stamp__small" x="100" y="72" textAnchor="middle" textLength="140" lengthAdjust="spacingAndGlyphs">REGENT TRAVELS · ARRIVED</text>
          <text className="stamp__place" x="100" y="112" textAnchor="middle">{r.stamp.toUpperCase()}</text>
          <text className="stamp__small" x="100" y="138" textAnchor="middle">{r.note.toUpperCase()}</text>
        </>
      )}
    </svg>
  );
}

function ReviewPage({ r, i, n }: { r: Review; i: number; n: number }) {
  return (
    <div className="pp__page pp__page--review">
      <p className="pp__run"><span>Regent Travels · Reviews</span><span>{String(i * 2 + 2).padStart(2, '0')}</span></p>
      <blockquote className="pp__quote">“{r.quote}”</blockquote>
      <p className="pp__who"><b>{r.name}</b><span>{r.note}</span></p>
      <p className="pp__mrz">{mrz(r.name)}<br />{`GOOGLE<<REVIEW<<${i + 1}<<OF<<${n}`.padEnd(30, '<')}</p>
    </div>
  );
}

function StampPage({ r, i }: { r: Review; i: number }) {
  return (
    <div className="pp__page pp__page--stamp">
      <p className="pp__run"><span>Visas · Entries</span><span>{String(i * 2 + 3).padStart(2, '0')}</span></p>
      <Stamp r={r} i={i} scope="book" />
    </div>
  );
}

export function Passport() {
  const { label, title, lead, reviews } = passport;
  const { rating } = site;
  const N = reviews.length;
  return (
    <section id="reviews" className="pp" aria-labelledby="pp-title">
      {/* Rubber-stamp texture: a little grain eaten out of the ink. */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
        <filter id="pp-rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.25" result="m" />
          <feComposite in="SourceGraphic" in2="m" operator="in" result="ink" />
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="1" seed="3" result="w" />
          <feDisplacementMap in="ink" in2="w" scale="2.5" />
        </filter>
      </svg>
      <div className="pp__pin">
        <div className="pp__stage">
          <div className="pp__intro">
            <div className="xp__head pp__head">
              <p className="label">{label}</p>
              <h2 id="pp-title" className="pp__title" aria-label={plain(title)}><span aria-hidden="true">{rich(title)}</span></h2>
            </div>
            <p className="pp__lead">{lead}</p>
            <div className="tunnel__rating pp__rating">
              <p className="tunnel__score">
                <span>{rating.score}</span>
                <span className="tunnel__stars" role="img" aria-label={`${rating.score} out of 5 stars`}>
                  {[0, 1, 2, 3, 4].map((k) => <Star key={k} fill={Math.max(0, Math.min(1, rating.score - k))} />)}
                </span>
              </p>
              <p className="tunnel__reviews">{rating.count} reviews on <GoogleMark /></p>
            </div>
            <p className="pp__count" aria-hidden="true"><b>01</b> / {String(N).padStart(2, '0')}</p>
          </div>

          {/* Desktop book: leaf i = stamp page i (front) backed by review page i+1. */}
          <div className="pp__book" aria-hidden="true">
            <div className="pp__cover" />
            <div className="pp__base pp__base--l"><ReviewPage r={reviews[0]} i={0} n={N} /></div>
            <div className="pp__base pp__base--r"><div className="pp__page pp__page--end"><p className="pp__run"><span>Regent Travels</span><span /></p><p className="pp__endnote">Your story could be the next stamp.</p></div></div>
            {reviews.map((r, i) => (
              <div key={i} className="pp__leaf" data-i={i}>
                <div className="pp__face pp__face--front"><StampPage r={r} i={i} /></div>
                <div className="pp__face pp__face--back">
                  {i < N - 1 ? <ReviewPage r={reviews[i + 1]} i={i + 1} n={N} /> : <div className="pp__page pp__page--end" />}
                </div>
              </div>
            ))}
          </div>

          {/* The reviews themselves: a list of stamped cards (phones, static, screen readers). */}
          <ol className="pp__list">
            {reviews.map((r, i) => (
              <li key={i} className="pp__card" data-i={i}>
                <figure className="pp__fig">
                  <blockquote className="pp__quote">“{r.quote}”</blockquote>
                  <figcaption className="pp__who"><b>{r.name}</b><span>{r.note}, Google review</span></figcaption>
                </figure>
                <Stamp r={r} i={i} scope="list" />
              </li>
            ))}
          </ol>
        </div>
      </div>
      <PassportMotion />
    </section>
  );
}
