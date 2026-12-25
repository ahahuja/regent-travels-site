'use client';
// PRD section 11, the final call to action (Arun approved the mockups, 25 Dec). A wave slides over the last postcard and leaves a beach, where
// the places of the page are written in the sand. The next wave washes them out, and "Where to next" is pressed into the clean sand.
// The third brings the evening of the footer (Dusk.tsx). The PRD asks for "a concise prompt to discuss a future journey"; the copy is a draft. The button is a placeholder like every other.
import { useRef } from 'react';
import { gsap } from 'gsap';
import { onScroll, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { Btn } from './Btn';
import { shore, type Shore } from './sea';
import { SEA_END, SEA_PACE } from './steps';
import { Hand } from './Words';

export function Sea() {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current!, page = el.closest<HTMLElement>('.v5-page')!, stage = el.querySelector<HTMLElement>('.v5-sea-stage')!, ask = el.querySelector<HTMLElement>('.v5-ask')!;
    const now: Shore = { tide: -0.3, slide: -0.06, names: 0, head: 0, wet: 1, sand: 0, late: 0 };
    let show: Awaited<ReturnType<typeof shore>> | undefined, tl: gsap.core.Timeline | undefined, left = false, here = false, W = 1, H = 1;

    const follow = () => {
      if (!tl) { // lying flat, it only turns the bar white again over the water
        if (el.classList.contains('is-flat') && el.getBoundingClientRect().top < 46) page.classList.remove('is-light');
        return;
      }
      const t = -el.getBoundingClientRect().top / stage.clientHeight * 100 / SEA_PACE;
      tl.time(gsap.utils.clamp(0, SEA_END, t));
      stage.style.visibility = t > 0 ? 'visible' : 'hidden';
    };
    const quiet = onScroll(follow);
    const tick = (time: number) => { if (show && here && stage.style.visibility === 'visible') show.draw({ ...now, tide: now.tide + 0.013 * Math.sin(time * 0.8) }, time); }; // the water is never quite still
    const size = () => {
      const w = stage.clientWidth, h = stage.clientHeight;
      if (show && (w !== W || h !== H)) {
        W = w; H = h;
        const big = 0.9 * Math.min(w / h > 0.8 ? w * 0.206 : (w - 2 * parseFloat(getComputedStyle(ask).left)) / 3.25, (ask.offsetTop - Math.min(138, h * 0.24)) / 1.5);
        show.size(w, h, { foot: (ask.offsetTop + h * 0.17) / 2 + big * 0.6, big }); // in the middle between the water and the button
      }
      follow();
    };
    const ro = new ResizeObserver(size), seen = new IntersectionObserver((all) => { here = all.at(-1)!.isIntersecting; });
    const lie = () => { // no motion, or no graphics card: a picture of the beach with the words on it
      if (left || el.classList.contains('is-flat')) return;
      tl?.revert(); tl = undefined; show?.stop(); show = undefined; near.disconnect(); seen.disconnect(); ro.disconnect();
      stage.removeAttribute('style'); el.classList.add('is-flat'); follow();
    };
    const near = new IntersectionObserver(async ([e]) => { // fetched while the postcards are on the screen
      if (!e.isIntersecting) return;
      near.disconnect();
      try {
        await document.fonts.ready;
        const font = (sel: string) => getComputedStyle(el.querySelector(sel)!).fontFamily;
        const made = await shore(el.querySelector('canvas')!, { hand: font('.v5-hand'), caps: font('.v5-big b') }, lie);
        if (left || el.classList.contains('is-flat')) { made.stop(); return; }
        show = made; size(); el.classList.add('is-ready');
      } catch { lie(); }
    }, { rootMargin: '250% 0px' });
    page.addEventListener('still', lie, { once: true });
    if (prefersReducedMotion() || page.classList.contains('is-still')) lie();
    else {
      tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
        // the first wave runs up over the photo, slows, and slips back off the beach
        .to(now, { tide: 1.36, duration: 74, ease: 'sine.inOut' }, 0.01).set(now, { sand: 1 }, 74)
        .to(now, { tide: 0.25, duration: 62, ease: 'sine.inOut' }, 76).to(now, { slide: 0, duration: 136 }, 0)
        .to(now, { wet: 0, duration: 60, ease: 'sine.in' }, 112).to(now, { names: 1, duration: 54 }, 112)
        // the second takes the names with it
        .to(now, { tide: 1.36, duration: 60, ease: 'sine.inOut' }, 186).to(now, { slide: 0.06, duration: 120 }, 186)
        .set(now, { names: 0, wet: 1 }, 247).to(now, { tide: 0.15, duration: 62, ease: 'sine.inOut' }, 248)
        .to(now, { head: 1, duration: 50 }, 286).to(now, { wet: 0.8, duration: 40 }, 300)
        .fromTo('.v5-ask > *', { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 14, stagger: 5, ease: 'power2.out', immediateRender: true }, 322)
        // the third takes the words too, and stays; the light turns to evening
        .to('.v5-ask', { autoAlpha: 0, y: 26, duration: 12, ease: 'power2.in' }, 376).to(now, { tide: 1.36, duration: 62, ease: 'sine.inOut' }, 360).to(now, { tide: 1.8, duration: 70, ease: 'sine.inOut' }, 420)
        .to(now, { late: 1, duration: 74, ease: 'sine.inOut' }, 372)
        .set({}, {}, SEA_END);
      ro.observe(stage); seen.observe(stage); near.observe(el);
      gsap.ticker.add(tick);
    }
    return () => { left = true; quiet(); gsap.ticker.remove(tick); ro.disconnect(); near.disconnect(); seen.disconnect(); page.removeEventListener('still', lie); tl?.revert(); show?.stop(); };
  });

  return (
    <section ref={root} className="v5-sea" aria-labelledby="v5-sea">
      <div className="v5-sea-stage">
        <canvas aria-hidden="true" />
        <h2 id="v5-sea" className="v5-big" aria-label="Where to next"><Hand>Where to</Hand> <b>next</b></h2>
        <div className="v5-ask">
          <p className="v5-text">Tell us the place, or just the feeling.<br />We will plan the rest with you.</p>
          <Btn className="is-sun">Plan Your Journey</Btn>
        </div>
      </div>
    </section>
  );
}
