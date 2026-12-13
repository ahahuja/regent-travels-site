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
  // Nav per Arun's screenshot (13 Dec). Dropdown items: experiences are Regent's real eight;
  // destinations are the regions from the live site (countries per region still to add).
  nav: [
    { label: 'Experiences', href: '#experiences', items: [
      { label: 'Edge of Space', href: '#experiences' }, { label: 'Antarctica', href: '#experiences' },
      { label: 'Africa', href: '#experiences' }, { label: 'Swiss Alps', href: '#experiences' },
      { label: 'Wilderness', href: '#experiences' }, { label: 'Maldives', href: '#experiences' },
      { label: 'Inca Trail', href: '#experiences' }, { label: 'Northern Lights', href: '#experiences' },
    ] },
    { label: 'Destinations', href: '#destinations', items: [
      { label: 'Asia', href: '#destinations' }, { label: 'Europe', href: '#destinations' },
      { label: 'North America', href: '#destinations' }, { label: 'South America', href: '#destinations' },
      { label: 'Africa', href: '#destinations' }, { label: 'Australia', href: '#destinations' },
    ] },
    { label: 'About us', href: '#about' },
    { label: 'Blog', href: '#blog' },
    { label: 'Contact us', href: '#contact' },
  ] as { label: string; href: string; items?: { label: string; href: string }[] }[],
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
  },
  // Hero option v2 (shown at /v2): a walk through an Oia archway, down the steps and out over the caldera.
  heroSantorini: {
    beats: [
      { at: [0, 0.1], label: 'Regent Travels, since 2008', line: 'Every great journey begins with one open door.' },
      { at: [0.28, 0.42], label: 'Tailor-made', line: 'Planned around you, from the first idea to the last mile.' },
      { at: [0.5, 0.64], label: '70+ countries', line: 'Some views are worth every step.' },
    ],
    title: 'Welcome to Regent Travels',
    lede: 'Your trusted partner for exclusive journeys. Tailor-made itineraries, luxury stays and experiences you will talk about for years.',
    frames: { desktop: { dir: '/hero-santorini/desktop', count: 157 }, mobile: { dir: '/hero-santorini/mobile', count: 79 } },
    poster: { src: '/hero-santorini/poster.webp', alt: 'The blue-domed churches and white houses of Oia, Santorini, above the deep blue caldera' },
    cue: 'Scroll to step through',
  },
};

// v2 section 2: the intro tunnel. Destination cards fly out of a perspective tunnel around the copy.
// Photos and names are Regent's own experience cards from regenttravels.net.
export const tunnel = {
  title: 'Where Luxury Meets Meaningful Experiences',
  titleLines: ['Where Luxury Meets', 'Meaningful Experiences'],
  titleMuted: 'Meaningful', // set in grey, like Linnea's "SLOW"
  label: 'About Regent',
  intro: 'Since 2008 we have planned tailor-made itineraries, luxury stays and visa help, with 24/7 support on every trip.',
  body: 'Travel is no longer about where you go, but how deeply you experience it. From serene escapes to culturally rich encounters, every journey is crafted to indulge your senses and enrich your soul.',
  cta: { label: 'Know more', href: '#experiences' },
  // Arun's real numbers (from the current regenttravels.net).
  stats: [
    { value: 17, suffix: '+', label: 'Years of industry expertise' },
    { value: 99, suffix: '%', label: 'Satisfaction rate' },
    { value: 11, suffix: 'K+', label: 'Customers' },
    { value: 2, suffix: 'K+', label: 'Partners globally' },
  ],
  cards: [
    { img: '/experiences/northern-lights.webp', name: 'Chasing the Northern Lights', place: 'Aurora borealis' },
    { img: '/experiences/machu-picchu.webp', name: 'The Inca Trail, reimagined', place: 'Machu Picchu, Peru' },
    { img: '/experiences/maldives.webp', name: 'A slice of heaven', place: 'Maldives' },
    { img: '/experiences/masai-mara.webp', name: 'Roam in the wilderness', place: 'Masai Mara, Kenya' },
    { img: '/experiences/swiss-alps.webp', name: 'Journey through the Swiss Alps', place: 'Swiss Alps' },
    { img: '/experiences/malawi.webp', name: 'Among stories and traditions', place: 'Malawi' },
    { img: '/experiences/antarctica.webp', name: 'Ice, vast and untouched', place: 'Antarctica' },
    { img: '/experiences/edge-of-space.webp', name: 'At the edge of space', place: 'Space flight' },
  ],
};

