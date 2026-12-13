// Log ruler for the altitude climb: 0 at sea level, 1 at 100 km.
export const rulerY = (alt: number) => Math.log10(alt + 1) / Math.log10(100001);
