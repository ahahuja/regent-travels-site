// Section 1: the arrival. A pinned, scroll-scrubbed flight from above the clouds down to the beach,
// ending on the welcome. Frames are drawn to a canvas by HeroMotion; this server markup is the
// static version (no JS / reduced motion shows the final frame with the welcome).
import { site } from '@/data/site';
import { HeroMotion } from './HeroMotion';

type HeroData = typeof site.hero & { titleLines?: string[] };

export function Hero({ hero = site.hero, variant }: { hero?: HeroData; variant?: string }) {
  const { beats, title, lede, frames, poster, cue, titleLines } = hero;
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
            <p className="hero__line" data-ink>{b.line}</p>
          </div>
        ))}

        <div className="hero__welcome" data-beat="0.84,1.01">
          <h1 id="hero-title" className="hero__title" data-ink aria-label={titleLines ? title : undefined}>
            {titleLines ? titleLines.map((l, i) => <span key={i} className={`hero__title-line hero__title-line--${i}`}>{l}</span>) : title}
          </h1>
          <p className="hero__lede" data-ink-block>{lede}</p>
          <div className="hero__actions" data-ink-block>
            <a href="#contact" className="btn btn--solid" data-magnetic="0.2">
              <span className="btn__label" data-text="Plan my journey"><span>Plan my journey</span></span>
            </a>
            <a href="#experiences" className="btn btn--glass">
              <span className="btn__label" data-text="See experiences"><span>See experiences</span></span>
            </a>
          </div>
        </div>

        <div className="hero__cue label" aria-hidden="true"><span>{cue}</span><i /></div>
      </div>
      <HeroMotion frames={frames} />
    </section>
  );
}
