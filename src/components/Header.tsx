import { site } from '@/data/site';

// Placeholder wordmark until the real logo file is in /public. Corner layout keeps the hero clear.
export function Header() {
  return (
    <header className="header">
      <a href="#main" className="header__brand" aria-label={`${site.name}, home`}>
        <span className="header__mark" aria-hidden="true">R</span>
        <span className="header__word">Regent<em>Travels</em></span>
      </a>
      <nav aria-label="Main" className="header__nav">
        <ul>
          {site.nav.map((n) => (
            <li key={n.href}><a href={n.href} className="link-roll" data-text={n.label}><span>{n.label}</span></a></li>
          ))}
        </ul>
      </nav>
      <a href="#contact" className="btn btn--ghost header__cta" data-magnetic="0.25">
        <span className="btn__label" data-text="Plan my journey"><span>Plan my journey</span></span>
      </a>
    </header>
  );
}
