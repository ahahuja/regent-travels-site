'use client';
// The opening of /v5 and its six experiences. The horizon stays still while the sun carries the visitor from the
// sea to a valley at sunrise, and sets there to bring on the northern night. Morning finds a mountain lake, then the
// sun sinks low over the grassland behind a walking herd. Cloud covers them all, and first light finds Machu Picchu
// above it. Then we climb until the line itself bends and the sun comes up over the edge of the Earth.
// Scroll sets the scene and painter.ts draws it. Nothing here can be dragged (Arun, 25 Dec).
// The Maldives and Antarctica were taken out on 24 Dec 2026. Their paint is still in horizon.glsl.ts and their pictures
// in public/v5; commit 8179779 has the words and the timeline that played them.
import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onScroll, prefersReducedMotion, scrollToTarget } from '@/engine';
import { usePage } from '@/engine/next';
import { setWeight } from '@/engine/scroll';
import { Btn } from './Btn';
import { LIST } from './places';
import { HALTS, LEAD, DUSK_RESTS, KEY_RESTS, POST_RESTS, SEA_RESTS, STEP_RESTS } from './steps';
import { TRIP_RESTS } from './trips';
import type { Look, Said, Scene } from './painter';
import { Hand, speak } from './Words';

gsap.registerPlugin(ScrollTrigger);

// One text to a place, always the same three: a handwritten line, a headline and a sentence. The passages between places stay silent.
// The PRD names the experiences; the rest is draft copy.
const BEATS = [
  { id: 'valley', hand: 'Among stories', caps: 'and traditions', text: 'Drift over the stone valleys of Cappadocia, then come down to meet the people who live among them.' },
  { id: 'north', hand: 'Chasing the', caps: 'Northern Lights', text: 'A quiet Arctic shore, a warm coat, and a sky that never moves the same way twice.' },
  { id: 'alps', hand: 'Journey through the', caps: 'Swiss Alps', text: 'A window seat on the slow red train, with a lake on one side and the peaks on the other.' },
  { id: 'wild', hand: 'Roam in the', caps: 'wilderness', text: 'Late afternoon on the African plains, when the heat lets go and the herds start to move.' },
  { id: 'inca', caps: 'The Inca Trail', hand: 'reimagined', handLast: true, text: 'Reach Machu Picchu as the sun does, while cloud still clings to the stones.' },
  { id: 'space', hand: 'At the', caps: 'edge of space', text: 'Watch the sun come up over the curve of the Earth.' },
];

// Where the page comes to rest, in steps of the timeline: each scene from the moment it is whole until it starts to change.
const END = 49.1, STEP = 0.163; // the last step, and how much of a screen each one takes: END * STEP is the length of the hero, as in v5.css
const RESTS = [[0, 0.9], [5.3, 6.1], [8.6, 10], [15.6, 18], [23.6, 26], [31, 34.3], [39.1, 41.1], [46.5, END], [END + 0.88 / STEP, END + 1.15 / STEP], [END + 1.5 / STEP, END + 3.42 / STEP]]; // the last two are the introduction and the six continents (Places.tsx)

