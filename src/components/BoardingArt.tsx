// Dashed flight routes for the empty sides of the centred "How it works" stage (Arun, 13 Dec; ref: route-line
// icon sheet). Each side: a pin, a looping dashed route, a plane at the end. Decorative only.
const PLANE = 'M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z';

function Route({ d, pin, plane, flip }: { d: string; pin: [number, number]; plane: [number, number, number]; flip?: boolean }) {
  const [px, py] = pin;
  const [x, y, r] = plane;
  return (
    <svg className={`bp-art bp-art--${flip ? 'r' : 'l'}`} viewBox="0 0 240 440" aria-hidden="true" focusable="false">
      <path className="bp-art__route" d={d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="5 7" />
      <path d={`M${px} ${py}c-8-10-11-14-11-19a11 11 0 0 1 22 0c0 5-3 9-11 19Z`} fill="var(--accent)" />
      <circle cx={px} cy={py - 19} r="3.6" fill="var(--cream-2)" />
      <path d={PLANE} fill="var(--navy)" transform={`translate(${x} ${y}) rotate(${r}) scale(1.5) translate(-12 -12)`} />
    </svg>
  );
}

export function BoardingArt() {
  return (
    <>
      <Route pin={[52, 396]} plane={[188, 74, 56]}
        d="M52 396C30 320 122 304 150 262C182 212 112 172 92 212C72 252 142 262 160 202C174 152 142 112 180 82" />
      <Route flip pin={[192, 74]} plane={[66, 384, 241]}
        d="M192 74C202 150 102 140 82 190C62 240 140 272 160 232C180 192 112 180 100 240C90 300 160 334 74 378" />
    </>
  );
}
