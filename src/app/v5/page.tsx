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
      {/* The loader: a cabin window with its shade down. Horizon.tsx lifts it and takes us through. First in the page, so that nothing shows before it. */}
      <link rel="preload" as="image" href="/v5/window.webp" fetchPriority="high" />
      <div className="v5-veil" aria-hidden="true"><div className="v5-cabin"><i className="v5-wall" /><i className="v5-pane" /><i className="v5-frame" /><i className="v5-dim" /><div className="v5-recess"><i className="v5-shade" /></div><i className="v5-leak" /></div></div>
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
    </div>
  );
}
