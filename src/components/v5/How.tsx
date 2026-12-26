'use client';
// PRD section 07, how it works: Discover, Design, Experience (Arun approved the mockups, 25 Dec). One sheet of paper goes through all three:
// a wish writes itself on a letter, the letter opens into a pop-up map, and the map folds into a plane that flies out over the real place.
// how.ts paints; this has the words and the timing. The words are drafts until Regent confirms how they work.
import { useRef } from 'react';
import { gsap } from 'gsap';
import { onScroll, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import type { folder, Now } from './how';
import { EARLY, STEPS_END, THROUGH, bar, calm } from './steps';
import { Hand, speak } from './Words';

const STEPS = [
  { id: 'wish', hand: 'It starts with a', caps: 'wish', text: 'Tell us how you want to feel, who is coming, and what you have always wanted to see.' },
  { id: 'plan', hand: 'Then we shape the', caps: 'plan', text: 'The same page opens into your route, with every stay and every day placed around you.' },
  { id: 'live', hand: 'And then you', caps: 'live it', text: 'Everything is arranged before you leave, so your days are your own.' },
];

export function How() {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current!, page = el.closest<HTMLElement>('.v5-page')!, stage = el.querySelector<HTMLElement>('.v5-how-stage')!, canvas = el.querySelector('canvas')!, keys = page.querySelector<HTMLElement>('.v5-keys')!;
    const now: Now = { ink: 0, open: 0, view: 0, rise: 0, route: 0, flat: 0, smooth: 0, nose: 0, sides: 0, wings: 0, fly: 0, cloud: 0, land: 0, away: 0 };
    let show: ReturnType<typeof folder> | undefined, tl: gsap.core.Timeline | undefined, left = false, here = false, ready = false, stale = true;

    const follow = () => {
      const top = el.getBoundingClientRect().top;
      tl?.time(Math.max(EARLY - top / stage.clientHeight * 100, 0));
      el.classList.toggle('is-near', top > 0 && top < 330); // the words above fade before they reach the bar, and its shade must not fall on the light page coming up
      if (top < 46 && !page.classList.contains('is-morning')) { bar(page, 'is-light', tl ? now.land < 0.5 || now.cloud > 0.6 : el.querySelector('.v5-step-live')!.getBoundingClientRect().top > 46); bar(page, 'is-page', false); } // the bar is white over the photo
    };
    const quiet = onScroll(follow);
    // leaves, water and the plane never quite hold still, so while they are in the picture it is painted all the time
    const tick = (time: number) => {
      if (!show || !ready || !here || page.classList.contains('is-in') || !(stale || now.open < 0.5 || now.land > 0 || now.cloud > 0)) return;
      stale = false;
      show.draw(now, time, keys.getBoundingClientRect().top < 0 && !keys.classList.contains('is-flat')); // over the keys, the plane is in front of them
    };
    const mm = gsap.matchMedia();
    const lie = () => { // no motion, or no graphics card: the three pictures, each on a screen of its own
      if (left || el.classList.contains('is-flat')) return;
      mm.revert(); gsap.set(el.querySelectorAll('.v5-beat'), { clearProps: 'all' }); tl = undefined; show?.stop(); show = undefined; near.disconnect(); seen.disconnect();
      el.classList.add('is-flat');
      follow();
    };
    const size = () => { show?.size(stage.clientWidth, stage.clientHeight); stale = true; follow(); };
    const ro = new ResizeObserver(size);
    const seen = new IntersectionObserver((all) => { here = all.at(-1)!.isIntersecting; stale = true; });
    const near = new IntersectionObserver(async ([e]) => { // fetched well before, so that the letter is there when the visitor is
      if (!e.isIntersecting) return;
      near.disconnect();
      try {
        const { folder } = await import('./how');
        if (left || el.classList.contains('is-flat')) return;
        show = folder(canvas, keys.querySelector<HTMLCanvasElement>('.v5-keys-plane')!, getComputedStyle(page).getPropertyValue('--v5-hand'), async () => {
          if (!here) await calm(); if (left || !show) return;
          show.draw(now, 0); ready = true; stale = true; el.classList.add('is-ready'); // drawn once unseen: a first drawing is slow
        }, lie);
        size();
      } catch { lie(); }
    }, { rootMargin: '900% 0px' });
    page.addEventListener('still', lie, { once: true });
    if (prefersReducedMotion() || page.classList.contains('is-still')) lie();
    else {
      mm.add('all', () => {
        tl = gsap.timeline({ paused: true, defaults: { ease: 'none' }, onUpdate: () => { stale = true; } });
        const at = (t: number) => t + EARLY;
        const say = (id: string, from: number, to?: number) => {
          gsap.set(`.v5-step-${id} .v5-beat`, { opacity: 0 });
          tl!.set(`.v5-step-${id} .v5-beat`, { opacity: 1 }, at(from)).add(speak(`.v5-step-${id}`, 24), at(from));
          if (to) tl!.to(`.v5-step-${id} .v5-beat`, { opacity: 0, y: 34, duration: 10, ease: 'power2.in' }, at(to));
        };
        say('wish', -20, 72); say('plan', 142, 198); say('live', 316, 350);
        tl.to(now, { ink: 0.985, duration: 68 }, at(-30)).to(now, { ink: 1, duration: 16 }, at(38)) // the wish, and the pen is put down
          .to(now, { open: 1, duration: 46, ease: 'sine.inOut' }, at(74)).to(now, { view: 1, duration: 58, ease: 'sine.inOut' }, at(76))
          .to(now, { rise: 1, duration: 48 }, at(112)).to(now, { route: 1, duration: 46, ease: 'sine.inOut' }, at(132))
          .to(now, { rise: 0, duration: 26, ease: 'sine.in' }, at(198)).to(now, { flat: 1, duration: 16 }, at(206)).to(now, { smooth: 1, duration: 16 }, at(214))
          .to(now, { nose: 1, duration: 20, ease: 'sine.inOut' }, at(222)).to(now, { sides: 1, duration: 20, ease: 'sine.inOut' }, at(238)).to(now, { wings: 1, duration: 18, ease: 'sine.inOut' }, at(253))
          .to(now, { fly: 1, duration: 62, ease: 'sine.inOut' }, at(266))
          .to(now, { cloud: 1.45, duration: 24, ease: 'sine.out' }, at(272)).set(now, { land: 0.001 }, at(296)).to(now, { land: 1, duration: 1 }, at(296)).to(now, { cloud: 0, duration: 30, ease: 'sine.inOut' }, at(297))
          .to(now, { away: 1, duration: 22 + THROUGH }, at(STEPS_END - 46)).to(now, { route: 0, duration: 24 }, at(STEPS_END - 48 + THROUGH));
        follow();
      });
      ro.observe(stage); seen.observe(stage); near.observe(el);
      gsap.ticker.add(tick);
    }
    return () => { left = true; quiet(); gsap.ticker.remove(tick); ro.disconnect(); near.disconnect(); seen.disconnect(); page.removeEventListener('still', lie); show?.stop(); };
  }, true);

  return (
    <section ref={root} className="v5-how" aria-labelledby="v5-how">
      <h2 id="v5-how" className="v5-unseen">How it works</h2>
      <div className="v5-how-stage">
        <canvas aria-hidden="true" />
        {STEPS.map(({ id, hand, caps, text }) => (
          <div key={id} className={`v5-step v5-step-${id}`}>
            <div className="v5-beat">
              <h3 className="v5-big" aria-label={`${hand} ${caps}`}><Hand>{hand}</Hand> <b>{caps}</b></h3>
              <p className="v5-text">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
