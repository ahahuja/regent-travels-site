// Hero option v2: the same page as the homepage, with the Santorini film in place of the beach.
import type { Metadata } from 'next';
import { Hero } from '@/components/Hero';
import { site } from '@/data/site';

export const metadata: Metadata = {
  title: 'Regent Travels (hero option v2: Santorini)',
  robots: { index: false, follow: false },
};

export default function HomeV2() {
  return (
    <>
      <Hero hero={site.heroV2} />
      <section id="experiences" className="next-placeholder" aria-label="Experiences (coming next)">
        <p className="label">Section 2: Experiences, coming next</p>
      </section>
    </>
  );
}
