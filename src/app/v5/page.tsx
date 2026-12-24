import type { Metadata } from 'next';
import localFont from 'next/font/local';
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
        <nav aria-label="Main">
          <a href="#destinations">Destinations</a>
          <a href="#experiences">Experiences</a>
          <a href="#story">Our Story</a>
          <a href="#journal">Journal</a>
          <a className="v5-btn" href="#plan">Plan Your Journey</a>
        </nav>
      </header>
      <Horizon />
    </div>
  );
}
