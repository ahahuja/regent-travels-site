import localFont from 'next/font/local';

// Linnea's pairing, self-hosted from @fontsource (OFL): Archivo for display and menu, Inter Tight for text and labels.
export const display = localFont({
  src: [{ path: '../fonts/archivo-latin-wght-normal.woff2', weight: '100 900', style: 'normal' }],
  variable: '--font-display',
  display: 'swap',
});
export const text = localFont({
  src: [{ path: '../fonts/inter-tight-latin-wght-normal.woff2', weight: '100 900', style: 'normal' }],
  variable: '--font-text',
  display: 'swap',
});

// Hero option v2 follows qinsaba.com: a high-contrast serif for display (Cormorant Garamond, free stand-in for
// their licensed Mollie) and Jost for text and UI. Not preloaded, so the main page doesn't pay for them.
export const serif = localFont({
  src: [
    { path: '../fonts/cormorant-garamond-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/cormorant-garamond-latin-400-italic.woff2', weight: '400', style: 'italic' },
    { path: '../fonts/cormorant-garamond-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/cormorant-garamond-latin-500-italic.woff2', weight: '500', style: 'italic' },
  ],
  variable: '--font-serif',
  display: 'swap',
  preload: false,
});
export const jost = localFont({
  src: [{ path: '../fonts/jost-latin-wght-normal.woff2', weight: '100 900', style: 'normal' }],
  variable: '--font-jost',
  display: 'swap',
  preload: false,
});
