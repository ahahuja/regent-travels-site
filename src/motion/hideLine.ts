// The nav and the AI bar stay put through the hero and the "Where Luxury Meets Meaningful Experiences" section,
// and only start hiding on scroll down once that section has scrolled past (Arun, 13 Dec).
export function hideLine(): number {
  const el = document.getElementById('about');
  if (!el) return 80;
  const box = (el.closest('.pin-spacer') as HTMLElement | null) ?? el; // a pinned section is measured by its spacer
  return box.getBoundingClientRect().bottom + scrollY;
}
