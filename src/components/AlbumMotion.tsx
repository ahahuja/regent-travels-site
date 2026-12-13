'use client';
// One driver for the album: progress through the pinned section → position along the eight prints. Each print
// holds in the centre while it develops (milky to full colour), then is tossed onto the pile as the next one slides
// up behind a short shutter flash. The full-bleed photo behind crossfades with it. Idle: the centre print breathes.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion, scrollToTarget } from '@/engine';
import { usePage } from '@/engine/next';

gsap.registerPlugin(ScrollTrigger);

export function AlbumMotion() {
  usePage(() => {
    const el = document.querySelector<HTMLElement>('.alb');
    if (!el || prefersReducedMotion()) return;
    el.classList.add('is-live');
    const stage = el.querySelector<HTMLElement>('.alb__stage')!;
    stage.dataset.tone = 'dark'; // full-bleed photo: the nav and the AI bar go white over it
    const prints = gsap.utils.toArray<HTMLElement>('.alb__print', el);
    const pols = prints.map((p) => p.querySelector<HTMLElement>('.pol')!);
    const pics = prints.map((p) => p.querySelector<HTMLElement>('.pol__photo img')!);
    const hazes = prints.map((p) => p.querySelector<HTMLElement>('.pol__haze')!);
    const links = prints.map((p) => p.querySelector<HTMLAnchorElement>('.pol__cta')!);
    const bgs = gsap.utils.toArray<HTMLElement>('.alb__bgimg', el);
    const flash = el.querySelector<HTMLElement>('.alb__flash')!;
    const count = el.querySelector<HTMLElement>('.alb__count b')!;
    const tilts = prints.map((p) => Number(p.dataset.tilt));
    const N = prints.length;
    const ease = gsap.parseEase('power3.inOut');
    const clamp = gsap.utils.clamp(0, 1);
    let W = 0, H = 0, phone = false, active = -1, last = 0;

    const measure = () => { W = stage.clientWidth; H = stage.clientHeight; phone = W < 700; render(last); };
    const setActive = (k: number) => {
      if (k === active) return; active = k;
      prints.forEach((p, i) => { p.classList.toggle('is-active', i === k); links[i].tabIndex = i === k ? 0 : -1; p.setAttribute('aria-hidden', String(i !== k)); });
      count.textContent = String(k + 1).padStart(2, '0');
    };

    function render(p: number) {
      last = p;
      const raw = p * (N - 1);
      const i = Math.min(N - 2, Math.floor(raw));
      const t = ease(clamp((raw - i - 0.3) / 0.6)); // hold first (the print develops), then the swap
      const x = i + t;
      setActive(Math.round(x));
      const sc = phone ? 0.3 : 0.36;
      const pileX = phone ? -W * 0.5 + W * 0.2 : -W * 0.5 + Math.max(W * 0.14, 150);
      const pileY = phone ? H * 0.34 : H * 0.24;
      let fl = 0;
      prints.forEach((pr, k) => {
        const e = k === 0 ? 1 : clamp(x - (k - 1)); // slide up into the centre
        const l = clamp(x - k); // toss onto the pile
        const jx = ((k % 3) - 1) * (phone ? 8 : 16), jy = (((k * 7) % 5) - 2) * (phone ? 5 : 9);
        const tx = (pileX + jx) * l;
        const ty = (1 - e) * H * 0.95 + (pileY + jy) * l - Math.sin(l * Math.PI) * H * 0.12; // a small arc on the toss
        const rot = (1 - e) * 4 + tilts[k] * l;
        const s = 1 - (1 - sc) * l;
        pr.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg) scale(${s})`;
        pr.style.visibility = e <= 0 ? 'hidden' : 'visible';
        // Develop: milky white to full colour over the hold after the print lands.
        const dev = k === 0 ? clamp(raw / 0.3) : clamp((raw - (k - 1) - 0.82) / 0.25);
        hazes[k].style.opacity = String(1 - dev);
        pics[k].style.filter = `saturate(${0.15 + 0.85 * dev}) brightness(${1.2 - 0.2 * dev}) contrast(${0.85 + 0.15 * dev})`;
        if (k > 0) fl = Math.max(fl, clamp(1 - Math.abs(e - 0.12) / 0.12));
        bgs[k].style.opacity = String(k === 0 ? 1 : e);
      });
      flash.style.opacity = String(fl * 0.55);
    }

    const pin = el.querySelector<HTMLElement>('.alb__pin')!;
    const trig = ScrollTrigger.create({
      trigger: pin, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true,
      onUpdate: (s) => render(s.progress), onRefresh: measure,
    });
    measure();
    // Click a print on the pile: go back to it.
    const onClick = (e: Event) => {
      const pr = (e.target as HTMLElement).closest('.alb__print') as HTMLElement | null;
      if (!pr || pr.classList.contains('is-active')) return;
      e.preventDefault();
      scrollToTarget(trig.start + (trig.end - trig.start) * (Number(pr.dataset.i) / (N - 1)) + 2);
    };
    el.addEventListener('click', onClick);
    const ro = new ResizeObserver(measure); ro.observe(stage);
    return () => {
      el.removeEventListener('click', onClick); ro.disconnect(); el.classList.remove('is-live'); delete stage.dataset.tone;
      prints.forEach((p, i) => { p.style.cssText = `--tilt:${tilts[i]}deg`; p.removeAttribute('aria-hidden'); links[i].tabIndex = 0; });
      pols.forEach((p) => p.style.removeProperty('transform'));
    };
  });
  return null;
}
