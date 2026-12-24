'use client';
// Scroll motion on /v3 below the opening film. Experiences: each photo opens from a slit across the middle of the
// screen, like a camera aperture, over the one before. Closing: letterbox bars slide in and end the film.
// Reduced motion: nothing here runs and the photos stack one after another.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion, scrollToTarget } from '@/engine';
import { usePage } from '@/engine/next';

gsap.registerPlugin(ScrollTrigger);

export function V3Motion() {
  usePage(() => {
    if (prefersReducedMotion()) return;
    const el = document.querySelector<HTMLElement>('.v3-xp')!;
    el.classList.add('is-live');
    const cuts = gsap.utils.toArray<HTMLElement>('.v3-xp__cut', el), dots = gsap.utils.toArray<HTMLElement>('.v3-xp__nav button', el);
    const frames = cuts.map((c) => c.querySelector<HTMLElement>('.v3-xp__frame')!), pics = frames.map((f) => f.querySelector<HTMLElement>('img')!);
    const N = cuts.length, clamp = gsap.utils.clamp(0, 1), ease = gsap.parseEase('power3.inOut');
    let active = -1;
    const render = (p: number) => {
      const raw = p * (N - 1), i = Math.min(N - 2, Math.floor(raw));
      const x = i + ease(clamp((raw - i - 0.3) / 0.6)); // hold, then open the next
      const k = Math.round(x);
      if (k !== active) {
        active = k;
        cuts.forEach((c, j) => { c.classList.toggle('is-active', j === k); c.toggleAttribute('inert', j !== k); });
        dots.forEach((d, j) => { if (j === k) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      }
      frames.forEach((f, j) => {
        const open = j === 0 ? 1 : clamp(x - j + 1);
        f.style.visibility = open > 0 && x < j + 1 ? 'visible' : 'hidden';
        f.style.clipPath = open < 1 ? `inset(${(1 - open) * 50}% 0)` : 'none';
        pics[j].style.scale = String(1.16 - open * 0.12 + clamp(x - j) * 0.06);
      });
    };
    const st = ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true, onUpdate: (s) => render(s.progress) });
    render(0);
    const go = (e: Event) => {
      const d = (e.target as HTMLElement).closest<HTMLElement>('.v3-xp__nav button');
      if (d) scrollToTarget(st.start + (st.end - st.start) * (Number(d.dataset.i) / (N - 1)) + 2);
    };
    el.addEventListener('click', go);

    gsap.from('.v3-close__bar', { scaleY: 0, ease: 'none', scrollTrigger: { trigger: '.v3-close', start: 'top 40%', end: 'bottom bottom', scrub: 0.6 } });
    gsap.from('.v3-close .v3-photo', { scale: 1.15, ease: 'none', scrollTrigger: { trigger: '.v3-close', start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } });

    return () => {
      el.removeEventListener('click', go); el.classList.remove('is-live');
      cuts.forEach((c) => c.removeAttribute('inert'));
      [...frames, ...pics].forEach((n) => { n.style.cssText = ''; });
    };
  });
  return null;
}
