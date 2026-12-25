// The timing of the featured journeys, in steps from the moment the section fills the screen. v5.css sets its height to match.
export const TRIP_PACE = 0.72; // how many hundredths of a screen the page scrolls for one step
export const AHEAD = 40; // the introduction starts this much earlier, on its way in
export const FIRST = 50, EACH = 170; // when the first paper rises, and how long each place takes
export const FLY = 24; // Dubai starts from high up and takes this much longer to come down
export const TRIPS_END = FIRST + 2 * EACH + 145 + FLY;
export const TRIP_RESTS = [[4, 36], ...[0, 1, 2].flatMap((i) => [[FIRST + i * EACH + 58, FIRST + i * EACH + 70], [FIRST + i * EACH + (i < 2 ? 115 : 115 + FLY), FIRST + i * EACH + (i < 2 ? 143 : 145 + FLY)]])].map((rest) => rest.map((v) => v * TRIP_PACE)); // in hundredths of a screen
