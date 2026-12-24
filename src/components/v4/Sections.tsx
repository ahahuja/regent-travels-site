// The sections of /v4, top to bottom. Every word comes from site.ts, so a change there reaches this page too.
import { closing, dawn, experiences, partners, passport, site, steps, tunnel } from '@/data/site';
import { destinations, regions } from '@/data/destinations';
import { AskBar } from '../AskBar';
import { HeroMotion } from '../HeroMotion';
import { plain } from '../rich';
import { Rail } from './Rail';

const tel = (p: string) => `tel:${p.replace(/\s/g, '')}`;
const line = (s: string) => plain(s).replace('\n', ' ');
const { frames, poster, title, lede, beats } = site.heroSantorini;

export function Cover() {
  return (
    // The hero__* class names are the hooks HeroMotion drives.
    <section className="hero hero--santorini v4-cover" aria-labelledby="v4-title">
      <div className="hero__stage">
        <div className="v4-cover__words v4-wrap">
          <h1 id="v4-title">{title}</h1>
          <div className="v4-cover__row">
            <p className="v4-lead">{lede.split('. ')[0]}.</p>
            <a href="#contact" className="v4-btn v4-btn--ink">Plan a trip</a>
            <a href="#experiences" className="v4-btn">See our experiences</a>
          </div>
          <div className="v4-cover__frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="v4-cover__still" src={poster.src} alt={poster.alt} width={1600} height={900} />
          </div>
        </div>
        <div className="v4-film">
          <div className="v4-film__pic">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="hero__first" src={`${frames.desktop.dir}/f000.webp`} alt="" width={1700} height={956} data-critical fetchPriority="high" />
            <canvas className="hero__canvas" aria-hidden="true" />
          </div>
          <div className="hero__scrim" aria-hidden="true" />
          <p className="hero__beat v4-line" data-beat="0.36,0.62"><span data-ink>{beats[1].line}</span></p>
          <p className="hero__beat v4-line" data-beat="0.76,1.01"><span data-ink>{beats[2].line}</span></p>
        </div>
      </div>
      <HeroMotion frames={frames} />
    </section>
  );
}

export function About() {
  return (
    <section id="about" className="v4-sec" aria-labelledby="v4-about">
      <div className="v4-wrap v4-opens v4-about">
        <div>
          <h2 id="v4-about">{tunnel.title}</h2>
          <p className="v4-stand">{tunnel.body.split('. ')[0]}.</p>
          <p>{tunnel.intro}</p>
        </div>
        <dl>{tunnel.stats.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}{s.suffix}</dd></div>)}</dl>
      </div>
    </section>
  );
}

export function Experiences() {
  return (
    <section id="experiences" className="v4-sec v4-xp" aria-labelledby="v4-xp">
      <Rail label={experiences.label} head={<h2 id="v4-xp">{experiences.title}</h2>}>
        {experiences.items.map((x) => (
          <li key={x.slug}>
            <a href={x.href}>
              <span className="v4-xp__cover">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={x.img} alt="" width={562} height={812} loading="lazy" decoding="async" />
                <span className="v4-xp__place">{x.place}</span>
                <h3>{x.name}</h3>
              </span>
              <span className="v4-xp__text">{x.line}</span>
            </a>
          </li>
        ))}
      </Rail>
    </section>
  );
}

