'use client';
// The opening of /v5 and its six experiences. The horizon stays still while the sun carries the visitor from the
// sea to a valley at sunrise, and sets there to bring on the northern night. Morning finds a mountain lake, then the
// sun sinks low over the grassland behind a walking herd. Cloud covers them all, and first light finds Machu Picchu
// above it. Then we climb until the line itself bends and the sun comes up over the edge of the Earth.
// Scroll sets the scene, and the sun can be dragged at any time.
// The Maldives and Antarctica were taken out on 24 Dec 2026. Their paint is still in horizon.glsl.ts and their pictures
// in public/v5; commit 8179779 has the words and the timeline that played them.
import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { setGlide } from '@/engine/scroll';
import { Btn } from './Btn';
import { frag } from './horizon.glsl';

gsap.registerPlugin(ScrollTrigger);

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

const vert = '#version 300 es\nin vec2 a; void main() { gl_Position = vec4(a, 0, 1); }';
const names = ['uRes', 'uTime', 'uHorizon', 'uDay', 'uHeat', 'uSky', 'uLand', 'uZoom', 'uSun', 'uNoon', 'uAir', 'uTide', 'uGlide', 'uNorth', 'uGlow', 'uStir', 'uPolar', 'uDrift', 'uDeep', 'uAlps', 'uTrain', 'uWild', 'uHerd', 'uCalf', 'uFog', 'uInca', 'uSpace', 'uValley', 'uBalloon', 'uIsland', 'uMountains', 'uIce', 'uPeaks', 'uTree', 'uWalk', 'uInti', 'uEarth', 'uClouds'] as const;

// The journey in parts. Each fixes what stands still while it plays, which leaves a small, quick shader.
// The first one that fits the scene is drawn; the values must be exactly those the timeline rests on.
const LATER = { sky: 0, land: 0, air: 0, tide: 0, zoom: 1, glide: 1.6, north: 1, heat: 1 };
const PARTS: Record<string, number>[] = [
  { sky: 0, land: 0, zoom: 0, air: 0, tide: 0, glide: 0, north: 0, glow: 0, polar: 0, alps: 0, wild: 0, fog: 0, inca: 0, space: 0 }, // the sea
  { air: 0, tide: 0, glide: 0, north: 0, glow: 0, polar: 0, alps: 0, wild: 0, fog: 0, inca: 0, space: 0 }, // the valley
  { polar: 0, alps: 0, wild: 0, fog: 0, inca: 0, space: 0 }, // nightfall and the lights
  { ...LATER, wild: 0, fog: 0, inca: 0, space: 0 }, // the Alps
  { ...LATER, glow: 0, polar: 1, alps: 1, inca: 0, space: 0 }, // the grassland
  { ...LATER, glow: 0, polar: 1, alps: 1, wild: 1, fog: 1, space: 0 }, // the citadel
  { ...LATER, glow: 0, polar: 1, alps: 1, wild: 1, fog: 1, inca: 1 }, // the climb
];
const NEVER = { noon: 0, drift: 0, deep: 0 };

function paint(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  // Lets us ask whether a shader is ready. Asking for anything else about it would freeze the page until it is.
  const later = gl.getExtension('KHR_parallel_shader_compile');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const parts = PARTS.map((fixed) => ({ fixed: Object.entries(fixed), prog: null as WebGLProgram | null, u: null as Record<(typeof names)[number], WebGLUniformLocation | null> | null }));
  type Part = (typeof parts)[number];
  const start = (part: Part) => {
    const defines = [...part.fixed, ...Object.entries(NEVER)].map(([k, v]) => `#define u${k[0].toUpperCase()}${k.slice(1)} ${v.toFixed(3)}`).join('\n');
    const prog = part.prog = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag.replace('//PART', defines)]] as const) {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
    }
    gl.bindAttribLocation(prog, 0, 'a');
    gl.linkProgram(prog);
  };
  // Takes the next step of preparing the shaders, the wanted part first. Never waits.
  const prepare = (want: Part) => {
    if (!want.prog) start(want);
    for (const part of parts) {
      if (part.u || !part.prog || (later && !gl.getProgramParameter(part.prog, later.COMPLETION_STATUS_KHR))) continue;
      if (!gl.getProgramParameter(part.prog, gl.LINK_STATUS)) { document.querySelector('.v5-page')!.classList.add('is-still'); return; }
      gl.useProgram(part.prog);
      part.u = Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(part.prog!, n)])) as Part['u'];
      maps.forEach(([name], unit) => gl.uniform1i(part.u![name], unit));
      if (!later) return; // here each one costs a short wait, so one at a time
    }
    if (want.u) { const rest = parts.filter((part) => !part.prog); (later ? rest : rest.slice(0, 1)).forEach(start); } // the others side by side, once the page is up
  };
  const maps = [['uValley', '/v5/valley.webp'], ['uBalloon', '/v5/balloon.webp'], ['uMountains', '/v5/mountains.webp'], ['uPeaks', '/v5/alps.webp'], ['uTree', '/v5/acacia.webp'], ['uWalk', '/v5/elephant.webp'], ['uInti', '/v5/inca.webp'], ['uEarth', '/v5/earth.webp'], ['uClouds', '/v5/clouds.webp']] as const;
  const loaded = new Set<string>();
  maps.forEach(([name, src], unit) => {
    const img = new Image();
    img.src = src;
    img.decode().then(() => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      loaded.add(name);
    }).catch(() => {});
  });
  return { gl, parts, prepare, loaded };
}

