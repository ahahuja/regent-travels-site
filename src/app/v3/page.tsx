import type { Metadata } from 'next';
import { Jost } from 'next/font/google';
import { Partners } from '@/components/Partners';
import { About, Closing, Experiences, Footer, Opening, Steps } from '@/components/v3/Sections';
import { Regions } from '@/components/v3/Regions';
import { Reviews } from '@/components/v3/Reviews';
import { V3Motion } from '@/components/v3/V3Motion';
import './v3.css';

// Homepage v3 (Arun, 24 Dec): a copy of the homepage redesigned from Inspo references, cinematic after Belmond. The
// homepage at / stays as it is: change /v3 only in src/app/v3, src/components/v3 and src/data/v3.ts.
export const metadata: Metadata = {
  title: 'Homepage v3',
  robots: { index: false, follow: false },
};

const jost = Jost({ subsets: ['latin'], display: 'swap' });

export default function HomeV3() {
  return (
    <div className="v3-page">
      {/* On :root so the shared header and loader pick it up too. */}
      <style>{`:root:has(.v3-page){--f-display:${jost.style.fontFamily},system-ui,sans-serif;--f-body:var(--f-display)}`}</style>
      <Opening />
      <About />
      <Experiences />
      <Regions />
      <Partners />
      <Reviews />
      <Steps />
      <Closing />
      <Footer />
      <V3Motion />
    </div>
  );
}
