import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { Btn } from '@/components/v5/Btn';
import { Horizon } from '@/components/v5/Horizon';
import './v5.css';

// Homepage from the PRD (Arun, 24 Dec), concept "One horizon", built one step at a time. Desktop first.
// It shares nothing visual with / or /v2 to /v4: change it only in src/app/v5, src/components/v5 and public/v5.
export const metadata: Metadata = {
  title: 'One horizon',
  description: 'Extraordinary journeys, thoughtfully curated around you.',
  robots: { index: false, follow: false },
};

const outfit = localFont({ src: './fonts/outfit.woff2', weight: '100 900', display: 'swap', variable: '--v5-sans' });
const squarePeg = localFont({ src: './fonts/square-peg.woff2', weight: '400', display: 'swap', variable: '--v5-hand' });

export default function HomeV5() {
  return (
    <div className={`v5-page ${outfit.variable} ${squarePeg.variable}`}>
      <header className="v5-top">
        <a href="/v5" aria-label="Regent Travels, home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-white.svg" alt="" width={419} height={180} />
        </a>
        <button className="v5-burger" type="button" popoverTarget="v5-menu" aria-label="Open menu"><i /><i /></button>
        {/* On a phone this is a full-screen popover; on a wide screen v5.css lays the same links out in the bar. */}
        <nav id="v5-menu" popover="auto" aria-label="Main">
          <button className="v5-burger" type="button" popoverTarget="v5-menu" popoverTargetAction="hide" aria-label="Close menu"><i /><i /></button>
          <a href="#destinations">Destinations</a>
          <a href="#experiences">Experiences</a>
          <a href="#story">Our Story</a>
          <a href="#journal">Journal</a>
          <Btn>Plan Your Journey</Btn>
        </nav>
      </header>
      <Horizon />
      <div className="v5-veil" aria-hidden="true"><i /></div>
    </div>
  );
}
