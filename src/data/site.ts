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
    // Flight-strip meta: real facts only.
    meta: [
      { k: 'Seat', v: '1A' },
      { k: 'Since', v: '2008' },
      { k: 'Countries', v: '70+' },
      { k: 'Rated', v: '4.9 on Google' },
    ],
    lede: 'Tailor-made itineraries, luxury stays and experiences you will talk about for years. Tell us where you dream of going and we plan every mile of it.',
  },
};

export type Site = typeof site;
