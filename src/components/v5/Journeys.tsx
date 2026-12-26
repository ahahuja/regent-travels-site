'use client';
// PRD section 06, featured journeys (Arun, 25 Dec: Santorini, Sydney and Dubai). The page itself becomes the place: the paper rises into a
// model of it, the sun crosses with real moving shadows, and where the light lands the paper turns into the real photograph.
// journeys.ts paints; this has the words and the timing. The itineraries are drafts until Regent approves them.
import { useRef } from 'react';
import { gsap } from 'gsap';
import { onScroll, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { Btn } from './Btn';
import type { Now, theatre } from './journeys';
import { AHEAD, EACH, FIRST, FLY, TRIP_PACE, TRIP_RESTS, TRIPS_END } from './trips';
import { bar } from './steps';
import { Hand, speak } from './Words';

const TRIPS = [
  { id: 'santorini', hand: 'Six days on', caps: 'Santorini', text: 'A white house on the cliff, long lunches by the water, and every evening saved for the sunset.' },
  { id: 'sydney', hand: 'Nine days around', caps: 'Sydney', text: 'Begin with a night at the Opera House, then take the ferry out to the beaches.' },
  { id: 'dubai', hand: 'Four days in', caps: 'Dubai', text: 'Start in the spice markets by the creek and end with dinner high above the city lights.' },
];

export function Journeys() {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current!, page = el.closest<HTMLElement>('.v5-page')!, stage = el.querySelector<HTMLElement>('.v5-trips-stage')!;
    const canvas = el.querySelector('canvas')!, over = el.querySelector<HTMLElement>('.v5-over')!, intro = el.querySelector('.v5-trips-intro')!, sheet = el.querySelector('.v5-sheet')!;
    const now: Now = { city: 0, rise: 0, sun: 0, cam: 1, bloom: 0, near: 0, words: 0 }, ready: boolean[] = [];
    let show: ReturnType<typeof theatre> | undefined, tl: gsap.core.Timeline | undefined, left = false;

    const paint = () => {
      const here = ready[now.city], light = show && here ? show.draw(now) : '';
      el.classList.toggle('is-ready', !!here);
      over.style.clipPath = light && now.bloom > 0 ? light : 'inset(50%)';
    };
    const follow = () => {
      const top = el.getBoundingClientRect().top;
      tl?.time(gsap.utils.clamp(0, TRIPS_END + AHEAD, AHEAD - top / stage.clientHeight * 100 / TRIP_PACE));
      const clean = sheet.getBoundingClientRect().top; // the clean page that slides over a photo
      el.classList.toggle('is-near', (top > 0 && top < 330) || clean < 210); // the words above fade before they reach the bar, and its shade must not fall on the light page coming up
      if (top < 46 && el.nextElementSibling!.getBoundingClientRect().top >= 46 && !page.classList.contains('is-morning')) { // until the next section reaches the bar
        bar(page, 'is-light', tl ? clean < 46 || !(ready[now.city] && now.bloom > 0.8) : intro.getBoundingClientRect().bottom > 46); // the bar is white over the photos
        bar(page, 'is-page', false);
      }
    };
    const quiet = onScroll(follow);
    const mm = gsap.matchMedia();
    const lie = () => { // no motion, or no graphics card: the three photos, each on a screen of its own
      if (left || el.classList.contains('is-flat')) return;
      mm.revert(); gsap.set(el.querySelectorAll('.v5-beat, .v5-cta'), { clearProps: 'all' }); tl = undefined; show?.stop(); show = undefined; near.disconnect(); early.disconnect();
      el.classList.add('is-flat');
      follow();
    };
    const size = () => { show?.size(stage.clientWidth, stage.clientHeight); paint(); follow(); };
    const ro = new ResizeObserver(size);
    const near = new IntersectionObserver(async ([e]) => { // fetched while the section before is on the screen
      if (!e.isIntersecting) return;
      near.disconnect();
      try {
        const { theatre } = await import('./journeys');
        if (left || el.classList.contains('is-flat')) return;
        show = theatre(canvas, (city) => { ready[city] = true; if (city === now.city) { paint(); follow(); } }, lie);
        size();
      } catch { lie(); }
    }, { rootMargin: '400% 0px' });
    const early = new IntersectionObserver(([e]) => { // the files come first, while the hero is still on the screen
      if (!e.isIntersecting) return;
      early.disconnect();
      import('./journeys').then(({ gather }) => gather()).catch(() => {}); // near asks again, and lies flat if they do not come
    }, { rootMargin: '1200% 0px' });
    page.addEventListener('still', lie, { once: true });
    if (prefersReducedMotion() || page.classList.contains('is-still')) lie();
    else {
      mm.add('all', () => {
        tl = gsap.timeline({ paused: true, defaults: { ease: 'none' }, onUpdate: paint });
        tl.add(speak('.v5-trips-intro', 30), 10).to('.v5-trips-intro', { opacity: 0, y: 34, duration: 10, ease: 'power2.in' }, AHEAD + 40);
        TRIPS.forEach(({ id }, i) => {
          const at = AHEAD + FIRST + i * EACH, fly = i === 2 ? FLY : 0, both = `.v5-${id}, .v5-${id}-white`;
          gsap.set(`${both}, .v5-trip-${id} .v5-cta`, { opacity: 0 });
          tl!.set(now, { city: i, rise: 0, sun: 0, cam: 1, bloom: 0, near: 0, words: 0 }, at)
            .to(now, { rise: 1, duration: 50 }, at)
            .to(now, { cam: 0, duration: fly ? 44 : 88, ease: 'sine.inOut' }, at + (fly ? 72 : 0)) // Dubai stands still first, seen from high up, then we fly down into it
            .to(now, { sun: 1, duration: 56, ease: 'sine.inOut' }, at + 4)
            .to(now, { words: 1, duration: 22 }, at + 20)
            .to(now, { bloom: 1, duration: 38, ease: 'sine.in' }, at + 76 + fly)
            .to(now, { near: 1, duration: EACH - 100, ease: 'sine.out' }, at + 100 + fly)
            .set(both, { opacity: 1 }, at + 28).add(speak(`.v5-${id}`, 24), at + 28).add(speak(`.v5-${id}-white`, 24), at + 28)
            .fromTo(`.v5-trip-${id} .v5-cta`, { opacity: 0, y: 26, pointerEvents: 'none' }, { opacity: 1, y: 0, pointerEvents: 'auto', duration: 12, ease: 'power2.out' }, at + 104 + fly);
          if (i < TRIPS.length - 1) { // a clean page slides over it, and the next place rises from that
            tl!.fromTo('.v5-sheet', { y: 0, yPercent: 112 }, { yPercent: 0, duration: 25, immediateRender: !i }, at + EACH - 25).to(canvas, { yPercent: -14, duration: 25 }, at + EACH - 25)
              .set(`${both}, .v5-trip-${id} .v5-cta`, { opacity: 0, pointerEvents: 'none' }, at + EACH).set(canvas, { yPercent: 0 }, at + EACH).set('.v5-sheet', { yPercent: 112 }, at + EACH);
          }
        });
        follow();
      });
      ro.observe(stage);
      near.observe(el); early.observe(el);
    }
    return () => { left = true; quiet(); ro.disconnect(); near.disconnect(); early.disconnect(); page.removeEventListener('still', lie); show?.stop(); };
  }, true);

  const words = ({ id, hand, caps, text }: (typeof TRIPS)[number], white = '') => (
    <div key={id} className={`v5-beat v5-${id}${white}`}>
      <h3 className="v5-big" aria-label={`${hand} ${caps}`}><Hand>{hand}</Hand> <b>{caps}</b></h3>
      <p className="v5-text">{text}</p>
    </div>
  );

  return (
    <section ref={root} className="v5-trips" aria-labelledby="v5-journeys">
      <div className="v5-trips-stage">
        <canvas aria-hidden="true" />
        <div className="v5-beat v5-trips-intro">
          <h2 id="v5-journeys" className="v5-big" aria-label="Featured journeys"><Hand>Featured</Hand> <b>journeys</b></h2>
          <p className="v5-text">Three good places to start. Each one can be changed to suit you.</p>
        </div>
        {TRIPS.map((trip, i) => <div key={trip.id} className={`v5-trip v5-trip-${trip.id}`}>{words(trip)}<Btn className="v5-cta" at={TRIP_RESTS[2 + 2 * i][0] + 8}>View Journey</Btn></div>)}
        <div className="v5-over" aria-hidden="true">{TRIPS.map((trip) => words(trip, '-white'))}</div>
        <i className="v5-sheet" aria-hidden="true" />
      </div>
    </section>
  );
}
