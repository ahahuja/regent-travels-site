'use client';
// PRD section 08, credentials (Arun approved the mockups, 25 Dec). The plane flies into a keyhole and lands on the desk of a grand hotel;
// every key on the rack is a hotel partner, its logo engraved in the tag. The partners are Arun's list, the same twelve as on Regent's
// current site; the logos were traced from the pictures there. Regent has to confirm it may show them before launch.
import { useRef } from 'react';
import { gsap } from 'gsap';
import { onScroll, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import type { rack, Room } from './keys';
import { HOLE, KEYS_END, THROUGH } from './steps';
import { Hand, speak } from './Words';

// File of the logo and its name; the fifth is the key we end at
const PARTNERS = [
  ['raffles', 'Raffles Hotels & Resorts'], ['mandarin-oriental', 'Mandarin Oriental'], ['oetker-collection', 'Oetker Collection'], ['aman', 'Aman'],
  ['four-seasons', 'Four Seasons'], ['dorchester-collection', 'Dorchester Collection'], ['belmond', 'Belmond'], ['six-senses', 'Six Senses'],
  ['shangri-la', 'Shangri-La'], ['st-regis', 'St. Regis'], ['rosewood', 'Rosewood'], ['sujan', 'Suján'],
];

/** A keyhole around a point, as a CSS shape, with an edge of e all around it. */
const hole = (x: number, y: number, r0: number, e = 0) => {
  const p: string[] = [], r = r0 + e, neck = Math.acos(Math.min((r0 * 0.5 + e) / (r || 1), 1));
  for (let i = 0; i <= 60; i++) { const a = Math.PI - neck + i / 60 * (Math.PI + 2 * neck); p.push(`${(x + r * Math.cos(a)).toFixed(1)}px ${(y + r * Math.sin(a)).toFixed(1)}px`); }
  return `polygon(${p.join()}, ${x + r0 * 0.82 + e * 1.2}px ${y + r0 * 2.5 + e}px, ${x - r0 * 0.82 - e * 1.2}px ${y + r0 * 2.5 + e}px)`;
};

export function Keys() {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current!, page = el.closest<HTMLElement>('.v5-page')!, stage = el.querySelector<HTMLElement>('.v5-keys-stage')!, room = el.querySelector<HTMLElement>('.v5-keys-room')!, rim = el.querySelector<HTMLElement>('.v5-keys-rim')!, canvas = el.querySelector('canvas')!, plane = el.querySelector<HTMLElement>('.v5-keys-plane')!;
    const now: Room & { open: number; grow: number } = { open: 0, grow: 0, fly: 0, wall: 0, near: 0, lamp: 0, turn: 0 };
    let show: ReturnType<typeof rack> | undefined, tl: gsap.core.Timeline | undefined, left = false, here = false, ready = false, from = scrollY, W = 1, H = 1;
    let mouse: { x: number; y: number } | null = null, tapped = -1, tappedAt = 0;

    const cut = () => {
      const whole = now.grow === 1, x = W * HOLE.x, y = H * HOLE.y, small = Math.min(H * 0.075, W * 0.12), full = Math.hypot(W / 2, H * 0.58) * 1.05;
      const r = now.open * small * (full / small) ** now.grow;
      room.style.clipPath = whole ? 'none' : hole(x, y, r); rim.style.clipPath = hole(x, y, r, 7 * now.open);
      plane.style.display = now.fly > 0 ? 'none' : '';
      page.classList.toggle('is-in', whole && !!tl);
    };
    const follow = () => {
      const t = -el.getBoundingClientRect().top / stage.clientHeight * 100;
      if (!tl) return;
      tl.time(gsap.utils.clamp(0, KEYS_END, t));
      stage.style.visibility = t > 0 ? 'visible' : 'hidden';
      cut();
    };
    const quiet = onScroll(follow);
    const tick = (time: number, delta: number) => { // the lamp flickers and the keys never quite hang still
      const pace = Math.abs(scrollY - from) / H / Math.max(delta, 8) * 1000; from = scrollY;
      if (!show || !ready || !here || now.open === 0 || page.classList.contains('is-morning')) return;
      if (tapped >= 0 && Math.abs(scrollY - tappedAt) > 60) tapped = -1;
      const n = page.classList.contains('is-in') && mouse ? show.under(mouse.x, mouse.y) : tapped;
      show.hold(n); room.style.cursor = mouse && n >= 0 ? 'pointer' : '';
      show.draw(now, time, pace);
    };
    const move = (e: PointerEvent) => { mouse = e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY - stage.getBoundingClientRect().top } : null; };
    const leave = () => { mouse = null; };
    const tap = (e: MouseEvent) => {
      if (mouse || !show) return;
      const n = show.under(e.clientX, e.clientY - stage.getBoundingClientRect().top); tapped = n === tapped ? -1 : n; tappedAt = scrollY;
    };
    const mm = gsap.matchMedia();
    const lie = () => { // no motion, or no graphics card: a picture of the rack
      if (left || el.classList.contains('is-flat')) return;
      mm.revert(); gsap.set(el.querySelectorAll('.v5-beat, .v5-keys-dusk'), { clearProps: 'all' }); tl = undefined; show?.stop(); show = undefined; near.disconnect(); seen.disconnect();
      room.style.clipPath = stage.style.visibility = ''; page.classList.remove('is-in'); el.classList.add('is-flat');
    };
    let make: typeof rack | undefined, upright = false;
    const hang = () => { // a turned phone gets the rack of its new shape
      show?.stop(); ready = false; upright = W / H <= 0.8;
      show = make!(canvas, PARTNERS.map(([file]) => file), upright, () => { ready = true; el.classList.add('is-ready'); }, lie);
      show.size(W, H);
    };
    const size = () => { W = stage.clientWidth; H = stage.clientHeight; if (show && upright !== W / H <= 0.8) hang(); else show?.size(W, H); follow(); };
    const ro = new ResizeObserver(size);
    const seen = new IntersectionObserver((all) => { here = all.at(-1)!.isIntersecting; });
    const near = new IntersectionObserver(async ([e]) => { // fetched while the section before is on the screen
      if (!e.isIntersecting) return;
      near.disconnect();
      try {
        make = (await import('./keys')).rack;
        if (left || el.classList.contains('is-flat')) return;
        size(); hang();
      } catch { lie(); }
    }, { rootMargin: '250% 0px' });
    page.addEventListener('still', lie, { once: true });
    if (prefersReducedMotion() || page.classList.contains('is-still')) lie();
    else {
      mm.add('all', () => {
        gsap.set('.v5-keys .v5-beat', { autoAlpha: 0 });
        tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
          .to('.v5-keys-dusk', { opacity: 1, duration: 26 }, 0)
          .to(now, { open: 1, duration: 14, ease: 'power2.out' }, 0.01).to(now, { grow: 1, duration: 54, ease: 'sine.inOut' }, 26)
          .to(now, { fly: 1, duration: 106 - THROUGH }, THROUGH)
          .set('.v5-keys .v5-beat', { autoAlpha: 1 }, 84).add(speak('.v5-keys', 24), 84)
          .to(now, { lamp: 1, duration: 116 }, 120)
          .to(now, { wall: 1, duration: 60, ease: 'sine.inOut' }, 123)
          .to(now, { near: 1, duration: 52, ease: 'sine.inOut' }, 204)
          .to(now, { turn: 1, duration: 32, ease: 'sine.inOut' }, 238)
          .set({}, {}, KEYS_END);
        follow();
      });
      ro.observe(stage); seen.observe(stage); near.observe(el);
      gsap.ticker.add(tick);
      room.addEventListener('pointermove', move); room.addEventListener('pointerleave', leave); room.addEventListener('click', tap);
    }
    return () => {
      left = true; quiet(); gsap.ticker.remove(tick); ro.disconnect(); near.disconnect(); seen.disconnect(); page.removeEventListener('still', lie); page.classList.remove('is-in');
      room.removeEventListener('pointermove', move); room.removeEventListener('pointerleave', leave); room.removeEventListener('click', tap); show?.stop();
    };
  });

  return (
    <section ref={root} className="v5-keys" aria-labelledby="v5-keys">
      <div className="v5-keys-stage">
        <div className="v5-keys-dusk" />
        <div className="v5-keys-rim" />
        <div className="v5-keys-room">
          <canvas aria-hidden="true" />
          <div className="v5-beat">
            <h2 id="v5-keys" className="v5-big" aria-label="We hold the keys"><Hand>We hold the</Hand> <b>keys</b></h2>
            <p className="v5-text">Hotels that open a little wider for our travelers.</p>
          </div>
          <ul className="v5-unseen">{PARTNERS.map(([file, name]) => <li key={file}>{name}</li>)}</ul>
        </div>
        <canvas className="v5-keys-plane" aria-hidden="true" />
      </div>
    </section>
  );
}
