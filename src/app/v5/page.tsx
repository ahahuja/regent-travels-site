import type { Metadata } from 'next';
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
import { fonts } from './fonts';
import './v5.css';

// Homepage from the PRD (Arun, 24 Dec), concept "One horizon", built one step at a time. Desktop first.
// It shares nothing visual with / or /v2 to /v4: change it only in src/app/v5, src/components/v5 and public/v5.
export const metadata: Metadata = {
  metadataBase: new URL('https://regenttravels.vercel.app'), // the share picture is only there until launch
  title: { absolute: 'Regent Travels | Extraordinary journeys, curated around you' },
  description: 'Regent Travels plans bespoke luxury journeys around you, from the Northern Lights and the Swiss Alps to the Inca Trail and the edge of space.',
  alternates: { canonical: '/v5' },
  robots: { index: false, follow: false },
};

export default function HomeV5() {
  return (
    <div className={`v5-page ${fonts}`}>
      {/* The loader: a cabin window with its shade down. Horizon.tsx lifts it and takes us through. First in the page, so that nothing shows before it. */}
      <link rel="preload" as="image" href="/v5/window.webp" media="(min-width: 601px)" fetchPriority="high" />
      <link rel="preload" as="image" href="/v5/window-small.webp" media="(max-width: 600px)" fetchPriority="high" />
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
      {process.env.VERCEL_ENV === 'production' && <script defer src="/_vercel/insights/script.js" />}{/* Vercel Web Analytics, without cookies */}
    </div>
  );
}
