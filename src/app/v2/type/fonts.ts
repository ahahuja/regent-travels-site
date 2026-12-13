// Font trial (Arun, 13 Dec): the same v2 page with a different display face. Clash Grotesk and Tanker are
// Fontshare (ITF Free Font License, self-hosting allowed; licence in ./fonts); the rest are Google Fonts.
import localFont from 'next/font/local';
import { Bricolage_Grotesque } from 'next/font/google';

const clash = localFont({ src: './fonts/ClashGrotesk-Variable.woff2', weight: '200 700', display: 'swap' });
const tanker = localFont({ src: './fonts/Tanker-Regular.woff2', weight: '400', display: 'swap' });
const bricolage = Bricolage_Grotesque({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], display: 'swap' });

export type Trial = { slug: string; name: string; family: string; weight?: number; tracking?: string; synth?: boolean };
export const trials: Trial[] = [
  { slug: 'bricolage', name: 'Bricolage Grotesque', family: bricolage.style.fontFamily, tracking: '-0.035em' },
  { slug: 'clash', name: 'Clash Grotesk', family: clash.style.fontFamily, weight: 600, tracking: '-0.02em' },
  { slug: 'tanker', name: 'Tanker', family: tanker.style.fontFamily, weight: 400, tracking: '0em', synth: false },
];
