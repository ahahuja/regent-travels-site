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
      { at: [0, 0.16], label: 'Regent Travels, since 2008', line: 'Every great journey starts above the clouds.' },
      { at: [0.34, 0.5], label: 'Tailor-made', line: 'Planned around you, from the first idea to the last mile.' },
      { at: [0.58, 0.74], label: '70+ countries', line: 'Some places are worth coming down for.' },
    ],
    title: 'Welcome to Regent Travels',
    lede: 'Your trusted partner for exclusive journeys. Tailor-made itineraries, luxury stays and experiences you will talk about for years.',
    frames: { desktop: { dir: '/hero/desktop', count: 120 }, mobile: { dir: '/hero/mobile', count: 80 } },
  },
};

export type Site = typeof site;
