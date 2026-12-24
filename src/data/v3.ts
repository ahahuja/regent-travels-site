// Copy for the /v3 homepage. Trips, reviews, partners, steps and contacts are read from site.ts.
// Photos in /public/v3 are from Unsplash (Moraine Lake, Sydney Harbour, Tanah Lot, Railay, Phi Phi): replace with
// Regent's own where it has them.
import { experiences, passport } from './site';
import type { Region } from './destinations';

const xp = (slug: string) => ({ src: `/experiences/featured/${slug}.webp` });
const own = (name: string) => ({ src: `/v3/${name}.webp`, small: `/v3/${name}-s.webp` });
export type Photo = { src: string; small?: string };

const review = (stamp: string, photo: Photo) => ({ ...passport.reviews.find((r) => r.stamp === stamp)!, photo });

export const v3 = {
  opening: {
    title: 'Journeys made for you',
    text: 'Your trusted partner for exclusive journeys, since 2008.',
    cta: 'Plan a trip',
    middle: 'Planned around you, from the first idea to the last mile',
    last: 'Some views are worth every step',
    lastCta: 'See our experiences',
    frames: { desktop: { dir: '/hero-santorini/desktop', count: 157 }, mobile: { dir: '/hero-santorini/mobile', count: 79 } },
  },
  about: {
    title: 'Every detail, taken care of',
    text: 'We plan tailor-made itineraries, luxury stays and visa help, with 24/7 support on every trip.',
    facts: [['Since', '2008'], ['Customers', '11K+'], ['On Google, 150+ reviews', '4.9'], ['Partners worldwide', '2K+']],
  },
  // A film cut: near, far, warm, cold, so no two neighbours look alike.
  experiences: ['maldives', 'swiss-alps', 'masai-mara', 'antarctica', 'malawi', 'machu-picchu', 'edge-of-space', 'northern-lights']
    .map((slug) => experiences.items.find((x) => x.slug === slug)!),
  regions: {
    Asia: own('thailand'), Europe: xp('swiss-alps'), 'North America': own('canada'),
    'South America': xp('machu-picchu'), Africa: xp('masai-mara'), Australia: own('australia'),
  } as Record<Region, Photo>,
  reviews: [
    review('Greece', { src: '/hero-santorini/desktop/f045.webp' }), review('Maldives', xp('maldives')),
    review('Bali', own('bali')), review('Phuket', own('phuket')),
  ],
  steps: { title: 'Three simple steps' },
  closing: { title: 'Where would you like to go?', text: 'Send us your destination, dates and number of travellers. We reply with a personalised quote.' },
};
