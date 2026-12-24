'use client';
// All scroll motion on /v2, one trigger per section: the film, the climb, the ticket tearing, the window shade.
// Reduced motion: none of this runs, and the CSS shows each section in its final state.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion, scrollToTarget } from '@/engine';
import { usePage } from '@/engine/next';
import { v2 } from '@/data/v2';
import { rulerY } from '../climbScale';

gsap.registerPlugin(ScrollTrigger);
const clamp = gsap.utils.clamp(0, 1);

function film(el: HTMLElement) {
  const canvas = el.querySelector('canvas')!, ctx = canvas.getContext('2d')!;
  const set = innerWidth / innerHeight < 0.8 ? v2.opening.frames.mobile : v2.opening.frames.desktop;
  const n = set.to - set.from + 1;
  const imgs: (HTMLImageElement | undefined)[] = new Array(n);
  const state = { f: 0 };
  let off = false, next = 0;
  const draw = () => {
    const i = Math.round(state.f);
    let img: HTMLImageElement | undefined;
    for (let d = 0; d < n && !img; d++) img = imgs[i - d] ?? imgs[i + d];
    if (!img) return;
    const s = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  };
  // Every 8th frame first, so any scroll position has something close.
  const order = [...Array(n).keys()].sort((a, b) => +(a % 8 !== 0) - +(b % 8 !== 0) || a - b);
  const load = () => {
    if (off || next >= n) return;
    const i = order[next++], img = new Image();
    img.onload = () => { imgs[i] = img; if (Math.abs(i - state.f) < 8) draw(); load(); };
    img.onerror = load;
    img.src = `${set.dir}/f${String(set.from + i).padStart(3, '0')}.webp`;
  };
  for (let k = 0; k < 4; k++) load();
  const ro = new ResizeObserver(() => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr);
    draw();
  });
  ro.observe(canvas);
  gsap.to(state, { f: n - 1, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.5 } });
  return () => { off = true; ro.disconnect(); };
}

// Daylight to space: Maldives, Antarctica, Malawi, Mara, Alps, Machu Picchu, edge of space, aurora.
const SKY = gsap.utils.interpolate(['#ffffff', '#f1f8fe', '#e6f3fd', '#dbeefc', '#cde6fa', '#bcdcf6', '#14406f', '#061a30']);

function climb(el: HTMLElement) {
  el.classList.add('is-live');
  const q = gsap.utils.selector(el);
  const stops: HTMLElement[] = q('.v2-climb__stop'), photos: HTMLElement[] = q('.v2-climb__photo'), dots: HTMLElement[] = q('.v2-climb__ruler button');
  const pics = photos.map((p) => p.querySelector('img')!);
  const alts = stops.map((s) => Number(s.dataset.alt));
  const num: HTMLElement = q('.v2-climb__num')[0], mark: HTMLElement = q('.v2-climb__ruler i')[0], pin = q('.v2-climb__pin')[0];
  const ease = gsap.parseEase('power2.inOut'), lg = (a: number) => Math.log10(a + 1);
  const N = stops.length;
  let active = -1;
  const render = (p: number) => {
    const raw = p * (N - 1), i = Math.min(N - 2, Math.floor(raw));
    const t = ease(clamp((raw - i - 0.22) / 0.56)), x = i + t; // hold at each stop, then move
    const k = Math.round(x);
    if (k !== active) {
      active = k;
      stops.forEach((s, j) => { s.classList.toggle('is-active', j === k); s.toggleAttribute('inert', j !== k); });
      dots.forEach((d, j) => { if (j === k) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    }
    const a = 10 ** (lg(alts[i]) + (lg(alts[i + 1]) - lg(alts[i])) * t) - 1;
    num.textContent = Math.round(a).toLocaleString('en-US');
    mark.style.setProperty('--x', String(i === 0 ? 0.06 * t : i === 1 ? 0.06 + (rulerY(alts[2]) - 0.06) * t : rulerY(a)));
    photos.forEach((ph, j) => {
      const rise = j === 0 ? 1 : clamp(x - (j - 1)), sink = clamp(x - j);
      ph.style.clipPath = `inset(${(1 - rise) * 100}% 0 0 0)`;
      pics[j].style.translate = `0 ${(sink - (1 - rise)) * 6}%`;
      pics[j].style.scale = String(1.14 - rise * 0.06 + sink * 0.04);
    });
    el.style.backgroundColor = SKY(x / (N - 1));
    const dark = x > 5.5;
    el.classList.toggle('is-night', dark);
    if (dark) el.dataset.tone = 'dark'; else delete el.dataset.tone;
  };
  const st = ScrollTrigger.create({ trigger: pin, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true, onUpdate: (s) => render(s.progress) });
  render(0);
  const go = (e: Event) => {
    const d = (e.target as HTMLElement).closest<HTMLElement>('.v2-climb__ruler button');
    if (d) scrollToTarget(st.start + (st.end - st.start) * (Number(d.dataset.i) / (N - 1)) + 2);
  };
  el.addEventListener('click', go);
  return () => {
    el.removeEventListener('click', go); el.classList.remove('is-live', 'is-night'); el.style.cssText = ''; delete el.dataset.tone;
    stops.forEach((s) => s.removeAttribute('inert'));
  };
}

export function V2Motion() {
  usePage(() => {
    if (prefersReducedMotion()) return;
    const stopFilm = film(document.querySelector<HTMLElement>('.v2-open')!);
    const stopClimb = climb(document.querySelector<HTMLElement>('.v2-climb')!);

    // The ticket tears at its two perforations while it crosses the screen.
    const [, pay, fly] = gsap.utils.toArray<HTMLElement>('.v2-ticket li');
    const down = matchMedia('(max-width: 760px)').matches;
    gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: { trigger: '.v2-ticket', start: 'top 65%', end: 'bottom 45%', scrub: 0.6 } })
      .to([pay, fly], down ? { y: 14 } : { x: 22, y: 10 })
      .to(pay, { rotate: down ? 0.8 : 1.2 }, '<')
      .to(fly, down ? { y: 30, rotate: -0.8 } : { x: 48, y: 26, rotate: 3.2 });

    gsap.fromTo('.v2-window__shade', { yPercent: 0 }, { yPercent: -92, ease: 'none', scrollTrigger: { trigger: '.v2-window', start: 'top 70%', end: 'center 50%', scrub: 0.6 } });
    return () => { stopFilm(); stopClimb(); };
  });
  return null;
}
