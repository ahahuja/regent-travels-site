'use client';
// One driver: progress through the pinned section →
//   0 to 0.3   the full-screen view closes down to the window (clip-path inset on the view, bezel settles in)
//   0.3 to 0.55 the shade comes down; the split line slides in either side
//   0.68 to 0.9 the split line leaves; the window shrinks and rises into the slot above the final message
//   0.8 to 1   the final message lands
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
    const q = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
    const stage = q('.ws__stage'), frame = q('.ws__frame'), view = q('.ws__view'), shade = q('.ws__shade');
    const bezel = q('.ws__bezel'), copy = q('.ws__copy'), slot = q('.ws__slot');
    const [sl, sr] = [q('.ws__split-l'), q('.ws__split-r')];
    const clamp = gsap.utils.clamp(0, 1);
    const io = gsap.parseEase('power2.inOut'), out = gsap.parseEase('power3.out');
    const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

    const render = (p: number) => {
      const W = stage.clientWidth, H = stage.clientHeight;
      const w = Math.min(W * 0.56, H * 0.42, 330), h = w * 1.42, b = w * 0.17; // hole size and bezel rim
      stage.style.setProperty('--half', `${w / 2 + b}px`);
      stage.style.setProperty('--halfh', `${h / 2 + b}px`);
      bezel.style.width = `${w + 2 * b}px`; bezel.style.height = `${h + 2 * b}px`;
      const close = io(seg(p, 0, 0.3));
      const ix = ((W - w) / 2) * close, iy = ((H - h) / 2) * close;
      view.style.clipPath = `inset(${iy}px ${ix}px round ${(w / 2) * close}px)`;
      bezel.style.opacity = String(close * close);
      bezel.style.transform = `translate(-50%, -50%) scale(${Math.min((W - 2 * ix) / w, (H - 2 * iy) / h)})`; // the rim hugs the closing view
      shade.style.transform = `translateY(${(io(seg(p, 0.3, 0.55)) - 1) * 100}%)`;
      // Split line: in while the shade drops, out as the window shrinks.
      const s = out(seg(p, 0.34, 0.56)) * (1 - io(seg(p, 0.68, 0.8)));
      sl.style.opacity = sr.style.opacity = String(s);
      sl.style.transform = `translateX(${(s - 1) * 3}rem)`;
      sr.style.transform = `translateX(${(1 - s) * 3}rem)`;
      // Shrink into the slot above the final message.
      const m = io(seg(p, 0.68, 0.9));
      const target = slot.offsetHeight / (h + 2 * b);
      const dy = copy.offsetTop + slot.offsetTop + slot.offsetHeight / 2 - H / 2;
      frame.style.transform = `translateY(${dy * m}px) scale(${1 + (target - 1) * m})`;
      const c = out(seg(p, 0.8, 1));
      copy.style.opacity = String(c);
      copy.style.visibility = c > 0 ? 'visible' : 'hidden';
      copy.style.transform = `translateY(${(1 - c) * 1.5}rem)`;
      if (close < 0.5) el.dataset.tone = 'dark'; else delete el.dataset.tone;
    };
    const st = ScrollTrigger.create({
      trigger: q('.ws__pin'), start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true,
      onUpdate: (t) => render(t.progress), onRefresh: (t) => render(t.progress),
    });
    render(st.progress);
    return () => {
      el.classList.remove('is-live'); delete el.dataset.tone;
      [stage, frame, view, shade, bezel, copy, sl, sr].forEach((n) => (n.style.cssText = ''));
    };
  });
  return null;
}
