'use client';
// The bar of /v3 in this page's own type and buttons (Arun, 25 Dec): links on the left, the mark in the middle, one button
// on the right. The same list becomes a full-screen popover on a phone, where the two lists open in place.
// Links and their order come from the PRD. Everything is a placeholder until those pages exist.
import { useEffect, useState } from 'react';
import { RollLabel } from '../RollLabel';
import { Btn } from './Btn';

const LINKS: { label: string; href: string; items?: string[] }[] = [
  { label: 'Destinations', href: '#destinations', items: ['Africa', 'Asia', 'Europe', 'North America', 'Oceania', 'South America'] }, // draft: the PRD asks for continents without naming them
  { label: 'Experiences', href: '#experiences', items: ['Stories and Traditions', 'Northern Lights', 'Swiss Alps', 'Wilderness', 'Ice, Vast and Untouched', 'A Slice of Heaven', 'The Inca Trail', 'Edge of Space'] },
  { label: 'Our Story', href: '#story' },
  { label: 'Journal', href: '#journal' },
];

// eslint-disable-next-line @next/next/no-img-element
const Mark = () => <a className="v5-mark" href="/v5" aria-label="Regent Travels, home"><img src="/logo-white.svg" alt="" width={419} height={180} /><img src="/logo-colour.svg" alt="" width={419} height={180} /></a>; // the second is for light pages

export function Nav() {
  const [open, setOpen] = useState('');
  useEffect(() => { // a tap anywhere else closes the list
    const away = (e: PointerEvent) => { if (!(e.target as Element).closest('.v5-links')) setOpen(''); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, []);
  return (
    <header className="v5-top">
      <Mark />
      <button className="v5-burger" type="button" popoverTarget="v5-menu" aria-label="Open menu"><i /><i /></button>
      <nav id="v5-menu" popover="auto" aria-label="Main" onKeyDown={(e) => { if (e.key !== 'Escape') return; (e.target as Element).closest('.is-open')?.querySelector('button')?.focus(); setOpen(''); }}>
        <Mark />
        <button className="v5-burger" type="button" popoverTarget="v5-menu" popoverTargetAction="hide" aria-label="Close menu"><i /><i /></button>
        <ul className="v5-links">
          {LINKS.map(({ label, href, items }) => (
            <li
              key={label} className={open === label ? 'is-open' : undefined}
              onPointerEnter={(e) => { if (items && e.pointerType === 'mouse') setOpen(label); }}
              onPointerLeave={(e) => { if (e.pointerType === 'mouse') setOpen(''); }}
              onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(''); }}
            >
              {items ? (
                <>
                  <button className="v5-link" type="button" aria-expanded={open === label} aria-controls={`v5-${label}`} onClick={() => setOpen(open === label ? '' : label)}>
                    <RollLabel text={label} />
                    <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5" /></svg>
                  </button>
                  <div className="v5-drop" id={`v5-${label}`}><ul>{items.map((item) => <li key={item}><a href={href}><RollLabel text={item} /></a></li>)}</ul></div>
                </>
              ) : <a className="v5-link" href={href}><RollLabel text={label} /></a>}
            </li>
          ))}
        </ul>
        <Btn>Plan Your Journey</Btn>
      </nav>
    </header>
  );
}
