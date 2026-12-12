// Procedural dusk above a sea of clouds, seen from the cabin. Pure SVG: no image request, crisp at any
// size. Each cloud band is two stitched tiles side by side so it can drift forever (Hero animates it).
type Band = { id: string; y: number; h: number; freq: string; seed: number; light: string; shade: string };

const bands: Band[] = [
  { id: 'far', y: 560, h: 120, freq: '0.004 0.05', seed: 3, light: '#e9b7a4', shade: '#7f6f8f' },
  { id: 'mid', y: 610, h: 200, freq: '0.003 0.028', seed: 8, light: '#f4c6a6', shade: '#6b6283' },
  { id: 'near', y: 700, h: 300, freq: '0.0022 0.018', seed: 21, light: '#f7d2b3', shade: '#4f4a6b' },
];

// One stitched noise tile per band, as an SVG data URI: it repeats seamlessly along x.
function cloudTile(b: Band) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='1600' height='${b.h}' viewBox='0 0 1600 ${b.h}' preserveAspectRatio='none'>` +
    `<filter id='c' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='${b.freq}' numOctaves='4' seed='${b.seed}' stitchTiles='stitch'/>` +
    `<feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.4 1.55'/><feComposite in='SourceGraphic' operator='in'/></filter>` +
    `<linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${b.light}'/><stop offset='1' stop-color='${b.shade}'/></linearGradient>` +
    `<rect width='1600' height='${b.h}' fill='url(%23g)' filter='url(%23c)'/></svg>`;
  return `url("data:image/svg+xml,${svg.replace(/#/g, '%23').replace(/"/g, "'").replace(/</g, '%3C').replace(/>/g, '%3E')}")`;
}

export function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      <svg className="sky__base" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="sky-g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0b1530" />
            <stop offset="0.32" stopColor="#25325c" />
            <stop offset="0.5" stopColor="#7a5a80" />
            <stop offset="0.6" stopColor="#d98a7a" />
            <stop offset="0.66" stopColor="#f5b77d" />
            <stop offset="1" stopColor="#f3c08f" />
          </linearGradient>
          <radialGradient id="sun-g" cx="0.62" cy="0.62" r="0.38">
            <stop offset="0" stopColor="#fff1d6" stopOpacity="1" />
            <stop offset="0.08" stopColor="#ffd59a" stopOpacity="0.9" />
            <stop offset="0.4" stopColor="#f39a6b" stopOpacity="0.25" />
            <stop offset="1" stopColor="#f39a6b" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1600" height="1000" fill="url(#sky-g)" />
        <rect width="1600" height="1000" fill="url(#sun-g)" />
        {/* a few early stars high up */}
        {[[180, 90], [420, 160], [760, 60], [1120, 130], [1400, 70], [1300, 220], [620, 240], [90, 260]].map(([x, y], i) => (
          <circle key={i} className="sky__star" cx={x} cy={y} r={i % 3 ? 1.1 : 1.6} fill="#fff" />
        ))}
      </svg>
      {bands.map((b) => (
        <div key={b.id} className={`sky__band sky__band--${b.id}`} data-band={b.id} style={{ backgroundImage: cloudTile(b) }} />
      ))}
      <div className="sky__floor" />
      {/* wingtip, lower left, with its navigation light */}
      <svg className="sky__wing" viewBox="0 0 800 400" preserveAspectRatio="xMinYMax meet">
        <defs>
          <linearGradient id="wing-g" x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0" stopColor="#141a2c" />
            <stop offset="0.7" stopColor="#2a2f45" />
            <stop offset="1" stopColor="#5c5470" />
          </linearGradient>
        </defs>
        <path d="M0 260 L640 300 L700 296 L720 250 L740 246 L732 306 L0 400 Z" fill="url(#wing-g)" />
        <path d="M0 260 L640 300 L700 296" fill="none" stroke="#f6b98a" strokeOpacity="0.55" strokeWidth="2" />
        <circle className="sky__beacon" cx="734" cy="252" r="5" fill="#ff4d4d" />
      </svg>
    </div>
  );
}
