'use client';
// The wordmark's letters rise out of the bottom edge, staggered, scrubbed as the footer comes into view.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

gsap.registerPlugin(ScrollTrigger);

export function FooterMotion() {
  usePage(() => {
    const mark = document.querySelector<HTMLElement>('.ft__mark');
    if (!mark || prefersReducedMotion()) return;
    const tw = gsap.fromTo(mark.children, { yPercent: 105 }, {
      yPercent: 0, ease: 'none', stagger: 0.06,
      scrollTrigger: { trigger: mark, start: 'top bottom', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true },
    });
    return () => { tw.scrollTrigger?.kill(); tw.revert(); };
  });
  return null;
}
