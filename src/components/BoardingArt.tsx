// Light line drawings for the empty sides of the centred "How it works" stage (Arun, 13 Dec). Decorative only.
const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const acc = { fill: 'var(--accent)' } as const;

export function BoardingArt() {
  return (
    <>
      <svg className="bp-art bp-art--l" viewBox="0 0 240 440" aria-hidden="true" focusable="false">
        <g className="bp-art__float">
          <path {...s} d="M120 20C75 20 55 55 60 95c4 30 35 55 48 70h24c13-15 44-40 48-70 5-40-15-75-60-75Z" fill="rgb(224 85 43 / 0.1)" />
          <path {...s} d="M120 20c-20 30-20 110-8 145M120 20c20 30 20 110 8 145M62 92h116" />
          <path {...s} d="M108 165l2 20M132 165l-2 20" />
          <rect {...s} x="108" y="185" width="24" height="16" rx="2" />
        </g>
        <path {...s} d="M18 240q0-12 12-12 4-14 20-12 10-10 22 0 14 0 14 14 2 10-8 10Z" />
        <path {...s} d="M168 196q0-9 9-9 3-10 15-9 8-7 16 0 11 0 11 10 1 8-6 8Z" />
        <path {...s} d="M105 300v-12a4 4 0 0 1 4-4h22a4 4 0 0 1 4 4v12" />
        <rect {...s} x="70" y="300" width="100" height="86" rx="8" />
        <path {...s} d="M95 300v86M145 300v86" />
        <circle {...s} cx="82" cy="392" r="5" /><circle {...s} cx="158" cy="392" r="5" />
        <circle cx="120" cy="336" r="9" {...acc} opacity="0.85" />
        <path {...s} d="M201 398c-2-40-8-70-4-98M197 300c-16-12-31-10-41 0M197 300c-10-20-21-26-34-24M197 300c10-18 24-20 36-12M197 300c16-8 30-4 36 8M197 300c2-16 4-24 10-32" />
        <path {...s} d="M30 404h206" />
      </svg>
      <svg className="bp-art bp-art--r" viewBox="0 0 240 440" aria-hidden="true" focusable="false">
        <path {...s} d="M24 86C64 14 168 10 210 56" strokeDasharray="3 6" stroke="var(--accent)" />
        <g className="bp-art__float bp-art__float--slow">
          <path {...acc} transform="translate(200 38) rotate(55) scale(1.1)" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
        </g>
        <circle {...s} cx="120" cy="150" r="70" />
        <ellipse {...s} cx="120" cy="150" rx="70" ry="18" />
        <ellipse {...s} cx="120" cy="150" rx="28" ry="70" />
        <path {...s} d="M58 118h124M58 182h124M40 150a80 80 0 0 0 160 0M120 230v18M96 250h48" />
        <path {...acc} d="M160 134c-8-10-10-14-10-18a10 10 0 0 1 20 0c0 4-2 8-10 18Z" />
        <circle cx="160" cy="116" r="3.2" fill="var(--cream-2)" />
        <path {...s} d="M95 318l6-10h28l6 10" />
        <rect {...s} x="70" y="318" width="100" height="64" rx="8" />
        <circle {...s} cx="120" cy="350" r="20" /><circle {...s} cx="120" cy="350" r="11" />
        <rect {...s} x="148" y="326" width="12" height="7" rx="1.5" />
        <path {...s} d="M36 300v12M30 306h12M206 268v10M201 273h10" />
      </svg>
    </>
  );
}
