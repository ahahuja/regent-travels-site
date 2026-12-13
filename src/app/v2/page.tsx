import type { Metadata } from 'next';
import { Hero } from '@/components/Hero';
import { AskBar } from '@/components/AskBar';
import { Tunnel } from '@/components/Tunnel';
import { site } from '@/data/site';

// Hero option v2: the Santorini walk. Kept out of search until Arun picks a hero.
export const metadata: Metadata = {
  title: 'Regent Travels | Hero option v2 (Santorini)',
  robots: { index: false, follow: false },
};

export default function HomeV2() {
  return (
    <>
      <Hero hero={site.heroSantorini} variant="santorini" />
      <Tunnel />
      <section id="experiences" className="next-placeholder" aria-label="Experiences (coming next)">
        <p className="label">Section 2: Experiences, coming next</p>
      </section>
      <AskBar />
    </>
  );
}
