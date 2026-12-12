// All homepage content lives here. Real content comes from regenttravels.net (Dec 2026).
// Items marked placeholder: true need the owner's confirmation or replacement.
export const site = {
  name: 'Regent Travels',
  url: 'https://regenttravels.net',
  tagline: 'Your trusted partner for exclusive journeys',
  description:
    'Regent Travels plans tailor-made journeys, luxury stays and once-in-a-lifetime experiences from Mumbai, from the Maldives to Antarctica. Planning trips since 2008.',
  founded: 2008,
  phones: ['+91 98193 16984', '+91 88798 50081'],
  email: 'info@regenttravels.net',
  social: {
    instagram: 'https://www.instagram.com/regenttravels/',
    facebook: 'https://www.facebook.com/Regentttravels/',
  },
  rating: { score: 4.9, count: '150+', source: 'Google' },
  nav: [
    { label: 'Experiences', href: '#experiences' },
    { label: 'Destinations', href: '#destinations' },
    { label: 'Why Regent', href: '#why' },
    { label: 'Contact', href: '#contact' },
  ],
  hero: {
    // Scroll beats over the flight (progress 0 to 1 of the pinned hero). Final beat holds the h1.
    beats: [
      { at: [0, 0.07], label: 'Regent Travels, since 2008', line: 'Every great journey starts above the clouds.' },
      { at: [0.33, 0.47], label: 'Tailor-made', line: 'Planned around you, from the first idea to the last mile.' },
      { at: [0.55, 0.7], label: '70+ countries', line: 'Some places are worth coming down for.' },
    ],
    title: 'Welcome to Regent Travels',
    lede: 'Your trusted partner for exclusive journeys. Tailor-made itineraries, luxury stays and experiences you will talk about for years.',
    frames: { desktop: { dir: '/hero/desktop', count: 157 }, mobile: { dir: '/hero/mobile', count: 79 } },
    poster: { src: '/hero/poster.webp', alt: 'A palm-lined tropical beach with turquoise water, granite boulders and a green headland' },
    cue: 'Scroll to descend',
    variant: '',
  },
  // Hero option v2 (/v2): the same arrival on Arun's Santorini film. Through a whitewashed arch in Oia,
  // down to the terrace, then out over the caldera to the blue domes.
  // Frames: 0-7 s @10fps (lane, arch, steps), 7-11 s @4fps (slow terrace stretch), 11-20 s @8fps (village, domes).
  heroV2: {
    beats: [
      { at: [0, 0.07], label: 'Regent Travels, since 2008', line: 'Every great journey begins with a doorway.' },
      { at: [0.33, 0.47], label: 'Tailor-made', line: 'Planned around you, from the first idea to the last mile.' },
      { at: [0.55, 0.7], label: '70+ countries', line: 'Some places stay with you long after you leave.' },
    ],
    title: 'Welcome to Regent Travels',
    lede: 'Your trusted partner for exclusive journeys. Tailor-made itineraries, luxury stays and experiences you will talk about for years.',
    frames: { desktop: { dir: '/hero-v2/desktop', count: 158 }, mobile: { dir: '/hero-v2/mobile', count: 79 } },
    poster: { src: '/hero-v2/poster.webp', alt: 'The blue domes and white houses of Oia, Santorini, above the deep blue caldera' },
    cue: 'Scroll to explore',
    variant: 'santorini',
  },
};

export type Site = typeof site;
