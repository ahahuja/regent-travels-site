// The static sections of /v2, top to bottom. Motion for all of them lives in V2Motion.
import { climb, closing, partners, passport, site, steps } from '@/data/site';
import { regions } from '@/data/destinations';
import { v2 } from '@/data/v2';
import { AskBar } from '../AskBar';
import { FlightCta } from '../FlightCta';

const tel = (p: string) => `tel:${p.replace(/\s/g, '')}`;

export function Opening() {
  const { title, context, frames } = v2.opening;
  const { dir, from } = frames.desktop;
  return (
    // hero--santorini is the marker the shared star loader looks for.
    <section className="v2-open hero--santorini" aria-labelledby="v2-title">
      <div className="v2-open__stage">
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet={`${frames.mobile.dir}/f${String(frames.mobile.from).padStart(3, '0')}.webp`} />
          <img src={`${dir}/f${String(from).padStart(3, '0')}.webp`} alt="The sea off Santorini, with the white houses of Oia on the cliff" width={1700} height={956} data-critical fetchPriority="high" />
        </picture>
        <canvas aria-hidden="true" />
        <div className="v2-open__words">
          <h1 id="v2-title">{title.map((l) => <span key={l}>{l} </span>)}</h1>
          <p>{context}</p>
        </div>
        <FlightCta href="#contact" label="Plan a trip" className="v2-cta v2-open__cta" />
      </div>
    </section>
  );
}

export function About() {
  const { title, text, facts } = v2.about;
  return (
    <section id="about" className="v2-about" aria-labelledby="v2-about-title">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="v2-about__photo" src="/hero-santorini/desktop/f000.webp" alt="A white archway in Oia with pink bougainvillea, open to the sea" width={1700} height={956} loading="lazy" />
      <h2 id="v2-about-title" className="v2-h2">{title}</h2>
      <p className="v2-about__text">{text}</p>
      <dl className="v2-about__facts">{facts.map(([k, n]) => <div key={k}><dt>{k}</dt><dd>{n}</dd></div>)}</dl>
    </section>
  );
}

export function Stays() {
  return (
    <section className="v2-stays" aria-labelledby="v2-stays-title">
      <h2 id="v2-stays-title" className="v2-h2">{v2.stays.title}</h2>
      <p>{v2.stays.text}</p>
      <ul>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {partners.logos.map((l) => <li key={l.name}><img src={l.src} alt={l.name} loading="lazy" decoding="async" /></li>)}
      </ul>
    </section>
  );
}

export function Reviews() {
  const [first, ...rest] = passport.reviews;
  const { score, count } = site.rating;
  return (
    <section id="reviews" className="v2-reviews" aria-labelledby="v2-reviews-title">
      <h2 id="v2-reviews-title" className="v2-h2">{score} on Google, from {count} reviews</h2>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="v2-reviews__photo" src="/globe/japan.webp" alt="Two people in kimono on a street in Kyoto at dusk" width={900} height={601} loading="lazy" />
      <figure className="v2-reviews__first">
        <blockquote>{first.quote}</blockquote>
        <figcaption>{first.name}, {first.stamp}</figcaption>
      </figure>
      <div className="v2-reviews__rest">
        {rest.map((r) => (
          <figure key={r.name}>
            <blockquote>{r.quote}</blockquote>
            <figcaption>{r.name}{r.stamp !== 'Regent' && `, ${r.stamp}`}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function Steps() {
  return (
    <section id="how-it-works" className="v2-steps" data-tone="dark" aria-labelledby="v2-steps-title">
      <h2 id="v2-steps-title" className="v2-h2">{v2.steps.title}</h2>
      <ol className="v2-ticket">
        {steps.passes.map((p) => (
          <li key={p.word}>
            <h3>{p.word}</h3>
            <p>{p.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Faq() {
  return (
    <section className="v2-faq" aria-labelledby="v2-faq-title">
      <h2 id="v2-faq-title" className="v2-h2">{v2.faq.title}</h2>
      <div>
        {v2.faq.items.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
      </div>
    </section>
  );
}

export function Closing() {
  const { title, text } = v2.closing;
  return (
    <section id="contact" className="v2-close" aria-labelledby="v2-close-title">
      <div className="v2-window">
        <div className="v2-window__glass">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={closing.photo.mobile} alt={closing.photo.alt} width={1000} height={1600} loading="lazy" decoding="async" />
          <span className="v2-window__shade" aria-hidden="true" />
        </div>
      </div>
      <div className="v2-close__words">
        <h2 id="v2-close-title" className="v2-h2">{title}</h2>
        <p>{text}</p>
        <FlightCta href={closing.cta.href} label={closing.cta.label} className="v2-cta" />
        <p className="v2-close__contact">
          {site.phones.map((p) => <a key={p} href={tel(p)}>{p}</a>)}
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </p>
        <AskBar />
      </div>
    </section>
  );
}

export function Footer() {
  const cols = [
    { title: 'Experiences', links: climb.stops.map((s) => [s.place, s.href]) },
    { title: 'Destinations', links: regions.map((r) => [r, '#destinations']) },
    { title: 'Regent', links: [['About us', '#about'], ['How it works', '#how-it-works'], ['Reviews', '#reviews'], ['Blog', '#blog'], ['Contact us', '#contact']] },
  ];
  return (
    <footer className="v2-foot" data-tone="dark">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="v2-foot__logo" src="/logo-white.svg" alt={site.name} width={419} height={180} loading="lazy" />
      {cols.map((c) => (
        <nav key={c.title} aria-label={c.title}>
          <h2>{c.title}</h2>
          <ul>{c.links.map(([label, href]) => <li key={label}><a href={href}>{label}</a></li>)}</ul>
        </nav>
      ))}
      <div>
        <h2>Contact</h2>
        <ul>
          {site.phones.map((p) => <li key={p}><a href={tel(p)}>{p}</a></li>)}
          <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
          <li><a href={site.social.instagram} rel="noopener" target="_blank">Instagram</a></li>
          <li><a href={site.social.facebook} rel="noopener" target="_blank">Facebook</a></li>
        </ul>
      </div>
      <div className="v2-foot__base">
        <p>© Regent Travels, since {site.founded}. All rights reserved.</p>
        <p>Website designed by
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <a className="tpc" href="https://www.thepixelcollective.in/" target="_blank" rel="noopener" aria-label="The Pixel Collective, opens in a new tab"><img src="/credit/pixel-collective.svg" width="209" height="16" alt="" /></a>
        </p>
      </div>
    </footer>
  );
}
