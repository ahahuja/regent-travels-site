// Copy for the /v2 homepage. Everything else on /v2 (trips, reviews, partners, contacts) is read from site.ts.
// Answers and the "no payment" line are from regenttravels.net's own FAQ and enquiry form, lightly trimmed.
export const v2 = {
  opening: {
    title: ['Tailor-made journeys,', 'planned with you'],
    context: 'Itineraries, hotels and visa help for 70 destinations. Planning trips since 2008.',
    // The walk's second half only: open sea first, then Oia comes into view.
    frames: {
      desktop: { dir: '/hero-santorini/desktop', from: 98, to: 156 },
      mobile: { dir: '/hero-santorini/mobile', from: 48, to: 78 },
    },
  },
  about: {
    title: 'We plan the whole trip',
    text: 'You tell us where and how you like to travel. We build the itinerary, book the hotels, help with visas and stay on call 24/7 while you are away.',
    facts: [
      ['Customers', '11K+'], ['Satisfaction rate', '99%'], ['Partners worldwide', '2K+'],
    ],
  },
  climb: { title: 'Eight trips, from sea level to the aurora' },
  places: { title: 'Find your destination' },
  stays: {
    title: 'Our accommodation partners',
    text: 'Luxury stays at world-renowned hotels, with options for different budgets.',
  },
  steps: { title: 'Booking takes three steps' },
  faq: {
    title: 'Before you book',
    items: [
      ['Can I customise my itinerary?', 'Yes. We create personalised itineraries based on your preferences.'],
      ['What kind of trips do you offer?', 'We offer adventure, luxury and cultural travel packages to match your interests.'],
      ['Are the hotels luxury or budget-friendly?', 'We offer a range of luxury accommodation at world-renowned hotels while catering to various budgets.'],
      ['Do you provide support during my trip?', 'Yes. Our team is available 24/7, and any assistance you need is just a call away.'],
      ['Do I pay when I ask for a quote?', 'No. There is no payment at this stage. We reach out with a personalised quote.'],
    ],
  },
  closing: {
    title: 'Where would you like to go?',
    text: 'Send us your destination, dates and number of travellers. We reply with a personalised quote.',
  },
};
