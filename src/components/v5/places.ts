// Where the six continents become a list that opens in place. The same words stand in v5.css.
export const LIST = '(max-aspect-ratio: 4/5), (max-height: 560px)';

// Draft: the PRD asks for curated destinations without naming one, so Regent still has to approve the countries.
// Photos from Pexels, cut into photo and land by homepage-prd/scripts/continent-cut.py. r: width over height.
// b: how far down the photo the name stands, behind the land. at: how far down the frame it stands on a wide screen, in percent.
// x: which part a narrow screen keeps, 0 left to 1 right.
// up: how much higher on the photo the small name of the list stands, in photo widths, so the top of the landmark stays in the low strip.
export const PLACES = [
  { id: 'africa', name: 'Africa', r: 1.9862, b: 0.4483, at: 52, x: 0.3, up: 0.03, countries: ['Botswana', 'Egypt', 'Kenya', 'Mauritius', 'Morocco', 'Namibia', 'Rwanda', 'Seychelles', 'South Africa', 'Tanzania', 'Zambia', 'Zimbabwe'] },
  { id: 'asia', name: 'Asia', r: 1.8581, b: 0.5387, at: 58, x: 0.1, up: 0.03, countries: ['Bhutan', 'Cambodia', 'India', 'Indonesia', 'Japan', 'Maldives', 'Nepal', 'Singapore', 'Sri Lanka', 'Thailand', 'UAE', 'Vietnam'] },
  { id: 'europe', name: 'Europe', r: 2.4304, b: 0.7173, at: 68, x: 0.6, up: 0.16, countries: ['Austria', 'Croatia', 'France', 'Greece', 'Iceland', 'Italy', 'Norway', 'Portugal', 'Spain', 'Switzerland', 'Turkey', 'United Kingdom'] },
  { id: 'north-america', name: 'North America', r: 1.9592, b: 0.5374, at: 68, x: 0, up: 0.167, countries: ['Bahamas', 'Canada', 'Costa Rica', 'Jamaica', 'Mexico', 'United States'] },
  { id: 'oceania', name: 'Oceania', r: 1.6941, b: 0.4118, at: 60, x: 0.6, up: 0.072, countries: ['Australia', 'Cook Islands', 'Fiji', 'French Polynesia', 'New Zealand', 'Samoa'] },
  { id: 'south-america', name: 'South America', r: 1.7349, b: 0.4217, at: 70, x: 0.5, up: 0.12, countries: ['Argentina', 'Bolivia', 'Brazil', 'Chile', 'Colombia', 'Ecuador', 'Peru', 'Uruguay'] },
];

/** How far the paper sun of the introduction is open, from 0 to 1. Places.tsx moves it with the scroll, Difference.tsx has the paper and draws it. */
export const RISE = { open: 0 };
