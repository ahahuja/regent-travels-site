// Footer (Arun, 13 Dec): ink ground; link columns, contact, socials and the Google rating on top; a giant
// "Regent Travels" wordmark along the bottom edge whose letters rise in as you arrive (FooterMotion).
import { site, climb } from '@/data/site';
import { regions } from '@/data/destinations';
import { GoogleMark, Star } from './Tunnel';
import { FooterMotion } from './FooterMotion';

const cols = [
  { title: 'Experiences', links: climb.stops.map((s) => ({ label: s.place, href: s.href })) },
  { title: 'Destinations', links: regions.map((r) => ({ label: r, href: '#destinations' })) },
  { title: 'Regent', links: [
    { label: 'About us', href: '#about' }, { label: 'How it works', href: '#how-it-works' },
    { label: 'Reviews', href: '#reviews' }, { label: 'Blog', href: '#blog' }, { label: 'Contact us', href: '#contact' },
  ] },
];

export function Footer() {
  const { rating, phones, email, social } = site;
  return (
    <footer className="ft" data-tone="dark">
      <div className="ft__top">
        <div className="ft__intro">
          <p className="ft__tag">{site.tagline}. Planning journeys from Mumbai since {site.founded}.</p>
          <p className="ft__rating"><span className="ft__stars">{[1, 1, 1, 1, 0.9].map((f, i) => <Star key={i} fill={f} />)}</span>
            {rating.score} on <GoogleMark /> from {rating.count} reviews</p>
        </div>
        {cols.map((c) => (
          <nav key={c.title} className="ft__col" aria-label={c.title}>
            <h2 className="ft__h">{c.title}</h2>
            <ul>{c.links.map((l) => <li key={l.label}><a href={l.href}>{l.label}</a></li>)}</ul>
          </nav>
        ))}
        <div className="ft__col">
          <h2 className="ft__h">Talk to us</h2>
          <ul>
            {phones.map((p) => <li key={p}><a href={`tel:${p.replace(/\s/g, '')}`}>{p}</a></li>)}
            <li><a href={`mailto:${email}`}>{email}</a></li>
            <li className="ft__social"><a href={social.instagram} rel="noopener" target="_blank">Instagram</a><a href={social.facebook} rel="noopener" target="_blank">Facebook</a></li>
          </ul>
        </div>
      </div>
      <div className="ft__base">
        <p>© Regent Travels, since {site.founded}. All rights reserved.</p>
        <p className="ft__credit">Website designed by
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <a className="tpc" href="https://www.thepixelcollective.in/" target="_blank" rel="noopener" aria-label="The Pixel Collective, opens in a new tab"><img src="/credit/pixel-collective.svg" width="209" height="16" alt="" /></a>
        </p>
        <a href="#">Back to top</a>
      </div>
      <p className="ft__mark" aria-hidden="true">{[...site.name].map((ch, i) => <span key={i}>{ch === ' ' ? ' ' : ch}</span>)}</p>
      <FooterMotion />
    </footer>
  );
}
