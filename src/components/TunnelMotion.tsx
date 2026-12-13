'use client';
// Scroll → depth, after the 21st.dev perspective tunnel. One driver (progress 0..1 of the pinned section) places
// every card and ring in 3D: cards stream out of the vanishing point in a tight ring around the copy, tilted,
// grow as they near, fly over the copy and off the edges. The copy goes from faint and soft to sharp as the
// cards arrive (the ink-bleed values, scrubbed) and stays sharp at the end.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

gsap.registerPlugin(ScrollTrigger);

// Positions around the centre (vw, vh) at the card's own depth, plus a tilt (deg). Close to the middle, like the reference.
const LANES: [number, number, number][] = [
  [-16, -14, -8], [15, -18, 9], [-19, 12, 6], [18, 13, -10], [-5, -22, 4], [6, 20, -6], [-24, -2, -12], [24, 2, 11],
  [11, -24, -5], [-12, 22, 8], [22, -9, 7], [-21, -17, -9], [2, -12, 12], [-3, 14, -7], [16, 21, 5], [-17, 4, 10],
];

export function TunnelMotion() {
  usePage(() => {
    const el = document.querySelector<HTMLElement>('.tunnel__pin');
    if (!el || prefersReducedMotion()) return;
    const words = gsap.utils.toArray<HTMLElement>('.tunnel__w', el);
    words.forEach((w) => w.classList.add('is-dim'));
    const cards = gsap.utils.toArray<HTMLElement>('.tunnel__card', el);
    const rings = gsap.utils.toArray<HTMLElement>('.tunnel__ring', el);
    const copy = el.querySelector<HTMLElement>('.tunnel__copy')!;
    const n = cards.length;
    const FAR = -3400, NEAR = 900;
    const GAP = 3000 / n; // depth between consecutive cards: a steady stream
    const TRAVEL = NEAR - FAR + GAP * n + 200; // every card has passed by the end
    const start = cards.map((_, i) => FAR - i * GAP);

    const stage = el.querySelector<HTMLElement>('.tunnel__stage')!;
    const nums = gsap.utils.toArray<HTMLElement>('.tunnel__num [data-count]', el);
    // Scale from the stage centre (the tunnel's vanishing point), not from the copy's own centre, which sits
    // lower because the copy is centred below the fixed header.
    const setOrigin = () => { copy.style.transformOrigin = `50% ${stage.clientHeight / 2 - copy.offsetTop}px`; };
    const LAND = 0.8; // cards and copy land together here; the last stretch of the pin inks the lead
    const place = (raw: number) => {
      const p = Math.min(1, raw / LAND);
      const d = p * TRAVEL;
      cards.forEach((c, i) => {
        const z = start[i] + d;
        const [lx, ly, r] = LANES[i % LANES.length];
        const x = lx * 1.3, y = ly * 1.25;
        const o = Math.min(gsap.utils.clamp(0, 1, (z - FAR) / 900), gsap.utils.clamp(0, 1, (NEAR - z) / 350));
        c.style.visibility = o <= 0.01 ? 'hidden' : 'visible';
        c.style.opacity = String(o);
        c.style.zIndex = String(Math.round(z + 5000));
        c.style.transform = `translate3d(${x}vw, ${y}vh, ${z}px) rotateZ(${r}deg) rotateY(${-x * 0.35}deg) rotateX(${y * 0.3}deg)`;
      });
      rings.forEach((ring, i) => {
        const z = ((i / rings.length) * 4200 + d * 0.5) % 4200 - 3400;
        ring.style.transform = `translate(-50%, -50%) translateZ(${z}px)`;
        ring.style.opacity = String(gsap.utils.clamp(0, 1, (z + 3400) / 1200) * gsap.utils.clamp(0, 1, (700 - z) / 700));
      });
      // Copy: starts tiny, faint and soft deep in the tunnel and approaches over the same scroll as the cards,
      // arriving full size and sharp exactly as the last card leaves. It then holds (it does not leave).
      const e = p < 1 ? p * (2 - p) * 0.5 + p * 0.5 : 1; // gentle ease-out, linear enough to track the cards
      copy.style.opacity = String(0.2 + 0.8 * Math.min(1, e * 1.4));
      copy.style.filter = e >= 0.999 ? 'none' : `blur(${(1 - e) * 6}px)`;
      copy.style.transform = `scale(${0.22 + 0.78 * e})`;
      // Lead: words fill grey → navy, Linnea style, from just before landing to the end of the pin.
      const lit = Math.round(gsap.utils.clamp(0, 1, (raw - 0.66) / 0.3) * words.length);
      words.forEach((w, i) => w.classList.toggle('is-dim', i >= lit));
      // Metrics count up with the same approach, reaching their values as the copy lands.
      const c = gsap.parseEase('power2.out')(gsap.utils.clamp(0, 1, (p - 0.35) / 0.65));
      nums.forEach((n) => { n.textContent = String(Math.round(Number(n.dataset.count) * c)); });
    };
    setOrigin();
    place(0);

    ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6,
      onUpdate: (s) => place(s.progress),
      onRefresh: (s) => { setOrigin(); place(s.progress); },
    });
    // Idle: the rings breathe very slightly while nobody scrolls.
    const idle = { t: 0 };
    const breathe = gsap.to(idle, { t: 1, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1,
      onUpdate: () => el.style.setProperty('--drift', String(idle.t)) });
    ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? breathe.play() : breathe.pause()) });
  });
  return null;
}
