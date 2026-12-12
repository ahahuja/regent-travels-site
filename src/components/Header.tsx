import { FlightCta } from './FlightCta';
import { RollLabel } from './RollLabel';
import { site } from '@/data/site';

// Header bar after vita-travel.webflow.io: frosted full-width bar, logo cell, text links, CTA cell.
export function Header() {
  return (
    <header className="header">
      <a href="#main" className="header__brand" aria-label={`${site.name}, home`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="header__logo" src="/logo-colour.svg" alt="" width={381} height={180} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="header__logo header__logo--white" src="/logo-white.svg" alt="" width={381} height={180} aria-hidden="true" />
      </a>
      <nav aria-label="Main" className="header__nav">
        <ul>
          {site.nav.map((n) => (
            <li key={n.href}><a href={n.href} className="nav-link"><RollLabel text={n.label} /></a></li>
          ))}
        </ul>
      </nav>
      <div className="header__cta-cell">
        <FlightCta href="#contact" label="Plan a trip" className="header__cta" />
      </div>
    </header>
  );
}
