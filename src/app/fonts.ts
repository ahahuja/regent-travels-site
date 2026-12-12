import localFont from 'next/font/local';

// Self-hosted from @fontsource (OFL). Bodoni Moda: optical-size display serif. Instrument Sans: text + UI.
// Martian Mono: flight data (seat, times, codes).
export const display = localFont({
  src: [
    { path: '../fonts/bodoni-moda-latin-opsz-normal.woff2', weight: '400 900', style: 'normal' },
    { path: '../fonts/bodoni-moda-latin-opsz-italic.woff2', weight: '400 900', style: 'italic' },
  ],
  variable: '--font-display',
  display: 'swap',
});
export const text = localFont({
  src: [{ path: '../fonts/instrument-sans-latin-wdth-normal.woff2', weight: '400 700', style: 'normal' }],
  variable: '--font-text',
  display: 'swap',
});
export const mono = localFont({
  src: [{ path: '../fonts/martian-mono-latin-400-normal.woff2', weight: '400', style: 'normal' }],
  variable: '--font-mono',
  display: 'swap',
});
