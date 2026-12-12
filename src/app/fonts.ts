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
