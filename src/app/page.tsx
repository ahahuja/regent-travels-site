import { Fraunces } from 'next/font/google';
import { Departures } from '@/components/Departures';
import { Boarding } from '@/components/Boarding';
import { Closing } from '@/components/Closing';
import { DestMarquee } from '@/components/DestMarquee';
import { Footer } from '@/components/Footer';
import { Climb } from '@/components/Climb';
import { Experiences } from '@/components/Experiences';
import { Hero } from '@/components/Hero';
import { Passport } from '@/components/Passport';
import { Dawn } from '@/components/Dawn';
import { Partners } from '@/components/Partners';
import { AskBar } from '@/components/AskBar';
import { Tunnel } from '@/components/Tunnel';
import { experiencesV3, heroSantoriniV3, tunnelV3 } from '@/data/site';

// Homepage (Arun, 13 Dec: v3 became the main page). Formerly /v3: a copy of /v2 with the display face set in Fraunces Regular 400, and Fraunces 400 Italic
// for selected phrases (*…* in the copy). Body, nav, buttons and the AI bar stay Inter Tight.
const fraunces = Fraunces({ subsets: ['latin'], style: ['normal', 'italic'], axes: ['opsz', 'SOFT', 'WONK'], display: 'swap' });


const sel = ':is(.hero__line,.hero__title,.tunnel__title,.tunnel__num,.tunnel__score,.mmenu__link,.loader__count,.xp__title,.xp__name,.alt__num,.dep__title,.dep__name,.pp__title,.bp-sec__title,.bp__word,.bp__stubnum,.ws__title,.ft__mark,.dw__title,.dw__name)';
const css = `:root{--f-display:${fraunces.style.fontFamily}, Georgia, serif}
${sel}{font-weight:400 !important;letter-spacing:-0.012em !important;font-variation-settings:'SOFT' 0,'WONK' 0;font-optical-sizing:auto}
.hero__title,.hero__line{line-height:1.02 !important}
.tunnel__title{line-height:1.04 !important}
.tunnel__num{font-variant-numeric:lining-nums tabular-nums}
${sel} .it,${sel}.it{font-style:italic;font-weight:400}`;

export default function Home() {
  return (
    <>
      <style>{css}</style>
      <Hero hero={heroSantoriniV3} variant="santorini" />
      <Tunnel data={tunnelV3} marquee />
      {/* Section 3 is now the altitude climb (Arun, 13 Dec); ?xp=index brings back the pinned index for comparison. */}
      <Climb />
      <Experiences data={experiencesV3} id="experiences-index" />
      <Departures />
      <Passport />
      <Partners />
      <Dawn />
      <Boarding />
      <DestMarquee />
      <Closing />
      <Footer />
      <AskBar />
    </>
  );
}