export function Horizon() {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current!;
    const $ = (s: string) => el.querySelector<HTMLElement>(s)!;
    const page = document.querySelector<HTMLElement>('.v5-page')!;
    const stage = $('.v5-stage');
    if (prefersReducedMotion()) { page.classList.add('is-still'); return; }

    // x is a share of the screen width; everything else is in screen heights.
    const scene = { x: 0.3, y: -0.008, r: 0.072, day: 0.12, heat: 1, sky: 0, land: 0, zoom: 0, noon: 0, air: 0, tide: 0, glide: 0, north: 0, glow: 0, polar: 0, drift: 0, deep: 0, alps: 0, wild: 0, herd: 1.7, fog: 0, inca: 0, space: 0, round: 0 };
    const rise = { y: -0.1, day: -0.12 };
    const look: Look = { scene, W: 1, H: 1, dpr: 1, horizon: 0.61, seen: true, rush: 0, at: null };

    let left = false, see: (now: Look) => void = () => {}, stop = () => {}, shown = () => {};
    const first = new Promise<void>((done) => { shown = done; });
    const still = () => { // no graphics card to paint with
      if (left) return;
      gsap.ticker.remove(tick); offScroll();
      tl.scrollTrigger?.kill(); tl.revert(); intro.revert(); gsap.set('.v5-beat', { clearProps: 'all' });
      page.classList.add('is-still');
      page.dispatchEvent(new Event('still')); // Places.tsx lies flat too
    };
    const here = async (canvas: HTMLCanvasElement) => {
      const { painter } = await import('./painter');
      if (left) return;
      const paint = painter(canvas, '', (word) => (word === 'first' ? shown() : still()), old);
      if (paint) { see = paint.see; stop = paint.stop; }
    };
    const canvas = $('canvas') as HTMLCanvasElement, old = new URLSearchParams(location.search).get('elephants') === 'old'; // the herd before 26 Dec, kept so Arun can go back
    if ('transferControlToOffscreen' in canvas) {
      const worker = new Worker(new URL('./painter.worker.ts', import.meta.url), { type: 'module' });
      const own = () => { // this browser cannot paint in a worker, and a canvas that was given away does not come back
        worker.terminate(); see = () => {}; stop = () => {};
        if (left) return;
        const again = canvas.cloneNode() as HTMLCanvasElement;
        canvas.style.display = 'none'; canvas.after(again);
        here(again);
      };
      worker.onmessage = ({ data }: MessageEvent<Said>) => (data === 'first' ? shown() : own());
      worker.onerror = own;
      const off = canvas.transferControlToOffscreen();
      worker.postMessage({ canvas: off, base: location.origin, old }, [off]);
      see = (now) => worker.postMessage(now);
      stop = () => worker.terminate();
    } else here(canvas);

    const size = () => {
      look.W = stage.clientWidth; look.H = stage.clientHeight; look.dpr = Math.min(devicePixelRatio, 1.5);
      look.horizon = parseFloat(getComputedStyle(stage).getPropertyValue('--v5-horizon')) / 100; // share of the height above the line, set in v5.css
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(stage);
    const io = new IntersectionObserver((all) => { look.seen = all.at(-1)!.isIntersecting; if (!look.seen) shown(); }); // reloaded further down the page, the loader has no picture to wait for
    io.observe(stage);

    let from = scrollY;
    const tick = (time: number, delta: number) => {
      const pace = Math.abs(scrollY - from) / look.H / Math.max(delta, 8) * 1000; // screens a second
      from = scrollY;
      look.rush = gsap.utils.clamp(0, 1, (pace - 0.9) / 3.5);
      see({ ...look, scene: { ...scene, y: scene.y + rise.y, day: scene.day + rise.day, _gsap: 0 } as Scene }); // GSAP keeps its own notes on what it moves, and they cannot be posted
    };
    gsap.ticker.add(tick);

    // Left between two scenes, the page drifts on to the nearer one, leaning the way it was going. Any touch of the wheel takes over.
    let rest: ReturnType<typeof setTimeout> | undefined, before = scrollY, way = 1, finger = false;
    const settle = () => {
      const step = STEP * look.H, t = scrollY / step;
      const top = (sel: string) => (page.querySelector(sel)!.getBoundingClientRect().top + scrollY) / step, tale = top('.v5-tale'), trips = top('.v5-trips'), how = top('.v5-how'), keys = top('.v5-keys'), post = top('.v5-post'), sea = top('.v5-sea'), dusk = top('.v5-dusk');
      const list = matchMedia(LIST).matches;
      const rests = [...(list ? [...RESTS.slice(0, -2), [END + 0.88 / STEP, tale]] : RESTS), ...HALTS.map((halt) => halt.map((v) => tale + (v - (list ? LEAD : 0)) / 100 / STEP)), ...TRIP_RESTS.map((rest) => rest.map((v) => trips + v / 100 / STEP)), ...STEP_RESTS.map((rest) => rest.map((v) => how + v / 100 / STEP)), ...KEY_RESTS.map((rest) => rest.map((v) => keys + v / 100 / STEP)), ...POST_RESTS.map((rest) => rest.map((v) => post + v / 100 / STEP)), ...SEA_RESTS.map((rest) => rest.map((v) => sea + v / 100 / STEP)), ...DUSK_RESTS.map((rest) => rest.map((v) => dusk + v / 100 / STEP))]; // the list of continents scrolls freely
      if (finger || rests.some(([a, b]) => t >= a - 0.05 && t <= b + 0.05)) return;
      const i = rests.findIndex(([a]) => a > t), back = rests[i - 1][1], on = rests[i][0];
      const share = (t - back) / (on - back), to = share > (way > 0 ? 0.35 : 0.65) ? on : back;
      scrollToTarget(to * step, gsap.utils.clamp(1.2, 3.2, 0.9 + Math.abs(to - t) * 0.45), gsap.parseEase('sine.inOut'));
    };
    const wait = () => { clearTimeout(rest); rest = setTimeout(settle, 650); };
    const offScroll = onScroll(() => { if (scrollY !== before) way = Math.sign(scrollY - before); before = scrollY; wait(); });
    const touch = (e: TouchEvent) => { finger = e.touches.length > 0; wait(); };
    for (const type of ['touchstart', 'touchend', 'touchcancel'] as const) addEventListener(type, touch, { passive: true });

    // The loader's shade stays down, light leaking under it, until the fonts are in and the first frame is really on the screen.
    // Then it goes up, the sun rises in the window, and we go through it. The scene is moved over so that its sun stands in the pane.
    const pane = page.querySelector('.v5-veil .v5-pane')!.getBoundingClientRect(), through = 1.7 * Math.max(look.W / pane.width, look.H / pane.height);
    const intro = gsap.timeline({ paused: true })
      .set('.v5-veil .v5-shade', { animation: 'none', yPercent: -13 }, 0).set('.v5-veil .v5-leak', { animation: 'none' }, 0)
      .set('.v5-hero .v5-big', { opacity: 0 }, 0).set('.v5-hero .v5-big', { opacity: 1 }, 2)
      .to('.v5-veil .v5-pane', { autoAlpha: 0, duration: 0.5 }, 0)
      .to('.v5-veil .v5-shade', { yPercent: -103, duration: 1.1, ease: 'power2.inOut' }, 0.05)
      .to('.v5-veil .v5-dim, .v5-veil .v5-leak', { opacity: 0, duration: 1, ease: 'power1.inOut' }, 0.1)
      .to(rise, { y: 0, day: 0, duration: 2.6, ease: 'power2.out' }, 0.1)
      .to('.v5-veil .v5-cabin', { scale: through, duration: 1.7, ease: 'power3.in' }, 0.75)
      .fromTo('.v5-stage canvas', { xPercent: -27 }, { xPercent: 0, duration: 1.35, ease: 'power2.inOut', clearProps: 'transform' }, 0.95)
      .set('.v5-veil', { autoAlpha: 0 }, 2.45)
      .add(speak('.v5-hero', 2.2), 2)
      .from('.v5-top, .v5-day .v5-cta, .v5-line', { opacity: 0, duration: 1.2 }, 2.2);
    const least = new Promise((done) => setTimeout(done, Math.max(0, 1300 - performance.now()))); // long enough to see where we are
    Promise.all([first, document.fonts.ready, least]).then(() => { if (!left) intro.play(); });

    // The journey.
    const lines: [string, number][] = []; // the words of the later scenes are taken apart one block at a time, so that a phone can answer a tap in between
    const beat = (sel: string, from: number, to?: number) => {
      gsap.set(sel, { opacity: 0 });
      tl.set(sel, { opacity: 1 }, from); lines.push([sel, from]);
      if (to) tl.to(sel, { opacity: 0, y: 34, duration: 0.6, ease: 'power2.in' }, to);
    };
    setWeight(0.045, 0.74, 0.5); // heavier than the other pages (Arun, 29 Dec: "the scrolling is too fast")
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top top', end: () => `+=${END * STEP * stage.clientHeight}`, scrub: true } });
    tl.to('.v5-hero', { opacity: 0, y: 34, duration: 0.8, ease: 'power1.in' }, 0.9)
      .to(scene, { y: 0.21, day: 0.62, duration: 2.2, ease: 'sine.inOut' }, 0)
      .to(scene, { x: 0, r: 0.1, duration: 2.2, ease: 'sine.inOut' }, 0.4)
      .to(scene, { r: 0.205, y: 0.27, day: 0.85, duration: 1.7, ease: 'power1.inOut' }, 2.7)
      .to(scene, { heat: 0, duration: 1.9 }, 3)
      .to(scene, { sky: 1.35, day: 1, duration: 1.8, ease: 'power1.in' }, 3.6)
      .to(scene, { land: 1.25, duration: 2, ease: 'sine.inOut' }, 6.1)
      .to(scene, { x: 0.23, y: 0.285, duration: 2.6, ease: 'sine.inOut' }, 5.7)
      .to(scene, { zoom: 1, duration: 3.6, ease: 'sine.out' }, 6.4);
    beat('.v5-valley', 7, 10.8);

    // The balloon burns down into the setting sun. The valley dims, water runs over it, and as night opens out from the last
    // light the peaks are already coming up in front of it.
    tl.to(scene, { day: 0.3, duration: 2.6, ease: 'sine.inOut' }, 10)
      .to(scene, { tide: 1.25, duration: 2.6, ease: 'sine.inOut' }, 10.2)
      .to(scene, { heat: 1, duration: 2 }, 10.4)
      .to(scene, { x: 0.2, y: 0.09, r: 0.075, duration: 2.8, ease: 'sine.inOut' }, 10.2)
      .to(scene, { air: 1.35, duration: 2.6, ease: 'sine.inOut' }, 11)
      .to(scene, { north: 1, duration: 4, ease: 'sine.inOut' }, 10.4)
      .to(scene, { glide: 1.6, duration: 5, ease: 'sine.inOut' }, 11.4)
      .to(scene, { y: -0.1, day: 0, duration: 1.8, ease: 'sine.inOut' }, 13)
      .set(scene, { sky: 0 }, 13.8)
      .to(scene, { glow: 1, duration: 2.4, ease: 'sine.in' }, 13.6)
      .to(scene, { y: -0.45, duration: 1 }, 14.8);
    beat('.v5-north', 13.8, 18.4);

    // The lights go out and the sky pales. Mist takes these peaks and gives back others, over a lake with a train along the shore.
    tl.set(scene, { air: 0, land: 0, tide: 0, x: 0.25, r: 0.045 }, 18)
      .to(scene, { glow: 0, duration: 1.6 }, 18.1)
      .to(scene, { polar: 1, day: 0.34, duration: 3, ease: 'sine.inOut' }, 18.3)
      .to(scene, { alps: 1, duration: 4, ease: 'sine.inOut' }, 18.3)
      .to(scene, { y: 0.44, duration: 2.8, ease: 'sine.out' }, 18.6)
      .to(scene, { day: 0.85, duration: 2.54, ease: 'sine.inOut' }, 21.3);
    beat('.v5-alps', 22, 26);

    // The peaks go into the dust, and grass runs over the lake. A family of elephants walks in before the sun.
    tl.to(scene, { wild: 1, duration: 3.67, ease: 'sine.inOut' }, 26)
      .to(scene, { x: -0.13, y: 0.125, r: 0.085, day: 0.6, duration: 3.67, ease: 'sine.inOut' }, 26.17)
      .to(scene, { herd: 0, duration: 4.1, ease: 'sine.out' }, 28.5);
    beat('.v5-wild', 29.33, 34.4);

    // The sun drops behind the herd and cloud climbs over the grass. When it sinks again it is morning, and high in the Andes.
    tl.to(scene, { y: -0.25, day: 0.42, duration: 1.4, ease: 'sine.in' }, 34.3)
      .to(scene, { fog: 1, duration: 1.8, ease: 'sine.inOut' }, 34.45)
      .set(scene, { x: -0.19, r: 0.05 }, 36.25)
      .to(scene, { inca: 1, duration: 2.7, ease: 'sine.inOut' }, 36.35)
      .to(scene, { y: 0.345, day: 0.72, duration: 2.3, ease: 'sine.out' }, 36.75);
    beat('.v5-inca', 37.7, 41.3);

    // Straight up. The peaks fall away, the line bends, night crosses the Earth, and the sun breaks over the edge of it.
    tl.to(scene, { space: 1, duration: 4.61, ease: 'sine.inOut' }, 41.1)
      .to(scene, { x: 0.1, y: -0.2, day: 0.12, r: 0.04, duration: 2.65, ease: 'sine.inOut' }, 41.3)
      .set(scene, { r: 0.024 }, 44.05)
      .to(scene, { x: 0.3, duration: 1.96, ease: 'sine.inOut' }, 43.95)
      .to(scene, { round: 1, duration: 3.93, ease: 'sine.inOut' }, 41.98)
      .to(scene, { y: 0.045, duration: 1.47, ease: 'sine.out' }, 45.03);
    beat('.v5-space', 44.73);
    tl.fromTo('.v5-line', { '--p': 0 }, { '--p': 1, duration: END }, 0);
    const prepare = () => {
      if (left || page.classList.contains('is-still')) return;
      const line = lines.shift();
      if (!line) { tl.render(tl.time(), true, true); return; } // opened in the middle of the hero, its words come up now
      tl.add(speak(line[0], 1.4), line[1]);
      setTimeout(prepare);
    };
    setTimeout(prepare);

    // Tabbed to while its picture is not on the screen, a link or button brings the page to it. data-at is its place in hundredths of a screen from the top of its section.
    const reach = ({ target }: FocusEvent) => requestAnimationFrame(() => {
      const it = target as HTMLElement, at = it.closest<HTMLElement>('[data-at]');
      if (left || page.classList.contains('is-still') || !at || !it.matches(':focus-visible') || it.checkVisibility({ opacityProperty: true })) return;
      scrollToTarget(at.closest('section')!.getBoundingClientRect().top + scrollY + Number(at.dataset.at) / 100 * look.H, 0.6);
    });
    page.addEventListener('focusin', reach);

    // The lights and the clouds notice the pointer.
    const move = (e: PointerEvent) => { look.at = { x: (e.clientX - look.W / 2) / look.H, y: look.horizon - e.clientY / look.H }; };
    stage.addEventListener('pointermove', move);

    return () => {
      left = true;
      setWeight();
      clearTimeout(rest); offScroll(); stop();
      gsap.ticker.remove(tick); ro.disconnect(); io.disconnect();
      stage.removeEventListener('pointermove', move); page.removeEventListener('focusin', reach);
      for (const type of ['touchstart', 'touchend', 'touchcancel'] as const) removeEventListener(type, touch);
    };
  });

  return (
    <section ref={root} className="v5-day" aria-label="Experiences">
      <div className="v5-stage">
        <canvas aria-hidden="true" />

        <div className="v5-beat v5-hero">
          <h1 className="v5-big" aria-label="Extraordinary journeys"><Hand>Extraordinary</Hand> <b>journeys</b></h1>
          <p className="v5-text">Bespoke holidays, thoughtfully curated around you.</p>
        </div>
        {BEATS.map(({ id, hand, caps, text, handLast }) => (
          <div key={id} className={`v5-beat v5-${id}`}>
            <h2 className="v5-big" aria-label={handLast ? `${caps} ${hand}` : `${hand} ${caps}`}>
              {!handLast && <Hand>{hand}</Hand>} <b>{caps}</b> {handLast && <Hand>{hand}</Hand>}
            </h2>
            <p className="v5-text">{text}</p>
          </div>
        ))}
        <Btn className="v5-cta">Plan Your Journey</Btn>
        <i className="v5-line" aria-hidden="true" />{/* how far the journey has come */}
      </div>
    </section>
  );
}
