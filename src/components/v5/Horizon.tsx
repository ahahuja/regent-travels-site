'use client';
// The opening of /v5 and its six experiences. The horizon stays still while the sun carries the visitor from the
// sea to a valley at sunrise, and sets there to bring on the northern night. Morning finds a mountain lake, then the
// sun sinks low over the grassland behind a walking herd. Cloud covers them all, and first light finds Machu Picchu
// above it. Then we climb until the line itself bends and the sun comes up over the edge of the Earth.
// Scroll sets the scene and painter.ts draws it. Nothing here can be dragged (Arun, 25 Dec).
// The Maldives and Antarctica were taken out on 24 Dec 2026. Their paint is still in horizon.glsl.ts and their pictures
// in public/v5; commit 8179779 has the words and the timeline that played them.
import { useRef, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { onScroll, prefersReducedMotion, scrollToTarget } from '@/engine';
import { usePage } from '@/engine/next';
import { setGlide } from '@/engine/scroll';
import { Btn } from './Btn';
import type { Look, Said, Scene } from './painter';
import { NIB, PEN } from './pen';

gsap.registerPlugin(ScrollTrigger, SplitText);

// One text to a place, always the same three: a handwritten line, a headline and a sentence. The passages between places stay silent.
// The PRD names the experiences; the rest is draft copy.
const BEATS = [
  { id: 'valley', hand: 'Among stories', caps: 'and traditions', text: 'Drift over the stone valleys of Cappadocia while the villages below are still waking up.' },
  { id: 'north', hand: 'Chasing the', caps: 'Northern Lights', text: 'A quiet Arctic shore, a warm coat, and a sky that never moves the same way twice.' },
  { id: 'alps', hand: 'Journey through', caps: 'Swiss Alps', text: 'A window seat on the slow red train, with a lake on one side and the peaks on the other.' },
  { id: 'wild', hand: 'Roam in the', caps: 'wilderness', text: 'Late afternoon on the African plains, when the heat lets go and the herds start to move.' },
  { id: 'inca', caps: 'The Inca Trail', hand: 'reimagined', handLast: true, text: 'Reach Machu Picchu as the sun does, while cloud still clings to the stones.' },
  { id: 'space', hand: 'At the', caps: 'edge of space', text: 'A black sky, the curve of the Earth, and a sunrise seen from above.' },
];

// Where the page comes to rest, in steps of the timeline: each scene from the moment it is whole until it starts to change.
const RESTS = [[0, 0.9], [5.3, 6.1], [8.6, 10], [15.6, 18], [23.6, 28.6], [34.6, 37.9], [47, 50.6], [61.6, 64.2]];
const STEP = 0.34; // of a screen, as in v5.css

/** The handwritten line, written along the path of the pen. Without motion the plain text inside it shows. */
function Hand({ children }: { children: string }) {
  return (
    <i className="v5-hand">
      <svg viewBox="0 -100 100 100" aria-hidden="true">
        <mask id={`pen-${children.replace(' ', '-')}`} maskUnits="userSpaceOnUse" x="-400" y="-1400" width="9000" height="2400">
          {PEN[children].map(([d, s, l]) => <path key={s} d={d} pathLength={1} strokeWidth={NIB} style={{ '--s': s, '--l': l } as CSSProperties} />)}
        </mask>
        <text mask={`url(#pen-${children.replace(' ', '-')})`}>{children}</text>
      </svg>
      <span>{children}</span>
    </i>
  );
}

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
    };
    const here = async (canvas: HTMLCanvasElement) => {
      const { painter } = await import('./painter');
      if (left) return;
      const paint = painter(canvas, '', (word) => (word === 'first' ? shown() : still()));
      if (paint) { see = paint.see; stop = paint.stop; }
    };
    const canvas = $('canvas') as HTMLCanvasElement;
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
      worker.postMessage({ canvas: off, base: location.origin }, [off]);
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
    const io = new IntersectionObserver(([e]) => { look.seen = e.isIntersecting; });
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
      if (finger || t > 64.2 || RESTS.some(([a, b]) => t >= a - 0.05 && t <= b + 0.05)) return;
      const i = RESTS.findIndex(([a]) => a > t), back = RESTS[i - 1][1], on = RESTS[i][0];
      const share = (t - back) / (on - back), to = share > (way > 0 ? 0.35 : 0.65) ? on : back;
      scrollToTarget(to * step, gsap.utils.clamp(1.2, 3.2, 0.9 + Math.abs(to - t) * 0.45), gsap.parseEase('sine.inOut'));
    };
    const wait = () => { clearTimeout(rest); rest = setTimeout(settle, 650); };
    const offScroll = onScroll(() => { if (scrollY !== before) way = Math.sign(scrollY - before); before = scrollY; wait(); });
    const touch = (e: TouchEvent) => { finger = e.touches.length > 0; wait(); };
    for (const type of ['touchstart', 'touchend', 'touchcancel'] as const) addEventListener(type, touch, { passive: true });

    // Every scene speaks the same way: the pen writes, the capitals come up letter by letter from behind their own line, the sentence follows.
    const speak = (sel: string, duration: number) => {
      const words = SplitText.create(`${sel} b`, { type: 'words,chars' });
      return gsap.timeline({ defaults: { immediateRender: true } })
        .fromTo(`${sel} .v5-hand`, { '--w': 0 }, { '--w': 1, duration: duration * 0.7, ease: 'sine.inOut' }, 0)
        .fromTo(words.words, { clipPath: 'inset(-20% -20% 0% -20%)' }, { clipPath: 'inset(-20% -20% 0% -20%)', duration: duration * 0.9 }, 0)
        .set(words.words, { clipPath: 'none' }, duration * 0.9)
        .fromTo(words.chars, { yPercent: 115, rotate: 5 }, { yPercent: 0, rotate: 0, duration: duration * 0.5, stagger: { amount: duration * 0.35 }, ease: 'power3.out' }, 0)
        .fromTo(`${sel} .v5-text`, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: duration * 0.45, ease: 'power2.out' }, duration * 0.55);
    };

    // The loader's sun keeps rising and dipping until the fonts are in and the first frame is really on the screen.
    // Then it hands over to the real one, which comes up in the same spot.
    const intro = gsap.timeline({ paused: true })
      .to('.v5-veil', { autoAlpha: 0, duration: 1.2, ease: 'power2.inOut' }, 0)
      .to(rise, { y: 0, day: 0, duration: 2.8, ease: 'power2.out' }, 0.2)
      .add(speak('.v5-hero', 2.2), 0.5)
      .from('.v5-top, .v5-cta, .v5-arc', { opacity: 0, duration: 1.2 }, 1.1);
    const least = new Promise((done) => setTimeout(done, Math.max(0, 1600 - performance.now()))); // one full rise, so it never just flashes
    Promise.all([first, document.fonts.ready, least]).then(() => { if (!left) intro.play(); });

    // The journey.
    const beat = (sel: string, from: number, to?: number) => {
      gsap.set(sel, { autoAlpha: 0 });
      tl.set(sel, { autoAlpha: 1 }, from).add(speak(sel, 1.4), from);
      if (to) tl.to(sel, { autoAlpha: 0, y: 34, duration: 0.6, ease: 'power2.in' }, to);
    };
    setGlide(0.065); // a longer, softer glide than the other pages
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: true } });
    tl.to('.v5-hero', { autoAlpha: 0, y: 34, duration: 0.8, ease: 'power1.in' }, 0.9)
      .to(scene, { y: 0.21, day: 0.62, duration: 2.2, ease: 'sine.inOut' }, 0)
      .to(scene, { x: 0, r: 0.1, duration: 2.2, ease: 'sine.inOut' }, 0.4)
      .to(scene, { r: 0.205, y: 0.27, day: 0.85, duration: 1.7, ease: 'power1.inOut' }, 2.7)
      .to(scene, { heat: 0, duration: 1.9 }, 3.0)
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
      .to(scene, { day: 0.85, duration: 2.8, ease: 'sine.inOut' }, 21.3);
    beat('.v5-alps', 22, 28.6);

    // The peaks go into the dust, and grass runs over the lake. A family of elephants walks in before the sun.
    tl.to(scene, { wild: 1, duration: 4.4, ease: 'sine.inOut' }, 28.6)
      .to(scene, { x: -0.13, y: 0.125, r: 0.085, day: 0.6, duration: 4.4, ease: 'sine.inOut' }, 28.8)
      .to(scene, { herd: 0, duration: 4.6, ease: 'sine.out' }, 31.6);
    beat('.v5-wild', 32.6, 38);

    // The sun drops behind the herd and cloud climbs over the grass. When it sinks again it is morning, and high in the Andes.
    tl.to(scene, { y: -0.25, day: 0.42, duration: 2.8, ease: 'sine.in' }, 37.9)
      .to(scene, { fog: 1, duration: 3.6, ease: 'sine.inOut' }, 38.2)
      .set(scene, { x: -0.19, r: 0.05 }, 41.8)
      .to(scene, { inca: 1, duration: 5.4, ease: 'sine.inOut' }, 42)
      .to(scene, { y: 0.345, day: 0.72, duration: 4.6, ease: 'sine.out' }, 42.8);
    beat('.v5-inca', 45, 51);

    // Straight up. The peaks fall away, the line bends, night crosses the Earth, and the sun breaks over the edge of it.
    tl.to(scene, { space: 1, duration: 9.4, ease: 'sine.inOut' }, 50.6)
      .to(scene, { x: 0.1, y: -0.2, day: 0.12, r: 0.04, duration: 5.4, ease: 'sine.inOut' }, 51)
      .set(scene, { r: 0.024 }, 56.6)
      .to(scene, { x: 0.3, duration: 4, ease: 'sine.inOut' }, 56.4)
      .to(scene, { round: 1, duration: 8, ease: 'sine.inOut' }, 52.4)
      .to(scene, { y: 0.045, duration: 3, ease: 'sine.out' }, 58.6);
    beat('.v5-space', 58);
    tl.fromTo('.v5-arc', { '--p': 0 }, { '--p': 1, duration: 64.2 }, 0);

    // The lights, the clouds and the calf notice the pointer.
    const move = (e: PointerEvent) => { look.at = { x: (e.clientX - look.W / 2) / look.H, y: look.horizon - e.clientY / look.H }; };
    stage.addEventListener('pointermove', move);

    return () => {
      left = true;
      setGlide();
      clearTimeout(rest); offScroll(); stop();
      gsap.ticker.remove(tick); ro.disconnect(); io.disconnect();
      stage.removeEventListener('pointermove', move);
      for (const type of ['touchstart', 'touchend', 'touchcancel'] as const) removeEventListener(type, touch);
    };
  });

  return (
    <section ref={root} className="v5-day" aria-label="First light">
      <div className="v5-stage">
        <canvas aria-hidden="true" />

        <div className="v5-beat v5-hero">
          <h1 className="v5-big" aria-label="Extraordinary journeys"><Hand>Extraordinary</Hand> <b>journeys</b></h1>
          <p className="v5-text">Thoughtfully curated around you.</p>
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
        {/* How far the journey has come: a small sun climbing its arc. */}
        <svg className="v5-arc" viewBox="0 0 30 200" aria-hidden="true">
          {['way', 'gone', 'dot'].map((c) => <path key={c} className={c} d="M5 196Q45 100 5 4" pathLength={1} />)}
        </svg>
      </div>
    </section>
  );
}
