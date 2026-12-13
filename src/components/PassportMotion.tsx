'use client';
// One driver: progress through the pinned section → position along the reviews. Each spread holds, then the right
// leaf turns over the spine (desktop) or the top card flips up (phones). A stamp thuds down when its spread settles.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

gsap.registerPlugin(ScrollTrigger);

export function PassportMotion() {
  usePage(() => {
    const el = document.querySelector<HTMLElement>('.pp');
    if (!el || prefersReducedMotion()) return;
    el.classList.add('is-live');
    const leaves = gsap.utils.toArray<HTMLElement>('.pp__leaf', el);
    const cards = gsap.utils.toArray<HTMLElement>('.pp__card', el);
    const count = el.querySelector<HTMLElement>('.pp__count b')!;
    const N = leaves.length;
    const ease = gsap.parseEase('power2.inOut');
    const clamp = gsap.utils.clamp(0, 1);
    let active = -1;
    const tall = matchMedia('(max-width: 900px)'); // phones: the passport opens top-to-bottom, pages turn up over a horizontal spine

    const render = (p: number, stampOk = true) => {
      const raw = p * (N - 1);
      const i = Math.min(N - 2, Math.floor(raw));
      const t = ease(clamp((raw - i - 0.35) / 0.55));
      const x = i + t;
      const k = Math.round(x);
      if (k !== active) {
        active = k; count.textContent = String(k + 1).padStart(2, '0');
        cards.forEach((c, j) => { c.classList.toggle('is-active', j === k); c.setAttribute('aria-current', String(j === k)); });
      }
      // Stamps land once their spread has settled (and stay).
      if (stampOk) {
        const upTo = Math.floor(x + 0.06); // a spread that has settled, or been passed, carries its stamp
        for (let j = 0; j <= Math.min(N - 1, upTo); j++) { leaves[j].classList.add('is-stamped'); cards[j].classList.add('is-stamped'); }
      }
      leaves.forEach((lf, j) => {
        const f = j === N - 1 ? 0 : clamp(x - j);
        lf.style.transform = tall.matches ? `rotateX(${180 * f}deg)` : `rotateY(${-180 * f}deg)`;
        lf.style.zIndex = String(f > 0 && f < 1 ? 3 * N : f >= 0.5 ? N + j : 2 * N - j);
        lf.style.setProperty('--shade', String(Math.sin(f * Math.PI)));
      });
      cards.forEach((c, j) => {
        const f = j === N - 1 ? 0 : clamp(x - j);
        c.style.transform = `rotateX(${f * 105}deg)`;
        c.style.opacity = String(1 - clamp((f - 0.55) / 0.3));
        c.style.zIndex = String(N - j);
      });
    };

    ScrollTrigger.create({
      trigger: el.querySelector('.pp__pin'), start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true,
      onUpdate: (s) => render(s.progress),
    });
    render(0, false);
    return () => {
      el.classList.remove('is-live');
      [...leaves, ...cards].forEach((n) => { n.style.cssText = ''; n.classList.remove('is-stamped', 'is-active'); });
    };
  });
  return null;
}
