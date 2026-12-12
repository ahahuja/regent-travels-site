// Global motion: the loader is a climb to cruising altitude (counter in feet), then the hero takes over.
import { gsap } from 'gsap';
import { ease, setLoaderExit, setLoaderFormat } from '@/engine';

export function setupMotion() {
  setLoaderFormat((p) => Math.round((p / 100) * 38000).toLocaleString('en-US'));
  setLoaderExit((root) =>
    gsap.timeline()
      .to(root.querySelectorAll('[data-loader-out]'), { yPercent: -120, duration: 0.6, ease: ease.inOut, stagger: 0.05 })
      .to(root, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: ease.inOut }, '-=0.3'),
  );
}
