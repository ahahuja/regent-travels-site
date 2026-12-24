// The server-rendered sections of /v3, top to bottom. HeroMotion (shared) runs the opening film; V3Motion the rest.
import { closing, site, steps } from '@/data/site';
import { regions } from '@/data/destinations';
import { v3 } from '@/data/v3';
import { AskBar } from '../AskBar';
import { HeroMotion } from '../HeroMotion';
import { RollLabel } from '../RollLabel';
import { Photo } from './Photo';

const tel = (p: string) => `tel:${p.replace(/\s/g, '')}`;
const Button = ({ href, label, line }: { href: string; label: string; line?: boolean }) => (
  <a href={href} className={`btn v3-btn${line ? ' v3-btn--line' : ''}`} aria-label={label}><RollLabel text={label} /></a>
);

export function Opening() {
  const { title, text, cta, middle, last, lastCta, frames } = v3.opening;
  return (
    // The hero__* class names are the hooks HeroMotion drives.
    <section className="hero hero--santorini v3-open" aria-labelledby="v3-title">
      <div className="hero__stage">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hero__first" src={`${frames.desktop.dir}/f000.webp`} alt="" width={1700} height={956} data-critical fetchPriority="high" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hero__poster" src="/hero-santorini/poster.webp" alt="The blue-domed churches and white houses of Oia, Santorini" width={1600} height={900} />
        <canvas className="hero__canvas" aria-hidden="true" />
        <div className="hero__scrim" aria-hidden="true" />
        <div className="hero__beat hero__beat--0 v3-beat" data-beat="0,0.24">
          <h1 id="v3-title" data-ink>{title}</h1>
          <p data-ink-block>{text}</p>
          <div data-ink-block><Button href="#contact" label={cta} line /></div>
        </div>
        <div className="hero__beat v3-beat" data-beat="0.38,0.6"><p className="v3-beat__line" data-ink>{middle}</p></div>
        <div className="hero__beat v3-beat" data-beat="0.76,1.01">
          <p className="v3-beat__line" data-ink>{last}</p>
          <div data-ink-block><Button href="#experiences" label={lastCta} line /></div>
        </div>
      </div>
      <HeroMotion frames={frames} />
    </section>
  );
}

export function About() {
  const { title, text, facts } = v3.about;
  return (
    <section id="about" className="v3-about" aria-labelledby="v3-about-title">
      <h2 id="v3-about-title" className="v3-h2">{title}</h2>
      <p>{text}</p>
      <dl>{facts.map(([k, n]) => <div key={k}><dt>{k}</dt><dd>{n}</dd></div>)}</dl>
    </section>
  );
}

export function Experiences() {
  const list = v3.experiences;
  return (
    <section id="experiences" className="v3-xp" data-tone="dark" aria-labelledby="v3-xp-title">
      <h2 id="v3-xp-title" className="sr-only">Signature experiences</h2>
      <div className="v3-xp__stage">
        <ol>
          {list.map((x) => (
            <li key={x.slug} className="v3-xp__cut">
              <div className="v3-xp__frame"><Photo photo={{ src: `/experiences/featured/${x.slug}.webp` }} alt={x.place} /></div>
              <div className="v3-xp__text">
                <h3>{x.name}</h3>
                <p>{x.line}</p>
                <Button href={x.href} label="Explore the journey" line />
              </div>
            </li>
          ))}
        </ol>
        <div className="v3-xp__nav" role="group" aria-label="Choose an experience">
          {list.map((x, i) => <button key={x.slug} type="button" data-i={i}>{x.place.split(',')[0]}</button>)}
        </div>
      </div>
    </section>
  );
}

export function Steps() {
  return (
    <section id="how-it-works" className="v3-steps" data-tone="dark" aria-labelledby="v3-steps-title">
      <h2 id="v3-steps-title" className="v3-h2">{v3.steps.title}</h2>
      <ol>{steps.passes.map((p) => <li key={p.word}><h3>{p.word}</h3><p>{p.text}</p></li>)}</ol>
    </section>
  );
}

export function Closing() {
  const { title, text } = v3.closing;
  return (
    <section id="contact" className="v3-close" data-tone="dark" aria-labelledby="v3-close-title">
      <div className="v3-close__stage">
        <Photo photo={{ src: closing.photo.desktop }} alt={closing.photo.alt} />
        <i className="v3-close__bar" /><i className="v3-close__bar" />
        <div className="v3-close__words">
          <h2 id="v3-close-title" className="v3-h2">{title}</h2>
          <p>{text}</p>
          <Button href={closing.cta.href} label={closing.cta.label} />
          <AskBar />
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const cols = [
    { title: 'Experiences', links: v3.experiences.map((x) => [x.place, x.href]) },
    { title: 'Destinations', links: regions.map((r) => [r, '#destinations']) },
    { title: 'Regent', links: [['About us', '#about'], ['How it works', '#how-it-works'], ['Reviews', '#reviews'], ['Blog', '#blog'], ['Contact us', '#contact']] },
  ];
  return (
    <footer className="v3-foot" data-tone="dark">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="v3-foot__logo" src="/logo-white.svg" alt={site.name} width={419} height={180} loading="lazy" />
      <p className="v3-foot__contact">
        {site.phones.map((p) => <a key={p} href={tel(p)}>{p}</a>)}
        <a href={`mailto:${site.email}`}>{site.email}</a>
      </p>
      <div className="v3-foot__cols">
        {cols.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2>{c.title}</h2>
            <ul>{c.links.map(([label, href]) => <li key={label}><a href={href}>{label}</a></li>)}</ul>
          </nav>
        ))}
        <nav aria-label="Follow us">
          <h2>Follow us</h2>
          <ul>
            <li><a href={site.social.instagram} rel="noopener" target="_blank">Instagram</a></li>
            <li><a href={site.social.facebook} rel="noopener" target="_blank">Facebook</a></li>
          </ul>
        </nav>
      </div>
      <div className="v3-foot__base">
        <p>© Regent Travels, since {site.founded}. All rights reserved.</p>
        <p>Website designed by
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <a className="tpc" href="https://www.thepixelcollective.in/" target="_blank" rel="noopener" aria-label="The Pixel Collective, opens in a new tab"><img src="/credit/pixel-collective.svg" width="209" height="16" alt="" /></a>
        </p>
      </div>
    </footer>
  );
}
