import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { Difference } from '@/components/v5/Difference';
import { Dusk } from '@/components/v5/Dusk';
import { Horizon } from '@/components/v5/Horizon';
import { How } from '@/components/v5/How';
import { Journeys } from '@/components/v5/Journeys';
import { Keys } from '@/components/v5/Keys';
import { Nav } from '@/components/v5/Nav';
import { Places } from '@/components/v5/Places';
import { Post } from '@/components/v5/Post';
import { Sea } from '@/components/v5/Sea';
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
      <Nav />
      <Horizon />
      <Places />
      <Difference />
      <Journeys />
      <How />
      <Keys />
      <Post />
      <Sea />
      <Dusk />
      <div className="v5-veil" aria-hidden="true"><i /></div>
    </div>
  );
}
