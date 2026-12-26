'use client';
// After the edge of space: the sunrise floods the screen until it is a warm white page with one line across it (Arun, 25 Dec,
// "One line, six horizons"). The introduction stands on that line. Then the photo of a continent comes up out of the line, its
// name behind the land and its countries below. Scrolling goes through the six; pointing or clicking jumps to one.
// On phones the six are a list that opens in place. The words are drafts until Regent approves them.
/* eslint-disable @next/next/no-img-element */
import { useRef, useState, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onScroll, prefersReducedMotion, scrollToTarget } from '@/engine';
import { usePage } from '@/engine/next';
import { RollLabel } from '../RollLabel';
import { Btn } from './Btn';
import { LIST, PLACES } from './places';
import { Hand, speak } from './Words';

gsap.registerPlugin(ScrollTrigger);

// The section in hundredths of a screen, as in v5.css: the glow and the introduction, the photo opening, then the same for each continent.
const FIRST = 115, OPEN = 150, EACH = 32, SHUT = OPEN + EACH * PLACES.length, SHUTS = 30; // the photo sinking back into the line at the end

const pic = (id: string) => ({ src: `/v5/places/${id}-2400.webp`, srcSet: `/v5/places/${id}-1300.webp 1300w, /v5/places/${id}-2400.webp 2400w`, sizes: `${LIST} max(100vw, 640px), 100vw`, decoding: 'async' as const, loading: 'lazy' as const });

