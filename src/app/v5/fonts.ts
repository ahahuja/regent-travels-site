import localFont from 'next/font/local';

const outfit = localFont({ src: './fonts/outfit.woff2', weight: '100 900', display: 'swap', variable: '--v5-sans' });
const squarePeg = localFont({ src: './fonts/square-peg.woff2', weight: '400', display: 'swap', variable: '--v5-hand' });
export const fonts = `${outfit.variable} ${squarePeg.variable}`;
