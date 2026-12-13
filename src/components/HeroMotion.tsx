'use client';
// Drives the hero: scroll position → frame index on a canvas (one clock: GSAP ticker / ScrollTrigger),
// plus the text beats, each inked in and out at its point in the flight.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

gsap.registerPlugin(ScrollTrigger, SplitText);

type Set = { dir: string; count: number };
const INK_IN = { filter: 'blur(20px)', opacity: 0, scale: 0.9 };
const INK_OUT = { filter: 'blur(14px)', opacity: 0, scale: 1.04 };

export function HeroMotion({ frames }: { frames: { desktop: Set; mobile: Set } }) {
  usePage(({ intro }) => {
    const el = document.querySelector<HTMLElement>('.hero');
    if (!el || prefersReducedMotion()) return;
    const q = gsap.utils.selector(el);
    const canvas = q('.hero__canvas')[0] as HTMLCanvasElement;
    const ctx = canvas.getContext('2d')!;
    const set = innerWidth / innerHeight < 0.8 ? frames.mobile : frames.desktop;
    const n = set.count;
    const imgs: HTMLImageElement[] = new Array(n);
    let cancelled = false;

    // Load order: coarse pass (every 8th frame) so any scroll position has something close, then fill in.
    const order = [...Array(n).keys()].sort((a, b) => (a % 8 === 0 ? 0 : 1) - (b % 8 === 0 ? 0 : 1) || a - b);
    let next = 0;
    const loadNext = () => {
      if (cancelled || next >= order.length) return;
      const i = order[next++];
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => { imgs[i] = img; if (Math.round(state.f) === i) draw(); loadNext(); };
      img.onerror = loadNext;
      img.src = `${set.dir}/f${String(i).padStart(3, '0')}.webp`;
    };
    for (let k = 0; k < 4; k++) loadNext(); // four parallel streams

    // Canvas sized to the stage in device pixels (capped at 2x), image drawn "cover".
    const size = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      draw();
    };
    const nearest = (i: number) => {
      for (let d = 0; d < n; d++) {
        if (imgs[i - d]) return imgs[i - d];
        if (imgs[i + d]) return imgs[i + d];
      }
      return null;
    };
    const state = { f: 0 };
    let drawn = -1;
    function draw() {
      const img = nearest(Math.round(state.f));
      if (!img) return;
      const cw = canvas.width, ch = canvas.height;
      const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * s, h = img.naturalHeight * s;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
      if (drawn < 0) el!.classList.add('is-playing');
      drawn = Math.round(state.f);
    }
    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);

    // Scroll → frame. A short scrub smooths wheel steps into a glide.
    gsap.to(state, {
      f: n - 1, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true },
      onUpdate: () => { if (Math.round(state.f) !== drawn) draw(); },
    });

    // Text beats on the same scroll: ink in at the start of each window, ink out at its end.
    const tl = gsap.timeline({
      defaults: { ease: 'power2.out' },
      scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.5 },
    });
    tl.set({}, {}, 1); // timeline length = 1 = scroll progress
    q('[data-beat]').forEach((beat: HTMLElement) => {
      const [a, b] = beat.dataset.beat!.split(',').map(Number);
      const words = beat.querySelectorAll('[data-ink]');
      const parts: Element[] = [];
      words.forEach((w) => parts.push(...SplitText.create(w, { type: 'words', wordsClass: 'word' }).words));
      const blocks = [...beat.querySelectorAll('.label, [data-ink-block]')];
      gsap.set(beat, { autoAlpha: 1 });
      const inLen = Math.min(0.07, (b - a) / 3);
      if (a > 0) {
        tl.from(parts, { ...INK_IN, duration: inLen, stagger: inLen / Math.max(parts.length, 1) / 1.5 }, a)
          .from(blocks, { ...INK_IN, duration: inLen * 0.8, stagger: 0.01 }, a + inLen * 0.4);
      }
      if (b < 1) tl.fromTo(beat, { filter: 'blur(0px)', opacity: 1, scale: 1 }, { ...INK_OUT, duration: 0.05, ease: 'power2.in', immediateRender: false }, b - 0.05);
    });
    tl.to(q('.hero__scrim'), { opacity: 1, duration: 0.12, ease: 'none' }, 0.26)
      .to(q('.hero__cue'), { autoAlpha: 0, duration: 0.04, ease: 'none' }, 0.01);

    // Header logo: white for as long as the header sits over the hero, colour once the hero has scrolled away.
    ScrollTrigger.create({
      trigger: el, start: 'top bottom', end: 'bottom top+=80',
      invalidateOnRefresh: true, toggleClass: { targets: document.documentElement, className: 'header-on-dark' },
    });

    // Opening beat inks in once the page is ready (it's on screen before any scroll).
    const first = q('.hero__beat--0')[0];
    if (first) {
      const words = first.querySelectorAll('.label, .word');
      gsap.set(words, INK_IN); // hidden until the loader/star reveal hands over
      intro.to(words, { filter: 'blur(0px)', opacity: 1, scale: 1, duration: 1.5, stagger: 0.07, ease: 'power2.out', clearProps: 'filter' }, 0.1);
    }

    // Idle: the cloud view breathes very slightly while nobody scrolls.
    const idle = gsap.to(canvas, { scale: 1.025, duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom top', onToggle: (s) => (s.isActive ? idle.play() : idle.pause()) });

    return () => { cancelled = true; document.documentElement.classList.remove('header-on-dark'); ro.disconnect(); };
  });
  return null;
}
