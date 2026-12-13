'use client';
// One driver: progress through the pinned section → for each pass, a tear (its stub rips off along the
// perforation and drops away) and then a wave-off (the pass leaves up and to the left) that reveals the next.
// The passes beneath sit a little lower and smaller, and step up as each one leaves.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

gsap.registerPlugin(ScrollTrigger);

export function BoardingMotion() {
  usePage(() => {
    const el = document.querySelector<HTMLElement>('.bp-sec');
    if (!el || prefersReducedMotion()) return;
    el.classList.add('is-live');
    const passes = gsap.utils.toArray<HTMLElement>('.bp', el);
    const stubs = passes.map((p) => p.querySelector<HTMLElement>('.bp__stub')!);
    const N = passes.length;
    const total = N - 1 + 0.75; // the last pass only tears
    const clamp = gsap.utils.clamp(0, 1);
    const ease = gsap.parseEase('power2.inOut');
    const tall = matchMedia('(max-width: 760px)');

    const render = (p: number) => {
      const raw = p * total;
      const tear = passes.map((_, k) => ease(clamp((raw - k - 0.12) / 0.33)));
      const fly = passes.map((_, k) => (k < N - 1 ? ease(clamp((raw - k - 0.5) / 0.42)) : 0));
      const F = fly.reduce((a, b) => a + b, 0);
      passes.forEach((ps, k) => {
        const d = Math.max(0, k - F); // depth in the stack
        const f = fly[k];
        const x = -f * 75, y = d * 16 - f * 22, rot = -f * 9 + d * (k % 2 ? 1.2 : -1.2);
        ps.style.transform = `translate3d(${x}vw, calc(${y}px - ${f * 12}vh), 0) rotate(${rot}deg) scale(${1 - d * 0.045})`;
        ps.style.opacity = String((1 - f) * (d > 2.2 ? 0 : 1));
        const t = k === N - 1 ? tear[k] * 0.5 : tear[k]; // the last stub is torn but kept, hanging off the pass
        stubs[k].style.transform = tall.matches
          ? `translate3d(${t * 6}%, ${t * 70}%, 0) rotate(${t * 9}deg)`
          : `translate3d(${t * 14}%, ${t * 42}%, 0) rotate(${t * 16}deg)`;
        stubs[k].style.opacity = String(k === N - 1 ? 1 : 1 - clamp((t - 0.6) / 0.4));
        ps.classList.toggle('is-torn', t > 0.02);
      });
    };
    ScrollTrigger.create({
      trigger: el.querySelector('.bp-sec__pin'), start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true,
      onUpdate: (s) => render(s.progress),
    });
    render(0);
    return () => { el.classList.remove('is-live'); passes.forEach((p, i) => { p.style.cssText = `z-index:${N - i}`; }); stubs.forEach((s) => (s.style.cssText = '')); };
  });
  return null;
}
