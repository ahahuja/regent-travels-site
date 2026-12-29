// Smooth scroll on ONE clock: Lenis is driven by gsap.ticker, ScrollTrigger reads Lenis.
// Reduced motion → native scroll, no Lenis.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
const listeners = new Set<(s: ScrollState) => void>();

export type ScrollState = { y: number; velocity: number; progress: number };
const state: ScrollState = { y: 0, velocity: 0, progress: 0 };

export function initScroll() {
  if (lenis || prefersReducedMotion()) {
    // Still publish native scroll position for WebGL sync.
    if (!lenis) addEventListener('scroll', nativeTick, { passive: true });
    return;
  }
  // lerp 0.1 (Arun, 13 Dec): smooth but responsive; 0.06 felt laggy behind the wheel.
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 0.95, touchMultiplier: 1.2, anchors: true });
  lenis.on('scroll', (l: Lenis) => {
    state.y = l.scroll;
    state.velocity = l.velocity;
    state.progress = l.limit > 0 ? l.scroll / l.limit : 0; // Lenis reports 1 on pages that cannot scroll
    ScrollTrigger.update();
    listeners.forEach((fn) => fn(state));
  });
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

function nativeTick() {
  const max = document.documentElement.scrollHeight - innerHeight;
  state.velocity = scrollY - state.y;
  state.y = scrollY;
  state.progress = max > 0 ? scrollY / max : 0;
  listeners.forEach((fn) => fn(state));
}

export const onScroll = (fn: (s: ScrollState) => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
export const scrollState = () => state;
export const stopScroll = () => lenis?.stop();
export const startScroll = () => lenis?.start();
/** How heavy the page is under a wheel. glide: how far it runs on after the wheel stops, lower is longer. pull: the share of each turn that counts.
 *  ahead: how many screens a hard spin can run ahead of the page, which caps its speed. No arguments put the site's own back. */
export const setWeight = (glide = 0.1, pull = 1, ahead = Infinity) => {
  if (!lenis) return;
  const l = lenis;
  l.options.lerp = glide;
  l.options.virtualScroll = ahead === Infinity ? undefined : (turn) => {
    if (turn.event.type !== 'wheel' || !turn.deltaY) return true;
    const most = ahead * innerHeight, to = gsap.utils.clamp(l.animatedScroll - most, l.animatedScroll + most, l.targetScroll + turn.deltaY * pull);
    turn.deltaY = to - l.targetScroll || Math.sign(turn.deltaY) * 0.01; // never 0: Lenis would leave the turn to the browser, which jumps
    return true;
  };
};
export function resetScroll() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else scrollTo(0, 0);
  state.y = 0;
  state.velocity = 0;
}
export function scrollToTarget(target: string | HTMLElement | number, duration = 1.8, easing = (t: number) => 1 - Math.pow(1 - t, 4)) {
  if (lenis) lenis.scrollTo(target, { duration, easing });
  else if (typeof target === 'number') scrollTo({ top: target });
  else (typeof target === 'string' ? document.querySelector(target) : target)?.scrollIntoView();
}
