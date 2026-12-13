import HomeV2 from '../page';
import { trials } from './fonts';

// Swaps the display face (headlines, nav, numbers) for the whole page; body text stays Inter Tight so the
// trials compare only the display face.
export function FontTrial({ slug }: { slug: string }) {
  const t = trials.find((x) => x.slug === slug)!;
  const sel = ':is(h1,h2,h3,.hero__line,.hero__title,.tunnel__title,.tunnel__num,.tunnel__score,.mmenu__link)';
  const w = t.weight ? `${sel}{font-weight:${t.weight} !important}` : '';
  const tr = t.tracking ? `${sel}{letter-spacing:${t.tracking} !important}` : '';
  const syn = t.synth === false ? 'html{font-synthesis:none}' : '';
  return (
    <>
      <style>{`:root{--f-display:${t.family}, 'Arial Narrow', sans-serif}${w}${tr}${syn}`}</style>
      <HomeV2 />
    </>
  );
}

export const trialMeta = (slug: string) => ({
  title: `Regent Travels | Font trial: ${trials.find((x) => x.slug === slug)!.name}`,
  robots: { index: false, follow: false },
});