export function Places() {
  const root = useRef<HTMLElement>(null);
  const top = useRef(1); // the photo shown last lies on top
  const [on, setOn] = useState(0);

  const show = (i: number) => {
    setOn(i);
    if (matchMedia(LIST).matches || prefersReducedMotion()) return;
    const views = root.current!.querySelectorAll('.v5-view'), view = views[i];
    const z = ++top.current;
    const done = () => { if (z === top.current) views.forEach((v) => { if (v !== view) gsap.set(v, { visibility: 'hidden' }); }); };
    gsap.fromTo(view, { '--m': 0, visibility: 'visible', zIndex: z }, { '--m': 1, duration: 1.1, ease: 'power2.inOut', overwrite: true, onComplete: done });
    gsap.fromTo(view.querySelector('.v5-word'), { yPercent: 70 }, { yPercent: 0, duration: 1.2, ease: 'power3.out', overwrite: true });
  };

  // Scroll and the open continent always agree, so a click also moves the page.
  const go = (i: number) => {
    if (matchMedia(LIST).matches) return show(on === i ? -1 : i);
    if (on !== i) show(i);
    const el = root.current!;
    if (!el.closest('.is-still')) scrollToTarget(el.getBoundingClientRect().top + scrollY + (OPEN + EACH * (i + 0.5)) / 100 * innerHeight, 1.2);
  };

  usePage(() => {
    const el = root.current!, page = el.closest<HTMLElement>('.v5-page')!;
    // Lying flat, the page only has to keep its bar readable.
    const flat = () => {
      const see = () => {
        page.classList.toggle('is-past', el.getBoundingClientRect().top < innerHeight);
        if (el.getBoundingClientRect().bottom < 46) return;
        const y = el.getBoundingClientRect().top, photo = el.querySelector('.v5-places')!.getBoundingClientRect().top;
        page.classList.toggle('is-light', y < 46 && (photo > 46 || matchMedia(LIST).matches));
        page.classList.toggle('is-page', y < 46);
      };
      see();
      return onScroll(see);
    };
    if (prefersReducedMotion() || page.classList.contains('is-still')) return flat();

    const mm = gsap.matchMedia();
    mm.add({ list: LIST, wide: '(min-aspect-ratio: 4001/5000) and (min-height: 560.02px)' }, (ctx) => {
      const list = !!ctx.conditions!.list, last = list ? FIRST : SHUT + SHUTS;
      let at = 0;
      if (!list) show(0);

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: el, start: 'top top', end: () => `+=${last / 100 * el.querySelector('.v5-first')!.clientHeight}`, scrub: true, invalidateOnRefresh: true },
      });
      tl.fromTo(page, { '--gone': 1 }, { '--gone': 0, duration: 16 }, 0) // the words over the Earth
        .fromTo('.v5-glow', { '--g': '0vmax' }, { '--g': '1000vmax', duration: 74, ease: 'expo.in' }, 0)
        .fromTo('.v5-glow', { opacity: 0 }, { opacity: 1, duration: 22 }, 14) // before that it is smaller than the sun it comes out of
        .fromTo('.v5-rule', { scaleX: 0 }, { scaleX: 1, duration: 22, ease: 'power2.inOut' }, 60)
        .fromTo('.v5-disc', { yPercent: 60 }, { yPercent: 0, duration: 30, ease: 'power2.out' }, 62)
        .fromTo('.v5-intro', { opacity: 0 }, { opacity: 1, duration: 0.1 }, 62)
        .add(speak('.v5-intro', 26), 62)
        .fromTo('.v5-first .v5-btn', { opacity: 0, pointerEvents: 'none' }, { opacity: 1, pointerEvents: 'auto', duration: 8 }, 74);
      if (!list) {
        tl.to('.v5-intro, .v5-first .v5-btn', { opacity: 0, duration: 9 }, FIRST).set('.v5-first .v5-btn', { pointerEvents: 'none' }, FIRST)
          .fromTo('.v5-places', { '--o': 0 }, { '--o': 1, duration: OPEN - FIRST - 5, ease: 'sine.inOut' }, FIRST + 3) // the photo
          .fromTo('.v5-places', { '--u': 0 }, { '--u': 1, duration: 16, ease: 'power2.out' }, FIRST + 14) // what stands under the line
          .set('.v5-disc', { autoAlpha: 0 }, OPEN) // behind the photo
          .to('.v5-places', { '--o': 0, duration: SHUTS - 4, ease: 'sine.inOut' }, SHUT + 2)
          .to('.v5-places', { '--u': 0, duration: 16, ease: 'power2.in' }, SHUT);
      }
      tl.set({}, {}, last); // one step of the timeline is always a hundredth of a screen

      const quiet = onScroll(() => {
        if (el.getBoundingClientRect().bottom < 46) return; // Difference.tsx has the bar now
        const g = -el.getBoundingClientRect().top / el.querySelector('.v5-first')!.clientHeight * 100;
        page.classList.toggle('is-light', g > 57 && (list || g < 138 || g > SHUT + 9));
        page.classList.toggle('is-page', g > 76);
        el.classList.toggle('is-open', g > OPEN - 12 && g < SHUT + 8);
        if (list) return;
        const i = gsap.utils.clamp(0, PLACES.length - 1, Math.floor((g - OPEN) / EACH));
        if (i !== at) { at = i; show(i); }
      });
      return () => { quiet(); page.classList.remove('is-light', 'is-page'); };
    });
    // On a phone the heading of the list writes itself as it comes in.
    mm.add(LIST, () => { ScrollTrigger.create({ trigger: '.v5-head', start: 'top 82%', once: true, animation: speak('.v5-head', 1.6) }); });

    let off = () => {};
    const still = () => { mm.revert(); off = flat(); }; // no graphics card: everything simply stands there
    page.addEventListener('still', still, { once: true });
    return () => { off(); page.removeEventListener('still', still); };
  }, true);

  return (
    <section ref={root} className="v5-ground">
      <div className="v5-dawn">
        <div className="v5-first">
          <i className="v5-glow" aria-hidden="true" />
          <i className="v5-sky" aria-hidden="true"><i className="v5-disc" /></i>
          <i className="v5-rule" aria-hidden="true" />
          <div className="v5-intro">
            <h2 className="v5-big" aria-label="Bespoke travel, planned around you"><Hand>Bespoke travel</Hand> <b>Planned around you</b></h2>
            <p className="v5-text">Every journey begins with a conversation. Tell us how you like to travel, and we design the route, the stays and the pace to match.</p>
          </div>
          <Btn className="v5-cta is-dark" at={100}>Plan Your Journey</Btn>
        </div>
      </div>

      <div className="v5-places">
        <h2 className="v5-big v5-head" aria-label="Discover destinations"><Hand>Discover</Hand> <b>destinations</b></h2>
        <ul className="v5-six">
          {PLACES.map(({ id, name, r, b, x, up, countries }, i) => (
            <li key={id} data-at={OPEN + EACH * (i + 0.5)} className={on === i ? 'is-on' : undefined} style={{ '--r': r, '--b': b, '--x': x, '--up': `${up}px` } as CSSProperties}>
              <button className="v5-name" type="button" aria-expanded={on === i} aria-controls={`v5-${id}`} onClick={() => go(i)} onPointerEnter={(e) => { if (e.pointerType === 'mouse' && !matchMedia(LIST).matches && on !== i) show(i); }}><span>{name}</span></button>
              {/* the photo, the name, and the land of the same photo again in front of it */}
              <div className="v5-view" aria-hidden="true">
                <img alt="" {...pic(id)} />
                <b className="v5-word">{name}</b>
                <img alt="" {...pic(`${id}-land`)} />
              </div>
              <div className="v5-lands" id={`v5-${id}`}><ul>{countries.map((c) => <li key={c}><a href="#destinations"><RollLabel text={c} /></a></li>)}</ul></div>
            </li>
          ))}
        </ul>
        <Btn className="v5-all is-dark" at={SHUT - EACH / 2}>View All Destinations</Btn>
      </div>
    </section>
  );
}