// Floating AI trip bar (after the jiro.build Tripleo template). Suggestions are typed out in turn.
export const askBar = {
  label: 'Describe the trip you have in mind',
  suggestions: [
    'Plan a honeymoon in the Maldives',
    'Chase the Northern Lights for five nights',
    'A Swiss Alps rail journey in June',
    'A family safari in the Masai Mara',
    'Walk the Inca Trail to Machu Picchu',
    'An Antarctica expedition next winter',
  ],
};

// Section 3: Experiences. A pinned index of Regent's eight signature experiences; scrolling pours one photo
// into the next. Lines are from Regent's own experience pages.
export const experiences = {
  label: 'Signature experiences',
  title: 'Eight journeys, one of a kind',
  items: [
    { slug: 'northern-lights', href: 'https://regenttravels.net/experience/experience-the-ultimate-aurora-borealis-adventure/', img: '/experiences/northern-lights.webp', name: 'Chasing the Northern Lights', place: 'Aurora borealis', line: "Witness the celestial ballet of the Northern Lights as they paint the night sky with green, blue and purple hues." },
    { slug: 'machu-picchu', href: 'https://regenttravels.net/experience/experience-the-ultimate-incan-adventure/', img: '/experiences/machu-picchu.webp', name: 'The Inca Trail, reimagined', place: 'Machu Picchu, Peru', line: "Embark on a journey through time and nature as you trek to the ancient Incan citadel of Machu Picchu." },
    { slug: 'maldives', href: 'https://regenttravels.net/experience/experience-the-ultimate-maldivian-escape/', img: '/experiences/maldives.webp', name: 'A slice of heaven', place: 'Maldives', line: "Step into paradise as you arrive at your overwater villa in the Maldives." },
    { slug: 'masai-mara', href: 'https://regenttravels.net/experience/witness-natures-greatest-show-on-earth/', img: '/experiences/masai-mara.webp', name: 'Roam in the wilderness', place: 'Masai Mara, Kenya', line: "Between July and October, over two million animals move through the Mara's golden plains in search of greener pastures." },
    { slug: 'swiss-alps', href: 'https://regenttravels.net/experience/experience-the-ultimate-swiss-adventure/', img: '/experiences/swiss-alps.webp', name: 'Journey through the Swiss Alps', place: 'Swiss Alps', line: "Step aboard the iconic Glacier Express and witness Switzerland like never before." },
    { slug: 'malawi', href: 'https://regenttravels.net/experience/discover-the-soulful-rhythms-of-africas-warm-heart/', img: '/experiences/malawi.webp', name: 'Among stories and traditions', place: 'Malawi', line: "Experience Malawi, a land where music, culture and nature unite in perfect harmony." },
    { slug: 'antarctica', href: 'https://regenttravels.net/experience/experience-the-ultimate-antarctic-expedition/', img: '/experiences/antarctica.webp', name: 'Ice, vast and untouched', place: 'Antarctica', line: "Venture to the end of the Earth on an Antarctica 21 cruise, where icy landscapes and penguin colonies await." },
    { slug: 'edge-of-space', href: 'https://regenttravels.net/experience/experience-the-ultimate-adrenaline-rush/', img: '/experiences/edge-of-space.webp', name: 'At the edge of space', place: 'Space flight', line: "Experience the thrill of breaking the sound barrier and soaring to the edge of space." },
  ],
};

// /v3 (Arun, 13 Dec): same page, headlines in Fraunces 400 with *italic* accents.
export const heroSantoriniV3 = {
  ...site.heroSantorini,
  beats: [
    { at: [0, 0.1], label: 'Regent Travels, since 2008', line: 'Every great journey begins with one *open door.*' },
    { at: [0.28, 0.42], label: 'Tailor-made', line: 'Planned around you, from the first idea to the *last mile.*' },
    { at: [0.5, 0.64], label: '70+ countries', line: 'Some views are worth *every step.*' },
  ],
  title: '*Welcome to* Regent Travels',
};
export const experiencesV3 = { ...experiences, title: '*Eight journeys,* one of a kind' };
export const tunnelV3 = { ...tunnel, titleLines: ['Where Luxury Meets', '*Meaningful Experiences*'] };