export function Destinations() {
  return (
    <section id="destinations" className="v4-sec v4-ink v4-dest" data-tone="dark" aria-labelledby="v4-dest">
      <div className="v4-wrap">
        <h2 id="v4-dest">{line(dawn.title)}</h2>
        {regions.map((r) => (
          <div key={r} className="v4-dest__row">
            <h3>{r}</h3>
            <ul>{destinations.filter((d) => d.region === r).map((d) => <li key={d.name}><a href={d.href}>{d.name}</a></li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Partners() {
  return (
    <section className="v4-sec" aria-labelledby="v4-partners">
      <div className="v4-wrap v4-opens">
        <h2 id="v4-partners">{line(partners.title)}</h2>
        <ul className="v4-logos">
          {partners.logos.map((l) => (
            // eslint-disable-next-line @next/next/no-img-element
            <li key={l.name}><img src={l.src} alt={l.name} loading="lazy" decoding="async" /></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const Letter = ({ r }: { r: (typeof passport.reviews)[number] }) => (
  <figure><blockquote>{r.quote}</blockquote><figcaption>{r.name}, {r.note}</figcaption></figure>
);

export function Letters() {
  const lead = passport.reviews.find((r) => r.stamp === 'Greece')!;
  return (
    <section id="reviews" className="v4-sec v4-well" aria-labelledby="v4-letters">
      <div className="v4-wrap">
        <div className="v4-split">
          <h2 id="v4-letters">What travellers wrote after coming home</h2>
          <p className="v4-lead">Rated {site.rating.score} on Google, from {site.rating.count} reviews.</p>
        </div>
        <div className="v4-letters">
          <Letter r={lead} />
          <div>{passport.reviews.filter((r) => r !== lead).map((r) => <Letter key={r.name} r={r} />)}</div>
        </div>
      </div>
    </section>
  );
}

export function Steps() {
  return (
    <section id="how-it-works" className="v4-sec" aria-labelledby="v4-steps">
      <div className="v4-wrap">
        <h2 id="v4-steps">{line(steps.title)}</h2>
        <ol className="v4-steps">{steps.passes.map((p) => <li key={p.word}><h3>{p.word}</h3><p>{p.text}</p></li>)}</ol>
      </div>
    </section>
  );
}

export function Close() {
  const { photo, cta } = closing;
  return (
    <section id="contact" className="v4-sec v4-close" aria-labelledby="v4-close">
      <div className="v4-wrap v4-opens">
        <div className="v4-close__top">
          <picture>
            <source media="(max-width: 60rem)" srcSet={photo.mobile} />
            <img src={photo.desktop} alt={photo.alt} width={2400} height={1600} loading="lazy" decoding="async" />
          </picture>
          <div>
            <h2 id="v4-close">{line(closing.title)}</h2>
            <ul>
              {site.phones.map((p) => <li key={p}><a href={tel(p)}>{p}</a></li>)}
              <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
            </ul>
            <a href={cta.href} className="v4-btn v4-btn--ink">{cta.label}</a>
          </div>
        </div>
        <AskBar />
      </div>
    </section>
  );
}

export function Footer() {
  const cols: [string, [string, string][]][] = [
    ['Experiences', experiences.items.map((x) => [x.place.split(',')[0], x.href])],
    ['Destinations', regions.map((r) => [r, '#destinations'])],
    ['Regent', [['About us', '#about'], ['How it works', '#how-it-works'], ['Reviews', '#reviews'], ['Blog', '#blog'], ['Contact us', '#contact']]],
    ['Follow us', [['Instagram', site.social.instagram], ['Facebook', site.social.facebook]]],
  ];
  return (
    <footer className="v4-ink v4-foot" data-tone="dark">
      <div className="v4-wrap">
        <p className="v4-foot__mast">{site.name}</p>
        <div className="v4-foot__cols">
          {cols.map(([name, links]) => (
            <nav key={name} aria-label={name}>
              <h2>{name}</h2>
              <ul>{links.map(([label, href]) => <li key={label}><a href={href}>{label}</a></li>)}</ul>
            </nav>
          ))}
        </div>
        <div className="v4-foot__base">
          <p>© Regent Travels, since {site.founded}</p>
          <p>Website designed by
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <a className="tpc" href="https://www.thepixelcollective.in/" target="_blank" rel="noopener" aria-label="The Pixel Collective, opens in a new tab"><img src="/credit/pixel-collective.svg" width="209" height="16" alt="" /></a>
          </p>
        </div>
      </div>
    </footer>
  );
}
