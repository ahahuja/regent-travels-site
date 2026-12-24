'use client';
// The cover of /v4: the lead picture opens from its place under the headline to the whole screen, then the shared
// HeroMotion carries on through the film. Without motion the cover keeps a still picture and nothing here runs.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

gsap.registerPlugin(ScrollTrigger);

export function V4Motion() {
  usePage(() => {
    if (prefersReducedMotion()) return;
    const cover = document.querySelector<HTMLElement>('.v4-cover')!;
    const [stage, frame, film, pic, words] = ['.hero__stage', '.v4-cover__frame', '.v4-film', '.v4-film__pic', '.v4-cover__words'].map((s) => cover.querySelector<HTMLElement>(s)!);
    const ease = gsap.parseEase('power2.inOut');
    let box = { l: 0, t: 0, r: 0, b: 0, s: 1, x: 0, y: 0 }, p = 0;
    const draw = () => {
      const k = 1 - ease(Math.min(1, p / 0.24));
      film.style.clipPath = `inset(${box.t * k}px ${box.r * k}px ${box.b * k}px ${box.l * k}px)`;
      pic.style.transform = `translate(${box.x * k}px, ${box.y * k}px) scale(${1 + (box.s - 1) * k})`;
      words.style.visibility = k < 0.02 ? 'hidden' : '';
    };
    const measure = () => {
      const S = stage.getBoundingClientRect(), f = frame.getBoundingClientRect();
      const l = f.left - S.left, t = f.top - S.top;
      box = {
        l, t, r: S.width - l - f.width, b: S.height - t - f.height, s: Math.max(f.width / S.width, f.height / S.height),
        x: l + f.width / 2 - S.width / 2, y: t + f.height / 2 - S.height / 2,
      };
      draw();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(frame); ro.observe(stage);
    ScrollTrigger.create({ trigger: cover, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { p = s.progress; draw(); } });
    return () => ro.disconnect();
  });
  return null;
}
