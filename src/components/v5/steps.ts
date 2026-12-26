// "The Regent difference", in hundredths of a screen: its length, and where the page settles in it.
export const LAST = 290;
export const HALTS = [[56, 74], [128, 146], [226, 238], [LAST, LAST]];
export const LEAD = 55; // where the continents are a list, it follows a scrolling page: this much of it plays on the way in, or a blank screen would come first. v5.css has the height to match.
// The timing of "How it works" and of the keys, postcards and beach after it, in hundredths of a screen from the moment each section fills it. v5.css sets their heights to match.
export const EARLY = 45; // the pen starts this much earlier, on the way in
export const STEPS_END = 396; // the plane is gone; in the last 24 of these the next section comes over it, and it flies on into its keyhole
export const STEP_RESTS = [[44, 66], [176, 194], [340, 350]];
export const KEYS_END = 284;
export const KEY_RESTS = [[112, 122], [184, 204], [272, 284]];
// The postcards and the beach are timed in steps of their own, shorter than a hundredth of a screen; their rests are in hundredths like the others.
export const POST_PACE = 0.815, SEA_PACE = 0.79;
export const POST_AT = [104, 240, 376]; // when each of the three postcards is picked up
export const POST_END = POST_AT[2] + 116;
export const POST_RESTS = [[94, 104], ...POST_AT.flatMap((t) => [[t + 46, t + 58], [t + 108, t + 116]])].map((rest) => rest.map((v) => v * POST_PACE));
export const SEA_END = 446; // the first 74 of these a wave runs over the last postcard, which waits under it; from 366 the footer lies over the beach, and by the end its clouds hide it
export const SEA_RESTS = [[164, 186], [340, 360]].map((rest) => rest.map((v) => v * SEA_PACE));
export const DUSK_END = 132; // from here the links of the footer scroll up over the clouds, at the pace of the page
export const DUSK_RESTS = [[DUSK_END, Infinity]];
export const HOLE = { x: 0.5, y: 0.42 }; // where the plane goes in, as shares of the screen
export const THROUGH = 46; // of the keys: the plane is inside the hole, and from here on it is the one in the room
// how it flies at that moment, the same in both drawings: nose and roof as the camera sees them, and its length as a share of the screen's height
export const PASS = { nose: [-0.5, 0.1, -0.86], roof: [-0.25, 0.75, 0.6], long: { wide: 0.26, tall: 0.17 } };

/** A new frame: heavy preparation stops here between its pieces, so that the page keeps moving. */
export const rest = () => new Promise<void>((go) => { requestAnimationFrame(() => setTimeout(go)); });
/** Waits until nobody has scrolled for a fifth of a second, though not longer than three. For work that cannot be cut into pieces. */
export const calm = async () => { for (let y = scrollY, since = performance.now(), end = since + 3000; performance.now() < Math.min(since + 200, end); ) { await rest(); if (scrollY !== y) { y = scrollY; since = performance.now(); } } };

const wants = new Map<string, boolean>();
/** The bar over the page: ink on light pages, white on dark ones. Several sections have a say in the same scroll and the last one counts. It is set once they are all done: a class that went back and forth would start the fade over in every frame. */
export const bar = (page: HTMLElement, name: 'is-light' | 'is-page', on: boolean) => {
  if (!wants.size) queueMicrotask(() => { wants.forEach((v, k) => page.classList.toggle(k, v)); wants.clear(); });
  wants.set(name, on);
};
