'use client';
// PRD section 05, The Regent difference (mockups approved by Arun, 25 Dec): the line the six continents stood on comes alive and draws the
// three differentiators the PRD names, in one stroke. line.ts draws; this has the words. The words are drafts until Regent approves them.
/* eslint-disable @next/next/no-img-element */
import { useRef } from 'react';
import { gsap } from 'gsap';
import { onScroll, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { artist, HALTS, LAST } from './line';
import { LIST } from './places';
import { Hand, speak } from './Words';

const TELLS = [
  { id: 'pace', hand: 'Always at', caps: 'your pace', text: 'Every journey starts with what interests you, how fast you like to travel and what matters most to you.', from: 30, to: 76 },
  { id: 'skill', hand: 'Shaped by', caps: 'expertise', text: 'We bring real knowledge of each destination, and established travel relationships, to every plan.', from: 102, to: 148 },
  { id: 'beyond', hand: 'Beyond the', caps: 'guidebook', text: 'We help you find distinctive, immersive experiences, well beyond conventional tourism.', from: 176 },
];

export function Difference() {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current!, page = el.closest<HTMLElement>('.v5-page')!, stage = el.querySelector<HTMLElement>('.v5-tale-stage')!;
    const photo = el.querySelector('img')!, over = el.querySelector<HTMLElement>('.v5-over')!;
    const [ground, canvas, ...own] = el.querySelectorAll('canvas'), main = artist(canvas, photo, ground), stills = own.map((c) => artist(c, photo));
    const now = { t: 0 }, upright = matchMedia('(max-aspect-ratio: 4/5)');

    const paint = () => {
      const shape = main.draw(now.t);
      over.style.clipPath = shape ? `path('${shape}Z')` : 'inset(50%)';
    };
    const size = () => {
      const flat = page.classList.contains('is-still'), W = stage.clientWidth, H = (flat ? stage.querySelector('.v5-tell')! : stage).clientHeight; // lying flat, each point has a screen of its own
      const tall = upright.matches, low = !tall && matchMedia(LIST).matches;
      const words = Math.min(...[...stage.querySelectorAll<HTMLElement>(':scope > .v5-tell > .v5-beat')].map((b) => b.offsetTop));
      // the line stands where the section before left it; upright it makes room for the words, and in a low window it runs under them
      const line = low ? H - 52 : tall ? Math.min(H * 0.56, words - 24) : H * 0.61 + 1;
      (flat ? stills : [main]).forEach((a) => a.size(W, H, line, low));
      if (flat) stills.forEach((a, i) => a.draw(HALTS[i][0] + 4));
      else { paint(); follow(); }
    };
    const ro = new ResizeObserver(size);
    ro.observe(stage);
    const near = new IntersectionObserver(([e]) => { // the photo behind the door is large: it waits until the hero is under way
      if (!e.isIntersecting) return;
      near.disconnect();
      photo.loading = 'eager';
      photo.decode().then(size, () => {});
    }, { rootMargin: '600% 0px' });
    near.observe(el);
    document.fonts.ready.then(size);

    // Read from the page itself every time, because opening a continent on a phone moves this section.
    let tl: gsap.core.Timeline | undefined;
    const follow = () => {
      const top = el.getBoundingClientRect().top;
      tl?.time(gsap.utils.clamp(0, LAST, -top / stage.clientHeight * 100));
      el.classList.toggle('is-here', top <= 0);
      // over the white page the bar is ink; over the photo it is white again
      if (top < 46 && !page.classList.contains('is-morning')) { page.classList.toggle('is-light', now.t < (upright.matches ? 273 : 261)); page.classList.remove('is-page'); }
    };
    const quiet = onScroll(follow);
    const mm = gsap.matchMedia();
    const calm = prefersReducedMotion() || page.classList.contains('is-still');
    if (!calm) mm.add('all', () => {
      tl = gsap.timeline({ paused: true, defaults: { ease: 'none' }, onUpdate: paint });
      tl.fromTo(now, { t: 0 }, { t: LAST, duration: LAST }, 0);
      for (const { id, from, to } of TELLS) {
        const sel = `.v5-${id}`;
        gsap.set(sel, { opacity: 0 });
        tl.set(sel, { opacity: 1 }, from).add(speak(sel, 24), from);
        if (to) tl.to(sel, { opacity: 0, y: 34, duration: 10, ease: 'power2.in' }, to);
      }
      tl.set('.v5-beyond-white', { opacity: 1 }, 176).add(speak('.v5-beyond-white', 24), 176);
      follow();
    });
    const still = () => { mm.revert(); tl = undefined; size(); };
    if (calm) size();
    page.addEventListener('still', still, { once: true });
    return () => { quiet(); near.disconnect(); ro.disconnect(); page.removeEventListener('still', still); };
  }, true);

  const words = ({ id, hand, caps, text }: (typeof TELLS)[number], white = '') => (
    <div className={`v5-beat v5-${id}${white}`}>
      <h3 className="v5-big" aria-label={`${hand} ${caps}`}><Hand>{hand}</Hand> <b>{caps}</b></h3>
      <p className="v5-text">{text}</p>
    </div>
  );

  return (
    <section ref={root} className="v5-tale" aria-labelledby="v5-difference">
      <div className="v5-tale-stage">
        <h2 id="v5-difference" className="v5-unseen">The Regent difference</h2>
        <img className="v5-unseen" src="/v5/seacave.webp" alt="" loading="lazy" />
        <canvas className="v5-floor" aria-hidden="true" />
        <canvas aria-hidden="true" />
        {TELLS.map((tell) => <div key={tell.id} className="v5-tell"><canvas aria-hidden="true" />{words(tell)}</div>)}
        <div className="v5-over" aria-hidden="true">{words(TELLS[2], '-white')}</div>
      </div>
    </section>
  );
}
