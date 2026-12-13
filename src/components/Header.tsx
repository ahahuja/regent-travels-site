'use client';
// Header bar after vita-travel.webflow.io: logo cell | links | CTA cell, clear at the top, glass from the first
// scroll. Links per Arun's screenshot: uppercase, Experiences and Destinations open a dropdown (hover or click).
// Phones: the plane CTA becomes a hamburger that opens a full-screen menu (after Vita: dark panel, very large
// links with a faint "+", full-width white pill near the bottom).
// Like the AI bar (Arun, 13 Dec): the bar steps away while scrolling down and comes back on scroll up.
import { useEffect, useRef, useState } from 'react';
import { FlightCta } from './FlightCta';
import { RollLabel } from './RollLabel';
import { site } from '@/data/site';
import { startScroll, stopScroll } from '@/engine';
import { hideLine } from '@/motion/hideLine';

const Chevron = () => (
  <svg className="nav-chev" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export function Header() {
  const [drop, setDrop] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [acc, setAcc] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setDrop(null); setMenu(false); } };
    const onDoc = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('.nav-item')) setDrop(null); };
    addEventListener('keydown', onKey); document.addEventListener('click', onDoc);
    return () => { removeEventListener('keydown', onKey); document.removeEventListener('click', onDoc); };
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', menu);
    if (menu) stopScroll(); else startScroll();
  }, [menu]);

  // Hide on scroll down, show on scroll up (never while a menu is open or focus is inside the bar).
  const bar = useRef<HTMLElement>(null);
  const busy = useRef(false);
  useEffect(() => { busy.current = menu || drop !== null; }, [menu, drop]);
  useEffect(() => {
    let last = scrollY, acc = 0;
    const onScroll = () => {
      const el = bar.current; if (!el) return;
      const y = scrollY, d = y - last; last = y;
      if (busy.current || el.contains(document.activeElement)) { el.classList.remove('is-away'); acc = 0; return; }
      acc = Math.sign(d) === Math.sign(acc) ? acc + d : d; // small jitters don't flip it
      if (y < hideLine()) el.classList.remove('is-away');
      else if (acc > 6) el.classList.add('is-away');
      else if (acc < -6) el.classList.remove('is-away');
    };
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);

  // Each part of the bar (logo, links, CTA) reads what sits behind it and switches to white on dark ground
  // (photos, the WebGL panel, the departures board, the dark menu) and to ink on light ground (Arun, 13 Dec).
  useEffect(() => {
    const DARK = '.hero__stage, .xp__media, .dep__board, [data-tone="dark"]';
    let raf = 0;
    const tone = () => {
      raf = 0;
      const el = bar.current; if (!el) return;
      // Every [data-zone] on the page (bar parts here, the AI bar field) samples the page behind its own middle.
      const parts = document.querySelectorAll<HTMLElement>('[data-zone]');
      parts.forEach((part) => {
        const r = part.getBoundingClientRect(); if (!r.width) return;
        const y = Math.max(2, Math.min(innerHeight - 2, r.top + r.height / 2));
        let dark = 0;
        const xs = [0.2, 0.5, 0.8].map((f) => r.left + r.width * f);
        xs.forEach((x) => {
          const hit = document.elementsFromPoint(x, y).find((n) => !el.contains(n) && !n.closest('.askbar'));
          if (hit?.closest(DARK)) dark++;
        });
        part.classList.toggle('on-dark', dark >= 2);
      });
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(tone); };
    ask();
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    const t = setInterval(ask, 400); // pinned/animated sections can move under a still page
    return () => { removeEventListener('scroll', ask); removeEventListener('resize', ask); clearInterval(t); cancelAnimationFrame(raf); };
  }, []);

  const close = () => { setMenu(false); setDrop(null); };

  return (
    <header className="header" ref={bar}>
      <a href="#main" className="header__brand" data-zone aria-label={`${site.name}, home`} onClick={close}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="header__logo" src="/logo-colour.svg" alt="" width={381} height={180} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="header__logo header__logo--white" src="/logo-white.svg" alt="" width={381} height={180} aria-hidden="true" />
      </a>
      <nav aria-label="Main" className="header__nav">
        <ul>
          {site.nav.map((n) => n.items ? (
            <li key={n.label} data-zone className={`nav-item has-drop${drop === n.label ? ' is-open' : ''}`}
              onMouseEnter={() => setDrop(n.label)} onMouseLeave={() => setDrop(null)}>
              <button type="button" className="nav-link" aria-expanded={drop === n.label} aria-controls={`drop-${n.label}`}
                onClick={() => setDrop((d) => (d === n.label ? null : n.label))}>
                <RollLabel text={n.label} /><Chevron />
              </button>
              <div className="nav-drop" id={`drop-${n.label}`}>
                <ul>{n.items.map((it) => <li key={it.label}><a href={it.href} className="nav-drop__link" onClick={close}><RollLabel text={it.label} /></a></li>)}</ul>
              </div>
            </li>
          ) : (
            <li key={n.label} data-zone className="nav-item"><a href={n.href} className="nav-link"><RollLabel text={n.label} /></a></li>
          ))}
        </ul>
      </nav>
      <div className="header__cta-cell" data-zone>
        <FlightCta href="#contact" label="Plan a trip" className="header__cta" />
        <button type="button" className="burger" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} aria-controls="mobile-menu" onClick={() => setMenu((m) => !m)}>
          <i /><i />
        </button>
      </div>

      <div className="mmenu" id="mobile-menu" hidden={!menu}>
        <nav aria-label="Mobile" className="mmenu__nav">
          <ul>
            {site.nav.map((n) => (
              <li key={n.label} className="mmenu__item">
                {n.items ? (
                  <>
                    <button type="button" className="mmenu__link" aria-expanded={acc === n.label} onClick={() => setAcc((a) => (a === n.label ? null : n.label))}>
                      <span className="mmenu__plus" aria-hidden="true">+</span>{n.label}
                    </button>
                    <ul className="mmenu__sub" hidden={acc !== n.label}>
                      {n.items.map((it) => <li key={it.label}><a href={it.href} onClick={close}>{it.label}</a></li>)}
                    </ul>
                  </>
                ) : <a href={n.href} className="mmenu__link" onClick={close}><span className="mmenu__plus" aria-hidden="true">+</span>{n.label}</a>}
              </li>
            ))}
          </ul>
        </nav>
        <div className="mmenu__foot">
          <FlightCta href="#contact" label="Plan a trip" className="mmenu__cta" />
          <p className="mmenu__contact">
            <a href={`tel:${site.phones[0].replace(/\s/g, '')}`}>{site.phones[0]}</a>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </p>
        </div>
      </div>
    </header>
  );
}