export type Site = typeof site;

// Section 3 (Arun, 13 Dec, option 1 "The altitude climb"): the same eight signature experiences, ordered by how
// high each one takes you, from an overwater villa to the aurora. Altitudes are real, rounded reference figures:
// Lake Malawi's surface 468 m; Masai Mara reserve 1,500 to 2,180 m (its floor used); Oberalp Pass, the Glacier
// Express's highest point, 2,033 m; Machu Picchu 2,430 m; MiG-29 edge-of-space flights advertise about 20 km
// (17 km guaranteed); the aurora's lower edge sits around 100 km. Captions are verbatim from Regent's pages.
const xpBy = (slug: string) => experiences.items.find((x) => x.slug === slug)!;
export const climb = {
  label: 'Signature experiences',
  title: '*From sea level* to the edge of space',
  stops: [
    { ...xpBy('maldives'), alt: 0, where: 'Sea level, overwater' },
    { ...xpBy('antarctica'), alt: 0, where: 'Sea level, by expedition ship' },
    { ...xpBy('malawi'), alt: 468, where: 'Lake Malawi' },
    { ...xpBy('masai-mara'), alt: 1500, where: 'The Mara plains' },
    { ...xpBy('swiss-alps'), alt: 2033, where: 'Oberalp Pass, Glacier Express' },
    { ...xpBy('machu-picchu'), alt: 2430, where: 'The Incan citadel' },
    { ...xpBy('edge-of-space'), alt: 20000, where: 'About 20 km, in a MiG-29' },
    { ...xpBy('northern-lights'), alt: 100000, where: 'Where the aurora begins' },
  ],
  explore: 'Explore the journey',
};

// Section 5: reviews as a passport (Arun, 13 Dec). Real Google reviews, quoted word for word from the review
// widget on regenttravels.net (excerpts marked with an ellipsis); names shortened to first name and initial.
// A stamp only names a place the reviewer actually mentions; reviews without one get Regent's own stamp.
export const passport = {
  label: 'Reviews',
  title: 'Every trip leaves a *stamp*',
  lead: 'What travellers wrote after coming home, in their own words, from our Google reviews.',
  reviews: [
    { name: 'Harshada T.', stamp: 'Maldives', note: '20th anniversary', ink: 'accent',
      quote: 'From a self drive in Croatia to Japan to our latest exclusive trip to Maldives as Jimit explained it was truly a slice of heaven. With his immense experience exceptional services Jimit and his team made our 20th anniversary most special day.' },
    { name: 'Fatema K.', stamp: 'Bali', note: '20th anniversary', ink: 'green',
      quote: 'This is our first trip where we didnt really have to worry about details as it was tsken care of by Mr Jimit. And we loved all the special touches. The welcome bouquet and chocolate at the airport, the way the rooms were decorated for us…' },
    { name: 'Tanya M.', stamp: 'Greece', note: 'Trip to Greece', ink: 'blue',
      quote: 'The entire itinerary was thoughtfully curated, ensuring a perfect balance of sightseeing, relaxation, and local experiences… Greece was a dream, and your planning made it even more special.' },
    { name: 'Anisha M.', stamp: 'Sri Lanka', note: 'Birthday trip', ink: 'plum',
      quote: 'Hi the suggestion for SriLanka as per our needs, we truly were satisfied and had immensely beautiful time in the properties that you guys suggested.' },
    { name: 'Nikunj M.', stamp: 'Phuket', note: 'Family trip', ink: 'ink',
      quote: 'Regent Travels did an excellent job in planning and executing our Phuket, Thailand family trip. We would surely recommend them for such wonderful experiences!!' },
    { name: 'Manvinder J.', stamp: 'Regent', note: 'Tailor-made', ink: 'accent',
      quote: 'Very professional team Always kept me in the loop And tailored my requirements Organisation was second to none' },
  ],
};

