// Global motion: a short, honest loader (fonts + first frame), then the hero takes over.
import { gsap } from 'gsap';
import { ease, setLoaderExit, setLoaderFormat } from '@/engine';

export function setupMotion() {
  setLoaderFormat((p) => String(Math.round(p)));
  setLoaderExit((root) => {
    // v2: the cream veil gets a star-shaped hole that grows from the navy star until the hero fills the screen.
    if (document.querySelector('.hero--santorini')) {
      const star = root.querySelector('.loader__star');
      return gsap.timeline()
        .to(star, { rotate: 90, duration: 0.7, ease: 'power3.inOut' })
        .add(() => root.classList.add('is-hole'), '-=0.05')
        .addLabel('grow').fromTo(root, { '--s': () => `${(star as HTMLElement).offsetWidth}px` }, { '--s': () => `${Math.hypot(innerWidth, innerHeight) * 8}px`, duration: 1.5, ease: 'expo.in' }, 'grow')
        .to(star, { opacity: 0, duration: 0.6, ease: 'power1.in' }, 'grow+=0.5')
        .to(root, { opacity: 0, duration: 0.15, ease: 'none' }, 'grow+=1.4');
    }
    return gsap.timeline()
      .to(root.querySelectorAll('[data-loader-out]'), { filter: 'blur(14px)', opacity: 0, duration: 0.6, ease: 'power2.in', stagger: 0.05 })
      .to(root, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: ease.inOut }, '-=0.2');
  });
}
