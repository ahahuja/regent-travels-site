'use client';
// One driver: progress through the pinned section → the shade lifts (0 to 0.4), the window opens out to the
// whole screen (0.4 to 0.8), the copy lands (0.75 to 1). The opening is a clip-path inset on the view.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

gsap.registerPlugin(ScrollTrigger);

export function ClosingMotion() {
  usePage(() => {
    const el = document.querySelector<HTMLElement>('.ws');
    if (!el || prefersReducedMotion()) return;
    el.classList.add('is-live');
    const stage = el.querySelector<HTMLElement>('.ws__stage')!;
    const view = el.querySelector<HTMLElement>('.ws__view')!;
    const shade = el.querySelector<HTMLElement>('.ws__shade')!;
    const bezel = el.querySelector<HTMLElement>('.ws__bezel')!;
    const copy = el.querySelector<HTMLElement>('.ws__copy')!;
    const clamp = gsap.utils.clamp(0, 1);
    const ease = gsap.parseEase('power2.inOut');
    const out = gsap.parseEase('power3.out');

    const render = (p: number) => {
      const W = stage.clientWidth, H = stage.clientHeight;
      const w = Math.min(W * 0.62, H * 0.46, 340), h = w * 1.42;
      const open = ease(clamp((p - 0.4) / 0.4));
      const ix = ((W - w) / 2) * (1 - open), iy = ((H - h) / 2) * (1 - open);
      const r = (w / 2) * (1 - open);
      view.style.clipPath = `inset(${iy}px ${ix}px round ${r}px)`;
      shade.style.transform = `translateY(${-ease(clamp(p / 0.4)) * 100}%)`;
      bezel.style.transform = `scale(${1 + open * 2.2})`;
      bezel.style.opacity = String(1 - open);
      const c = out(clamp((p - 0.75) / 0.22));
      copy.style.opacity = String(c);
      copy.style.transform = `translateY(${(1 - c) * 2}rem)`;
      copy.style.visibility = c > 0 ? 'visible' : 'hidden';
      if (open > 0.5) el.dataset.tone = 'dark'; else delete el.dataset.tone;
    };
    const st = ScrollTrigger.create({
      trigger: el.querySelector('.ws__pin'), start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true,
      onUpdate: (s) => render(s.progress), onRefresh: (s) => render(s.progress),
    });
    render(st.progress);
    return () => {
      el.classList.remove('is-live'); delete el.dataset.tone;
      [view, shade, bezel, copy].forEach((n) => (n.style.cssText = ''));
    };
  });
  return null;
}
