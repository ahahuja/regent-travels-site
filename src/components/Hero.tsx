// Section 1, "Window seat" (server component). Motion: HeroMotion.
import { site } from '@/data/site';
import { Sky } from './Sky';
import { HeroMotion } from './HeroMotion';

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__stage">
        <div className="hero__cabin" aria-hidden="true" />
        <div className="hero__view" aria-hidden="true">
          <div className="sky__inner"><Sky /></div>
        </div>
        <div className="hero__frame" aria-hidden="true">
          <div className="hero__bezel">
            <div className="hero__hole">
              <div className="hero__shade"><span className="hero__grip" /></div>
            </div>
          </div>
        </div>

        <div className="hero__copy">
          <p className="hero__kicker mono" data-hero-in>Regent Travels, Mumbai</p>
          <h1 id="hero-title" className="hero__title" data-split="lines" data-intro data-delay="0.35">
            Your trusted partner for <em>exclusive journeys</em>
          </h1>
          <p className="hero__lede" data-hero-in>{site.hero.lede}</p>
          <div className="hero__actions" data-hero-in>
            <a href="#contact" className="btn btn--solid" data-magnetic="0.2">
              <span className="btn__label" data-text="Plan my journey"><span>Plan my journey</span></span>
            </a>
            <a href="#experiences" className="link-roll link-roll--line" data-text="See experiences"><span>See experiences</span></a>
          </div>
        </div>

        <dl className="hero__meta mono" data-hero-in>
          {site.hero.meta.map((m) => (
            <div key={m.k}><dt>{m.k}</dt><dd>{m.v}</dd></div>
          ))}
        </dl>

        <div className="hero__after" aria-hidden="true">
          <p className="mono" data-after>Cruising at 38,000 ft</p>
          <p className="hero__after-title" data-after>The whole world is out there. <em>Pick your window.</em></p>
        </div>
      </div>
      <HeroMotion />
    </section>
  );
}
