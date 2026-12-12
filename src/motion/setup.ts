// Global motion: a short, honest loader (fonts + first frame), then the hero takes over.
import { gsap } from 'gsap';
import { ease, setLoaderExit, setLoaderFormat } from '@/engine';

export function setupMotion() {
  setLoaderFormat((p) => String(Math.round(p)));
  setLoaderExit((root) =>
    gsap.timeline()
      .to(root.querySelectorAll('[data-loader-out]'), { filter: 'blur(14px)', opacity: 0, duration: 0.6, ease: 'power2.in', stagger: 0.05 })
      .to(root, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: ease.inOut }, '-=0.2'),
  );
}
