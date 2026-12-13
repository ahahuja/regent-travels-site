'use client';
// One driver for the climb: progress through the pinned section → position along the eight stops (0..7). Each stop
// holds, then moves to the next on an ease. The same position drives the altimeter (interpolated on a log scale,
// so 2,430 m to 20,000 m to 100 km reads as one climb), the photos (the next one rises in from below while the last
// drops away), the ruler marker, and the sky (cream ground to night; past the edge of space the section is marked
// dark so the nav and the AI bar turn white). Reduced motion: the static list of stops stays.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion, scrollToTarget } from '@/engine';
import { usePage } from '@/engine/next';
import { rulerY } from './climbScale';

gsap.registerPlugin(ScrollTrigger);

// Sky per stop: Maldives, Antarctica, Malawi, Mara, Alps, Machu Picchu, edge of space, aurora.
const SKY = ['#f7f4ef', '#eef0ee', '#f4ede3', '#f1e6d4', '#e6ebee', '#d9e2ea', '#173a5e', '#0b1114'];
const NIGHT_FROM = 5.55;

export function ClimbMotion() {
  usePage(() => {
    const el = document.querySelector<HTMLElement>('.alt');
    if (!el || prefersReducedMotion()) return;
    el.classList.add('is-live');
    const stops = gsap.utils.toArray<HTMLElement>('.alt__stop', el);
    const photos = stops.map((s) => s.querySelector<HTMLElement>('.alt__photo')!);
    const pics = photos.map((ph) => ph.querySelector<HTMLElement>('img')!);
    const dots = gsap.utils.toArray<HTMLElement>('.alt__dot', el);
    const alts = stops.map((s) => Number(s.dataset.alt));
    const num = el.querySelector<HTMLElement>('.alt__num')!;
    const pos = el.querySelector<HTMLElement>('.alt__pos')!;
    const count = el.querySelector<HTMLElement>('.alt__count b')!;
    const N = stops.length;
    const sky = gsap.utils.interpolate(SKY);
    const ease = gsap.parseEase('power2.inOut');
    const lg = (a: number) => Math.log10(a + 1);
    let active = -1, night = false;

    const setActive = (k: number) => {
      if (k === active) return; active = k;
      stops.forEach((s, i) => { s.classList.toggle('is-active', i === k); s.toggleAttribute('inert', i !== k); });
      dots.forEach((d, i) => d.classList.toggle('is-past', i <= k));
      count.textContent = String(k + 1).padStart(2, '0');
    };

    const render = (p: number) => {
      const raw = p * (N - 1);
      const i = Math.min(N - 2, Math.floor(raw));
      const f = raw - i;
      const t = ease(gsap.utils.clamp(0, 1, (f - 0.22) / 0.56)); // hold at each stop, then move
      const x = i + t; // eased position
      setActive(Math.round(x));
      // Altimeter on a log scale between the two stops.
      const a = Math.pow(10, lg(alts[i]) + (lg(alts[i + 1]) - lg(alts[i])) * t) - 1;
      num.textContent = Math.round(a).toLocaleString('en-US');
      pos.style.setProperty('--y', String(rulerY(a)));
      // Photos: k rises in over the move from k-1 to k; earlier ones sink and dim.
      photos.forEach((ph, k) => {
        const rise = gsap.utils.clamp(0, 1, x - (k - 1));
        const sink = gsap.utils.clamp(0, 1, x - k);
        ph.style.clipPath = k === 0 ? 'none' : `inset(${(1 - rise) * 100}% 0 0 0 round var(--alt-r))`;
        // Inside its frame: the new photo settles from a slight zoom, the old one drops away and dims.
        pics[k].style.translate = `0 ${(sink - (k === 0 ? 0 : 1 - rise)) * 6}%`;
        pics[k].style.scale = String(1.14 - Math.min(rise, 1) * 0.06 + sink * 0.04);
        pics[k].style.filter = sink > 0 ? `brightness(${1.06 - sink * 0.4}) contrast(1.02)` : '';
      });
      // Sky.
      el.style.setProperty('--alt-sky', sky(x / (N - 1)));
      const dark = x > NIGHT_FROM;
      if (dark !== night) { night = dark; el.classList.toggle('is-night', dark); if (dark) el.dataset.tone = 'dark'; else delete el.dataset.tone; }
      el.style.setProperty('--alt-stars', String(gsap.utils.clamp(0, 1, (x - 5) / 1.5)));
      el.style.setProperty('--alt-aurora', String(gsap.utils.clamp(0, 1, (x - 6.2) / 0.8)));
    };

    const pin = el.querySelector<HTMLElement>('.alt__pin')!;
    const trig = ScrollTrigger.create({
      trigger: pin, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true,
      onUpdate: (s) => render(s.progress),
    });
    render(0);
    // Click a ruler dot: travel to that stop.
    const onClick = (e: Event) => {
      const d = (e.target as HTMLElement).closest('.alt__dot') as HTMLElement | null;
      if (!d) return;
      scrollToTarget(trig.start + (trig.end - trig.start) * (Number(d.dataset.i) / (N - 1)) + 2);
    };
    el.addEventListener('click', onClick);
    return () => {
      el.removeEventListener('click', onClick); el.classList.remove('is-live', 'is-night'); delete el.dataset.tone;
      stops.forEach((s) => s.removeAttribute('inert'));
    };
  });
  return null;
}