// Section 6: how it works, as boarding passes (Arun, 13 Dec). Regent's own three steps from its homepage
// ("Make Memories With 3 Simple Steps: BOOK, PAY, FLY"); the lines are from its FAQ answers, lightly trimmed.
export const steps = {
  label: 'How it works',
  title: 'Make memories in\n*three simple steps*', // two lines (Arun, 13 Dec)
  lead: 'Booking is simple. We handle all the details to ensure a smooth journey.',
  passes: [
    { word: 'Book', from: 'Your idea', to: 'Your itinerary', field: 'Tailor-made',
      text: 'Choose your destination and select a tailored package. We create personalised itineraries based on your preferences.' },
    { word: 'Pay', from: 'Quote', to: 'Confirmed', field: 'All details handled',
      text: 'Make your payment. We handle all the details to ensure a smooth journey.' },
    { word: 'Fly', from: 'BOM', to: 'Anywhere', field: '24/7 support',
      text: 'Our team is available 24/7 to ensure your trip is stress-free, and any assistance you need is just a call away.' },
  ],
  cta: { label: 'Plan a trip', href: '#contact' },
};

// Section 7: closing call to action, after header.design "Landfall" (Arun, 13 Dec). A full-screen view closes
// down to an aircraft window, the shade comes down, then the window shrinks above the final line.
// Photo: Unsplash, Dubai at sunrise (replace if Regent has its own).
export const closing = {
  split: ['Your next journey', '*is boarding*'],
  title: 'Journeys worth the wait,\n*with Regent Travels*',
  cta: { label: 'Plan a trip', href: `mailto:${site.email}?subject=Plan%20a%20trip` },
  photo: { desktop: '/contact/dubai-desktop.webp', mobile: '/contact/dubai-mobile.webp', alt: 'Dubai skyline at sunrise, the Burj Khalifa at its centre' },
};

// Section after the passport: dawn across the map (Arun, 13 Dec). Scrolling sweeps the sunrise line west across
// a world at night; each destination wakes as dawn reaches it. Every pin is a real Regent page. Coordinates are
// approximate; the aurora pin sits in Arctic Norway as a stand-in (the experience page names no country).
// Photos: Regent's experience images; Japan and UAE from Unsplash, Greece from the hero.
const xpPin = (slug: string, region: string, at: [number, number]) => {
  const x = xpBy(slug);
  return { name: x.place, region, at, img: x.img, href: x.href };
};
export const dawn = {
  label: 'Begin anywhere',
  title: 'Where will you\n*wake up next?*',
  lead: 'Scroll and the sun rises across the map, waking one destination at a time.',
  pins: [
    { name: 'Japan', region: 'Asia', at: [135.8, 35] as [number, number], img: '/globe/japan.webp',
      href: 'https://regenttravels.net/destinations/experience-the-perfect-blend-of-tradition-and-innovation-in-japan/' },
    xpPin('maldives', 'Asia', [73.5, 3.2]),
    { name: 'UAE', region: 'Asia', at: [55.3, 25.2] as [number, number], img: '/globe/uae.webp',
      href: 'https://regenttravels.net/destinations/discover-the-glamour-and-modern-luxury-of-the-uae/' },
    { name: 'Greece', region: 'Europe', at: [25.4, 36.4] as [number, number], img: '/globe/greece.webp',
      href: 'https://regenttravels.net/destinations/discover-the-ancient-wonders-and-natural-beauty-of-greece/' },
    xpPin('swiss-alps', 'Europe', [8.6, 46.6]),
    xpPin('northern-lights', 'Arctic', [18.9, 69.6]),
    xpPin('masai-mara', 'Africa', [35.1, -1.5]),
    xpPin('malawi', 'Africa', [34.3, -13.3]),
    xpPin('machu-picchu', 'South America', [-72.5, -13.2]),
    xpPin('antarctica', 'Antarctica', [-62, -64.5]),
  ],
};

// Accommodation partners, as on regenttravels.net's homepage (logos from its "Our Accommodation Partners" grid).
export const partners = {
  title: 'Our *accommodation partners*',
  logos: [
    ['four-seasons', 'Four Seasons'], ['mandarin-oriental', 'Mandarin Oriental'], ['oetker-collection', 'Oetker Collection'],
    ['aman', 'Aman'], ['raffles', 'Raffles'], ['dorchester-collection', 'Dorchester Collection'], ['belmond', 'Belmond'],
    ['six-senses', 'Six Senses'], ['shangri-la', 'Shangri-La'], ['st-regis', 'St. Regis'], ['rosewood', 'Rosewood'], ['sujan', 'Suján'],
  ].map(([slug, name]) => ({ src: `/partners/${slug}.webp`, name })),
};
