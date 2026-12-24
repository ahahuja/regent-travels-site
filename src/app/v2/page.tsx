import type { Metadata } from 'next';
import { Figtree } from 'next/font/google';
import { About, Closing, Faq, Footer, Opening, Reviews, Stays, Steps } from '@/components/v2/Sections';
import { Climb } from '@/components/v2/Climb';
import { Places } from '@/components/v2/Places';
import { V2Motion } from '@/components/v2/V2Motion';
import './v2.css';

// Homepage v2 (Arun, 24 Dec): a copy of the homepage redesigned with the design-taste-frontend skill. The homepage at /
// stays as it is: change /v2 only in src/app/v2, src/components/v2 and src/data/v2.ts, never in the shared files.
export const metadata: Metadata = {
  title: 'Homepage v2',
  robots: { index: false, follow: false },
};

const figtree = Figtree({ subsets: ['latin'], display: 'swap' });

export default function HomeV2() {
  return (
    <div className="v2-page">
      {/* On :root so the shared header and loader pick it up too. */}
      <style>{`:root:has(.v2-page){--f-display:${figtree.style.fontFamily},system-ui,sans-serif;--f-body:var(--f-display)}`}</style>
      <Opening />
      <About />
      <Climb />
      <Places />
      <Stays />
      <Reviews />
      <Steps />
      <Faq />
      <Closing />
      <Footer />
      <V2Motion />
    </div>
  );
}
