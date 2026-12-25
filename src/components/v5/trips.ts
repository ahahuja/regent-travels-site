// The timing of the featured journeys, in hundredths of a screen from the moment the section fills it. v5.css sets its height to match.
export const AHEAD = 40; // the introduction starts this much earlier, on its way in
export const FIRST = 50, EACH = 170; // when the first paper rises, and how long each place takes
export const TRIPS_END = FIRST + 2 * EACH + 145;
export const TRIP_RESTS = [[4, 36], ...[0, 1, 2].flatMap((i) => [[FIRST + i * EACH + 54, FIRST + i * EACH + 68], [FIRST + i * EACH + 115, i < 2 ? FIRST + i * EACH + 143 : Infinity]])];
