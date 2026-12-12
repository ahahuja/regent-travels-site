import { site } from '@/data/site';

// Linnea-style header: logo left, menu in a soft pill, primary action right.
export function Header() {
  return (
    <header className="header">
      <a href="#main" className="header__brand" aria-label={`${site.name}, home`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="" width={381} height={180} />
      </a>
      <nav aria-label="Main" className="header__nav">
        <ul>
          {site.nav.map((n) => (
            <li key={n.href}><a href={n.href} className="link-roll" data-text={n.label}><span>{n.label}</span></a></li>
          ))}
        </ul>
      </nav>
      <a href="#contact" className="btn btn--solid header__cta" data-magnetic="0.2">
        <span className="btn__label" data-text="Plan a trip"><span>Plan a trip</span></span>
      </a>
    </header>
  );
}
