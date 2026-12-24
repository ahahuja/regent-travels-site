import type { Metadata } from 'next';
import { Bricolage_Grotesque, Source_Serif_4 } from 'next/font/google';
import { About, Close, Cover, Destinations, Experiences, Footer, Letters, Partners, Steps } from '@/components/v4/Sections';
import { V4Motion } from '@/components/v4/V4Motion';
import './v4.css';

// Homepage v4 (Arun, 24 Dec): a copy of the homepage redesigned with the Hallmark skill as a bold travel magazine.
// The homepage at / stays as it is: change /v4 only in src/app/v4 and src/components/v4.
export const metadata: Metadata = {
  title: 'Homepage v4',
  robots: { index: false, follow: false },
};

const head = Bricolage_Grotesque({ subsets: ['latin'], display: 'swap', axes: ['opsz', 'wdth'] });
const serif = Source_Serif_4({ subsets: ['latin'], display: 'swap', axes: ['opsz'], style: ['normal', 'italic'] });

export default function HomeV4() {
  return (
    <div className="v4-page">
      {/* On :root so the shared header and loader pick it up too. */}
      <style>{`:root:has(.v4-page){--font-display:${head.style.fontFamily};--font-body:${serif.style.fontFamily}}`}</style>
      <Cover />
      <About />
      <Experiences />
      <Destinations />
      <Partners />
      <Letters />
      <Steps />
      <Close />
      <Footer />
      <V4Motion />
    </div>
  );
}
