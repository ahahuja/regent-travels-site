// Where the six continents become a list that opens in place. The same words stand in v5.css.
export const LIST = '(max-aspect-ratio: 4/5), (max-height: 560px)';

// Draft: the PRD asks for curated destinations without naming one, so Regent still has to approve the countries.
// Photos from Pexels, cut into photo and land by homepage-prd/scripts/prep.py. r: width over height. b: how far down the photo the
// name stands, behind the land. x: which part a narrow screen keeps, 0 left to 1 right.
// up: how many pixels higher the small name of the list stands, so the land hides less of it.
export const PLACES = [
  { id: 'africa', name: 'Africa', r: 2.2154, b: 0.4731, x: 0.32, up: 2, countries: ['Botswana', 'Egypt', 'Kenya', 'Mauritius', 'Morocco', 'Namibia', 'Rwanda', 'Seychelles', 'South Africa', 'Tanzania', 'Zambia', 'Zimbabwe'] },
  { id: 'asia', name: 'Asia', r: 1.985, b: 0.5827, x: 0.1, up: 9, countries: ['Bhutan', 'Cambodia', 'India', 'Indonesia', 'Japan', 'Maldives', 'Nepal', 'Singapore', 'Sri Lanka', 'Thailand', 'UAE', 'Vietnam'] },
  { id: 'europe', name: 'Europe', r: 2.087, b: 0.4964, x: 0.3, up: 7, countries: ['Austria', 'Croatia', 'France', 'Greece', 'Iceland', 'Italy', 'Norway', 'Portugal', 'Spain', 'Switzerland', 'Turkey', 'United Kingdom'] },
  { id: 'north-america', name: 'North America', r: 2.0571, b: 0.5, x: 0, up: 14, countries: ['Bahamas', 'Canada', 'Costa Rica', 'Jamaica', 'Mexico', 'United States'] },
  { id: 'oceania', name: 'Oceania', r: 1.75, b: 0.4786, x: 0.06, up: 6, countries: ['Australia', 'Cook Islands', 'Fiji', 'French Polynesia', 'New Zealand', 'Samoa'] },
  { id: 'south-america', name: 'South America', r: 2.2154, b: 0.3692, x: 0.3, up: 11, countries: ['Argentina', 'Bolivia', 'Brazil', 'Chile', 'Colombia', 'Ecuador', 'Peru', 'Uruguay'] },
];

/** How far the paper sun of the introduction is open, from 0 to 1. Places.tsx moves it with the scroll, Difference.tsx has the paper and draws it. */
export const RISE = { open: 0 };
