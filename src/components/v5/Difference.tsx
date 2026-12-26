'use client';
// PRD section 05, The Regent difference (paper stills approved by Arun, 26 Dec): one sheet of paper becomes a ribbon, a pop-up bridge and a
// door, for the three differentiators the PRD names. paper.ts draws; this has the words. The words are drafts until Regent approves them.
import { useRef } from 'react';
import { gsap } from 'gsap';
import { onScroll, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import type { paper } from './paper';
import { LIST, RISE } from './places';
import { bar, calm, LAST, LEAD, rest } from './steps';
import { Hand, speak } from './Words';

const TELLS = [
  { id: 'pace', hand: 'Always at', caps: 'your pace', text: 'Three cities in a week, or one island for ten days. We plan to the speed you like.', from: 30, to: 76 },
  { id: 'skill', hand: 'Shaped by', caps: 'expertise', text: 'We know the places, and we know the people who open their doors. Both go into every plan.', from: 102, to: 148 },
  { id: 'beyond', hand: 'Beyond the', caps: 'guidebook', text: 'We look for what most visitors miss, like a sea cave before the first boats arrive.', from: 176 },
];

export function Difference() {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current!, page = el.closest<HTMLElement>('.v5-page')!, stage = el.querySelector<HTMLElement>('.v5-tale-stage')!, canvas = el.querySelector('canvas')!;
    const over = el.querySelector<HTMLElement>('.v5-over')!, beyond = el.querySelector<HTMLElement>('.v5-tell-beyond')!, disc = page.querySelector<HTMLCanvasElement>('.v5-disc')!;
    const now = { t: 0 }, upright = matchMedia('(max-aspect-ratio: 4/5)'), list = matchMedia(LIST);
    let show: ReturnType<typeof paper> | undefined, tl: gsap.core.Timeline | undefined, left = false, ready = false, stale = true, risen = -1;

    const size = () => {
      if (el.classList.contains('is-flat')) return;
      const W = stage.clientWidth, H = stage.clientHeight, tall = upright.matches, low = !tall && list.matches;
      const words = Math.min(...[...stage.querySelectorAll<HTMLElement>(':scope > .v5-tell > .v5-beat')].map((b) => b.offsetTop));
      // upright the paper makes room for the words, and in a low window its foot runs under them
      show?.size(W, H, low ? H - 52 : tall ? Math.min(H * 0.56, words - 24) : H * 0.61, low);
      stale = true; risen = -1; follow();
    };
    const tick = () => {
      if (!show || !ready || page.classList.contains('is-in')) return;
      if (RISE.open !== risen && disc.checkVisibility({ visibilityProperty: true }) && disc.getBoundingClientRect().bottom > 0) { risen = RISE.open; show.rise(disc, risen); stale = true; } // the same drawing, lent to the introduction of the section before
      const box = stage.getBoundingClientRect();
      if (!stale || box.top >= innerHeight || box.bottom <= 0) return;
      stale = false;
      const shape = show.draw(now.t); // the opening of the door: white words inside it, dark ones around it
      over.style.clipPath = shape ? `path('${shape}Z')` : 'inset(50%)';
      beyond.style.clipPath = shape ? `path(evenodd, 'M-9 -9H${stage.clientWidth + 9}V${stage.clientHeight + 9}H-9Z${shape}Z')` : '';
    };
    const ro = new ResizeObserver(size);
    const near = new IntersectionObserver(async ([e]) => { // the introduction of the continents already needs the paper, so this starts during the hero
      if (!e.isIntersecting) return;
      near.disconnect();
      try {
        const { paper } = await import('./paper');
        await calm(); if (left || el.classList.contains('is-flat')) return;
        show = paper(canvas, lie);
        await rest(); if (left || !show) return;
        size();
        await rest(); if (left || !show) return;
        await show.load();
        await calm(); if (left || !show) return;
        show.draw(LAST * 0.45); await rest(); if (left || !show) return; show.rise(disc, RISE.open); ready = true; stale = true; el.classList.add('is-ready'); // both drawn once unseen: a first drawing is slow
      } catch { if (!left) lie(); }
    }, { rootMargin: '700% 0px' });

    // Read from the page itself every time, because opening a continent on a phone moves this section.
    const follow = () => {
      const top = el.getBoundingClientRect().top;
      const t = -top / stage.clientHeight * 100;
      tl?.time(gsap.utils.clamp(0, LAST, list.matches ? LEAD + (t < 0 ? t * LEAD / 85 : t) : t)); // in a list the ribbon starts as soon as it shows
      el.classList.toggle('is-here', top <= 0);
      // over the white page the bar is ink; over the photo it is white again
      if (top < 46 && el.nextElementSibling!.getBoundingClientRect().top >= 46 && !page.classList.contains('is-morning')) { // until the next section reaches the bar
        bar(page, 'is-light', now.t < (upright.matches ? 273 : 270));
        bar(page, 'is-page', list.matches && el.previousElementSibling!.getBoundingClientRect().bottom > 46); // the end of the list still passes under it
      }
    };
    const quiet = onScroll(follow);
    const mm = gsap.matchMedia();
    const lie = () => { // no motion, or no graphics card: the three pictures, each on a screen of its own
      if (left || el.classList.contains('is-flat')) return;
      mm.revert(); tl = undefined; show?.stop(); show = undefined; near.disconnect();
      over.style.clipPath = beyond.style.clipPath = '';
      el.classList.add('is-flat'); disc.classList.add('is-flat');
      follow();
    };
    page.addEventListener('still', lie, { once: true });
    if (prefersReducedMotion() || page.classList.contains('is-still')) lie();
    else {
      mm.add('all', () => {
        tl = gsap.timeline({ paused: true, defaults: { ease: 'none' }, onUpdate: () => { stale = true; } });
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
      ro.observe(stage); near.observe(el);
      document.fonts.ready.then(size);
      gsap.ticker.add(tick);
    }
    return () => { left = true; quiet(); gsap.ticker.remove(tick); near.disconnect(); ro.disconnect(); page.removeEventListener('still', lie); show?.stop(); };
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
        <canvas aria-hidden="true" />
        {TELLS.map((tell) => <div key={tell.id} className={`v5-tell v5-tell-${tell.id}`}>{words(tell)}</div>)}
        <div className="v5-over" aria-hidden="true">{words(TELLS[2], '-white')}</div>
      </div>
    </section>
  );
}