export function Horizon() {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current!;
    const $ = (s: string) => el.querySelector<HTMLElement>(s)!;
    const page = document.querySelector<HTMLElement>('.v5-page')!;
    const canvas = $('canvas') as HTMLCanvasElement;
    const art = prefersReducedMotion() ? null : paint(canvas);
    if (!art) { page.classList.add('is-still'); return; }
    const { gl, parts, prepare, loaded } = art;
    const stage = $('.v5-stage'), grip = $('.v5-sun');

    // x is a share of the screen width; everything else is in screen heights.
    const scene = { x: 0.3, y: -0.008, r: 0.072, day: 0.12, heat: 1, sky: 0, land: 0, zoom: 0, noon: 0, air: 0, tide: 0, glide: 0, north: 0, glow: 0, polar: 0, drift: 0, deep: 0, alps: 0, wild: 0, herd: 1.7, fog: 0, inca: 0, space: 0, round: 0 };
    const rise = { y: -0.1, day: -0.12 };
    const pull = { x: 0, y: 0 };
    const stir = { x: 0, y: 0.3, s: 0, toX: 0, toY: 0.3, toS: 0 }; // the lights follow the pointer, slowly
    let train = -9; // where its front is
    const calf = { roam: 0, x: 0, walked: 0, near: false, to: 0 }; // the herd walks on by itself; the calf keeps up with it, or with the pointer
    let W = 1, H = 1, horizon = 0.61, scale = Math.min(devicePixelRatio, 1.5), dragging = false, seen = true;

    const size = () => {
      W = stage.clientWidth; H = stage.clientHeight;
      horizon = parseFloat(getComputedStyle(stage).getPropertyValue('--v5-horizon')) / 100; // share of the height above the line, set in v5.css
      canvas.width = Math.round(W * scale); canvas.height = Math.round(H * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(stage);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    io.observe(stage);

    let slow = 0, frames = 0, label = -1, shown = () => {};
    const first = new Promise<void>((done) => { shown = done; });
    const draw = (time: number, delta: number) => {
      const part = parts.find(({ fixed }) => fixed.every(([k, v]) => scene[k as keyof typeof scene] === v))!;
      prepare(part);
      const { prog, u } = part;
      if (!seen || !u) return; // until its shader is ready the last picture stays
      gl.useProgram(prog);
      // Slower graphics cards get a softer picture before they get a slower one.
      if (time > 3) {
        slow += Math.min(delta, 100); frames++;
        if (frames === 40) { if (slow / 40 > 22 && scale > 0.55) { scale *= 0.8; size(); } slow = frames = 0; }
      }
      const bob = 1 - scene.heat;
      const r = scene.r * Math.min(1, 0.35 + W / H * 0.9); // a narrow screen gets a smaller sun and balloon
      const x = scene.x * W / H + pull.x + Math.sin(time * 0.31) * 0.006 * bob;
      const bend = scene.round * 0.504 * (Math.hypot(1.4, x) - 1.4); // in orbit the line falls away to the sides, and the sun with it
      const y = scene.y - bend + rise.y + pull.y + Math.sin(time * 0.47) * 0.007 * bob;
      const day = gsap.utils.clamp(0, 1, scene.day + rise.day + pull.y * (1.7 - scene.polar * (1 - scene.alps) * 1.3));
      const ease = 1 - Math.exp(-Math.min(delta, 100) / 450);
      stir.x += (stir.toX - stir.x) * ease; stir.y += (stir.toY - stir.y) * ease; stir.s += (stir.toS - stir.s) * ease;
      gl.uniform2f(u.uRes, canvas.width, canvas.height);
      gl.uniform1f(u.uHorizon, horizon);
      gl.uniform1f(u.uTime, time % 2000);
      gl.uniform1f(u.uDay, day);
      gl.uniform1f(u.uHeat, scene.heat);
      gl.uniform1f(u.uSky, scene.sky);
      gl.uniform1f(u.uLand, scene.land);
      gl.uniform1f(u.uZoom, scene.zoom);
      gl.uniform1f(u.uNoon, scene.noon);
      gl.uniform1f(u.uAir, scene.air);
      gl.uniform1f(u.uTide, scene.tide);
      gl.uniform1f(u.uGlide, scene.glide);
      gl.uniform1f(u.uNorth, scene.north);
      gl.uniform1f(u.uGlow, scene.glow);
      gl.uniform1f(u.uPolar, scene.polar);
      gl.uniform1f(u.uDrift, scene.drift);
      gl.uniform1f(u.uDeep, scene.deep);
      // The train keeps its own steady speed, whatever the scroll does. When it has left, the next one is a moment behind.
      const side = W / H / 2;
      if (scene.alps < 0.7 || scene.wild > 0.9 || train > side + 1.1) train = -side;
      train += Math.min(delta, 100) * 0.00026;
      gl.uniform1f(u.uAlps, scene.alps);
      gl.uniform1f(u.uTrain, train);
      // The herd: scrolling walks it in from the right, then it carries on alone.
      if (scene.herd > 1.6) { calf.roam = 0; calf.near = false; }
      const pace = Math.min(delta, 100) * 0.000042;
      calf.roam += pace * (1.7 - scene.herd) / 1.7;
      const at = scene.herd - calf.roam;
      let home = 0.17 + at; // a step behind the second elephant
      home += 2.9 * Math.max(0, Math.ceil((-1.3 - home) / 2.9));
      if (scene.herd > 0.02 || calf.x - home > 0.5 || home - calf.x > 2) { calf.walked += Math.max(0, calf.x - home); calf.x = home; }
      else {
        if (calf.x - home > 0.3) calf.near = false; // never left behind
        // it can hurry or wait, but it never walks backwards
        const go = gsap.utils.clamp(0, pace * 2.4, calf.x - (calf.near ? calf.to : home));
        calf.x -= go; calf.walked += go;
      }
      gl.uniform1f(u.uWild, scene.wild);
      gl.uniform1f(u.uHerd, at);
      gl.uniform1f(u.uFog, scene.fog);
      gl.uniform1f(u.uInca, scene.inca);
      gl.uniform1f(u.uSpace, scene.space);
      gl.uniform2f(u.uCalf, calf.x, calf.walked);
      gl.uniform3f(u.uStir, stir.x, stir.y, stir.s);
      gl.uniform3f(u.uSun, x, y, r);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (loaded.has('uClouds')) shown(); // the opening sky is a photograph, so the loader waits for it too

      const d = (r * 2 + 0.03) * H;
      grip.style.width = grip.style.height = `${d}px`;
      grip.style.transform = `translate(${W / 2 + x * H - d / 2}px, ${horizon * H - y * H - d / 2}px)`;
      grip.inert = scene.y < -0.12; // while the sun is down there is nothing to hold
      const light = Math.round(day * 100);
      if (light !== label) { label = light; grip.setAttribute('aria-valuenow', String(light)); }
    };
    gsap.ticker.add(draw);

    // The loader's sun keeps rising and dipping until the fonts are in and the first frame is really on the screen.
    // Then it hands over to the real one, which comes up in the same spot.
    const intro = gsap.timeline({ paused: true })
      .to('.v5-veil', { autoAlpha: 0, duration: 1.2, ease: 'power2.inOut' }, 0)
      .to(rise, { y: 0, day: 0, duration: 2.8, ease: 'power2.out' }, 0.2)
      .from('.v5-hero > *', { opacity: 0, y: 46, duration: 1.2, stagger: 0.12, ease: 'power3.out' }, 0.5)
      .from('.v5-hero .v5-hand', { clipPath: 'inset(-50% 105% -50% -10%)', duration: 1, ease: 'power1.inOut' }, 0.7)
      .from('.v5-top, .v5-cta', { opacity: 0, duration: 1.2 }, 1.1);
    let left = false;
    const least = new Promise((done) => setTimeout(done, Math.max(0, 1600 - performance.now()))); // one full rise, so it never just flashes
    Promise.all([first, document.fonts.ready, least]).then(() => { if (!left) intro.play(); });

    // The journey.
    const beat = (sel: string, from: number, to?: number) => {
      tl.fromTo(`${sel} > *`, { autoAlpha: 0, y: 46 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.12, ease: 'power2.out', immediateRender: true }, from);
      // the handwriting is written, left to right
      tl.fromTo(`${sel} .v5-hand`, { clipPath: 'inset(-50% 105% -50% -10%)' }, { clipPath: 'inset(-50% -10% -50% -10%)', duration: 0.6, ease: 'power1.inOut', immediateRender: true }, from + 0.1);
      if (to) tl.to(`${sel} > *`, { autoAlpha: 0, y: 34, duration: 0.5, ease: 'power2.in' }, to);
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
    tl.set({}, {}, 64.2);

    // Taking hold of the sun.
    let sx = 0, sy = 0;
    const back = () => gsap.to(pull, { x: 0, y: 0, duration: 2.2, ease: 'power3.out', overwrite: true });
    const down = (e: PointerEvent) => {
      dragging = true; grip.setPointerCapture(e.pointerId); gsap.killTweensOf(pull);
      sx = e.clientX - pull.x * H; sy = e.clientY + pull.y * H;
      page.classList.add('is-held');
    };
    const move = (e: PointerEvent) => {
      const px = (e.clientX - W / 2) / H, py = horizon - e.clientY / H;
      const below = scene.deep > 0.5, cloud = scene.inca > 0.9 && scene.space < 0.01;
      stir.toX = px; stir.toY = below || cloud ? py : Math.max(py, 0.16); stir.toS = cloud || below === py < 0 ? 1 : 0;
      if (scene.herd < 0.02) { calf.near = !dragging && px < calf.x; calf.to = px; }
      if (!dragging) return;
      const reach = W / H / 2 - scene.r;
      pull.x = gsap.utils.clamp(-reach, reach, scene.x * W / H + (e.clientX - sx) / H) - scene.x * W / H;
      pull.y = gsap.utils.clamp(-0.09, 0.5, scene.y + (sy - e.clientY) / H) - scene.y;
    };
    const up = () => { if (dragging) { dragging = false; page.classList.remove('is-held'); back(); } };
    const key = (e: KeyboardEvent) => {
      const dy = { ArrowUp: 0.04, ArrowRight: 0.04, ArrowDown: -0.04, ArrowLeft: -0.04 }[e.key];
      if (!dy) return;
      e.preventDefault();
      gsap.to(pull, { y: gsap.utils.clamp(-0.09, 0.5, scene.y + pull.y + dy) - scene.y, duration: 0.4, overwrite: true });
    };
    grip.addEventListener('pointerdown', down);
    grip.addEventListener('pointerup', up);
    grip.addEventListener('pointercancel', up);
    grip.addEventListener('keydown', key);
    grip.addEventListener('blur', back);
    stage.addEventListener('pointermove', move);

    return () => {
      left = true;
      setGlide();
      gsap.ticker.remove(draw); ro.disconnect(); io.disconnect();
      grip.removeEventListener('pointerdown', down); grip.removeEventListener('pointerup', up); grip.removeEventListener('pointercancel', up);
      grip.removeEventListener('keydown', key); grip.removeEventListener('blur', back); stage.removeEventListener('pointermove', move);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  });

  return (
    <section ref={root} className="v5-day" aria-label="First light">
      <div className="v5-stage">
        <canvas aria-hidden="true" />

        <div className="v5-beat v5-hero">
          <h1 className="v5-big"><i className="v5-hand">Extraordinary</i> <b>journeys</b></h1>
          <p className="v5-text">Thoughtfully curated around you.</p>
        </div>
        {BEATS.map(({ id, hand, caps, text, handLast }) => (
          <div key={id} className={`v5-beat v5-${id}`}>
            <h2 className="v5-big">
              {!handLast && <i className="v5-hand">{hand}</i>} <b>{caps}</b> {handLast && <i className="v5-hand">{hand}</i>}
            </h2>
            <p className="v5-text">{text}</p>
          </div>
        ))}
        <Btn className="v5-cta">Plan Your Journey</Btn>

        <div className="v5-sun" role="slider" tabIndex={0} aria-label="Daylight" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={12} data-lenis-prevent-touch />
      </div>
    </section>
  );
}
