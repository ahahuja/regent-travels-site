'use client';
// Scroll → depth. One driver (progress 0..1 of the pinned tunnel) places every card and ring in 3D space.
// Cards start deep (far, small, faint), travel towards the camera and fade as they pass it.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

gsap.registerPlugin(ScrollTrigger);

// Lanes around the centre, in % of the stage (x, y). The middle stays clear for the copy.
const LANES: [number, number][] = [
  [-33, -22], [31, -26], [-37, 20], [35, 22], [-14, -36], [15, 35], [-41, -2], [41, 2],
  [24, -38], [-26, 34], [39, -12], [-39, -30], [6, -40], [-6, 40], [31, 34], [-31, 8],
];

export function TunnelMotion() {
  usePage(() => {
    const el = document.querySelector<HTMLElement>('.tunnel');
    if (!el || prefersReducedMotion()) return;
    const cards = gsap.utils.toArray<HTMLElement>('.tunnel__card', el);
    const rings = gsap.utils.toArray<HTMLElement>('.tunnel__ring', el);
    const n = cards.length;
    const FAR = -5200, NEAR = 1000, SPAN = NEAR - FAR; // camera sits at z = perspective (1100px)
    const TRAVEL = SPAN + 3600; // so every card has passed by the end of the scroll
    const start = cards.map((_, i) => FAR - (i / n) * 3600); // staggered depths: a steady stream

    const place = (p: number) => {
      const d = p * TRAVEL;
      cards.forEach((c, i) => {
        const z = start[i] + d;
        const [x, y] = LANES[i % LANES.length];
        const fadeIn = gsap.utils.clamp(0, 1, (z - FAR) / 1400);
        const fadeOut = gsap.utils.clamp(0, 1, (NEAR - z) / 700);
        const o = Math.min(fadeIn, fadeOut);
        c.style.visibility = o <= 0.01 ? 'hidden' : 'visible';
        c.style.opacity = String(o);
        c.style.transform = `translate3d(${x}vw, ${y}vh, ${z}px)`;
        c.style.zIndex = String(Math.round(z + 6000)); // nearer cards paint over farther ones
      });
      rings.forEach((r, i) => {
        const z = ((i / rings.length) * 6000 + d * 0.6) % 6000 - 5200;
        r.style.transform = `translate(-50%, -50%) translateZ(${z}px)`;
        r.style.opacity = String(gsap.utils.clamp(0, 1, (z + 5200) / 1500) * gsap.utils.clamp(0, 1, (900 - z) / 900));
      });
    };
    place(0);

    ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6,
      onUpdate: (s) => place(s.progress),
      onRefresh: (s) => place(s.progress),
    });
    // Idle: the rings drift very slowly while nobody scrolls, so the tunnel never looks frozen.
    const idle = { t: 0 };
    const breathe = gsap.to(idle, { t: 1, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1,
      onUpdate: () => el.style.setProperty('--drift', String(idle.t)) });
    ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? breathe.play() : breathe.pause()) });
  });
  return null;
}
