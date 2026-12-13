// Section 1: the arrival. A pinned, scroll-scrubbed flight from above the clouds down to the beach,
// ending on the welcome. Frames are drawn to a canvas by HeroMotion; this server markup is the
// static version (no JS / reduced motion shows the final frame with the welcome).
import { site } from '@/data/site';
import { HeroMotion } from './HeroMotion';
import { FlightCta } from './FlightCta';
import { RollLabel } from './RollLabel';
import { rich } from './rich';

type HeroData = typeof site.hero;

export function Hero({ hero = site.hero, variant }: { hero?: HeroData; variant?: string }) {
  const { beats, title, lede, frames, poster, cue } = hero;
  return (
    <section className={variant ? `hero hero--${variant}` : 'hero'} aria-labelledby="hero-title">
      <div className="hero__stage">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hero__first" src={`${frames.desktop.dir}/f000.webp`} alt="" width={1600} height={900} data-critical fetchPriority="high" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hero__poster" src={poster.src} alt={poster.alt} width={1600} height={900} />
        <canvas className="hero__canvas" aria-hidden="true" />
        <div className="hero__scrim" aria-hidden="true" />

        {beats.map((b, i) => (
          <div key={i} className={`hero__beat hero__beat--${i}`} data-beat={b.at.join(',')} aria-hidden="true">
            <p className="label">{b.label}</p>
            <p className="hero__line" data-ink>{rich(b.line)}</p>
          </div>
        ))}

        <div className="hero__welcome" data-beat="0.84,1.01">
          <h1 id="hero-title" className="hero__title" data-ink>{rich(title)}</h1>
          <p className="hero__lede" data-ink-block>{lede}</p>
          <div className="hero__actions" data-ink-block>
            <FlightCta href="#contact" label="Plan my journey" />
            <a href="#experiences" className="btn btn--glass">
              <RollLabel text="See experiences" />
            </a>
          </div>
        </div>

        <div className="hero__cue label" aria-hidden="true"><span>{cue}</span><i /></div>
      </div>
      <HeroMotion frames={frames} />
    </section>
  );
}
