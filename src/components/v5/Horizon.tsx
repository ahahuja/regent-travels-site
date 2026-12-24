'use client';
// The opening of /v5 and its eight experiences. The horizon stays still while the sun carries the visitor from the
// sea to a valley at sunrise, then to a lagoon at noon, and sets there to bring on the northern night. It comes
// back up in the far south, over ice, climbs to a mountain lake, and sinks low over
// the grassland behind a walking herd. Cloud covers
// them all, and first light finds Machu Picchu above it. Then we climb until the line itself bends, a whole day passes under us,
// and the sun comes up at the minute it did on the first screen. Scroll sets the scene, and the sun can be dragged at any time.
import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { frag } from './horizon.glsl';

gsap.registerPlugin(ScrollTrigger);

const HORIZON = 0.61; // share of the screen height above the line; the same number places the words in v5.css
const vert = '#version 300 es\nin vec2 a; void main() { gl_Position = vec4(a, 0, 1); }';
const names = ['uRes', 'uTime', 'uHorizon', 'uDay', 'uHeat', 'uSky', 'uLand', 'uZoom', 'uSun', 'uNoon', 'uAir', 'uTide', 'uGlide', 'uNorth', 'uGlow', 'uStir', 'uPolar', 'uDrift', 'uDeep', 'uAlps', 'uTrain', 'uWild', 'uHerd', 'uCalf', 'uFog', 'uInca', 'uSpace', 'uValley', 'uBalloon', 'uIsland', 'uMountains', 'uIce', 'uPeaks', 'uTree', 'uWalk', 'uInti', 'uEarth'] as const;

function paint(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(prog, n)])) as Record<(typeof names)[number], WebGLUniformLocation | null>;
  gl.uniform1f(u.uHorizon, HORIZON);
  ([['uValley', '/v5/valley.webp'], ['uBalloon', '/v5/balloon.webp'], ['uIsland', '/v5/island.webp'], ['uMountains', '/v5/mountains.webp'], ['uIce', '/v5/iceberg.webp'], ['uPeaks', '/v5/alps.webp'], ['uTree', '/v5/acacia.webp'], ['uWalk', '/v5/elephant.webp'], ['uInti', '/v5/inca.webp'], ['uEarth', '/v5/earth.webp']] as const).forEach(([name, src], unit) => {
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
    }).catch(() => {});
    gl.uniform1i(u[name], unit);
  });
  return { gl, u };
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
    const { gl, u } = art;
    const stage = $('.v5-stage'), grip = $('.v5-sun'), clock = $('.v5-clock');

    // x is a share of the screen width; everything else is in screen heights.
    const scene = { x: 0.2, y: -0.008, r: 0.072, day: 0.12, heat: 1, sky: 0, land: 0, zoom: 0, noon: 0, air: 0, tide: 0, glide: 0, hour: 0, north: 0, glow: 0, late: 0, polar: 0, drift: 0, deep: 0, next: 0, alps: 0, train: -1.3, wild: 0, herd: 1.7, fog: 0, inca: 0, dawn: 0, space: 0, round: 0 };
    const rise = { y: -0.1, day: -0.12 };
    const pull = { x: 0, y: 0 };
    const stir = { x: 0, y: 0.3, s: 0, toX: 0, toY: 0.3, toS: 0 }; // the lights follow the pointer, slowly
    const rail = { x: -1.3, led: false, to: 0 }; // the train: scroll brings it in, then the pointer leads it
    const calf = { roam: 0, x: 0, walked: 0, near: false, to: 0 }; // the herd walks on by itself; the calf keeps up with it, or with the pointer
    let W = 1, H = 1, scale = Math.min(devicePixelRatio, 1.5), dragging = false, seen = true;

    const size = () => {
      W = stage.clientWidth; H = stage.clientHeight;
      canvas.width = Math.round(W * scale); canvas.height = Math.round(H * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.uRes, canvas.width, canvas.height);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(stage);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    io.observe(stage);

    let slow = 0, frames = 0, label = '';
    const draw = (time: number, delta: number) => {
      if (!seen) return;
      // Slower graphics cards get a softer picture before they get a slower one.
      if (time > 3) {
        slow += Math.min(delta, 100); frames++;
        if (frames === 40) { if (slow / 40 > 22 && scale > 0.55) { scale *= 0.8; size(); } slow = frames = 0; }
      }
      const bob = 1 - scene.heat;
      const x = scene.x * W / H + pull.x + Math.sin(time * 0.31) * 0.006 * bob;
      const bend = scene.round * 0.504 * (Math.hypot(1.4, x) - 1.4); // in orbit the line falls away to the sides, and the sun with it
      const y = scene.y - bend + rise.y + pull.y + Math.sin(time * 0.47) * 0.007 * bob;
      const day = gsap.utils.clamp(0, 1, scene.day + rise.day + pull.y * (1.7 - scene.polar * (1 - scene.alps) * 1.3));
      const ease = 1 - Math.exp(-Math.min(delta, 100) / 450);
      stir.x += (stir.toX - stir.x) * ease; stir.y += (stir.toY - stir.y) * ease; stir.s += (stir.toS - stir.s) * ease;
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
      if (scene.train < 0.3 || scene.train > 0.6) rail.led = false;
      const step = ((rail.led ? rail.to : scene.train) - rail.x) * (1 - Math.exp(-Math.min(delta, 100) / 900));
      const most = Math.min(delta, 100) * (scene.train > 0.6 ? 0.002 : 0.00024); // a train does not dart after a cursor
      rail.x += rail.led ? gsap.utils.clamp(-most, most, step) : step;
      gl.uniform1f(u.uAlps, scene.alps);
      gl.uniform1f(u.uTrain, rail.x);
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
      gl.uniform3f(u.uSun, x, y, scene.r);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      const d = (scene.r * 2 + 0.03) * H;
      grip.style.width = grip.style.height = `${d}px`;
      grip.style.transform = `translate(${W / 2 + x * H - d / 2}px, ${HORIZON * H - y * H - d / 2}px)`;
      grip.inert = scene.y < -0.12; // while the sun is down there is nothing to hold
      page.classList.toggle('is-day', (scene.fog > 0.5 && scene.space < 0.4 && (scene.inca < 0.6 || day > 0.45)) || (day > 0.5 && scene.fog < 0.5 && (scene.polar < 0.5 || scene.alps > 0.5)));
      page.classList.toggle('is-lake', (scene.alps > 0.5 && scene.wild < 0.45) || scene.inca > 0.7);
      // At dawn a lower sun means earlier; from noon on it means later.
      const today = gsap.utils.interpolate(343 + day * 78, 730 + (1 - (scene.next ? 0 : day)) * 530, scene.hour) + scene.late * 165;
      const south = gsap.utils.interpolate(1630 + (scene.alps ? 0 : day - 0.34) * 700, gsap.utils.interpolate(1960 - (0.85 - day) * 240, gsap.utils.interpolate(2492 + (0.6 - day) * 160, 3266 - (0.72 - day) * (scene.space ? -130 : 130), scene.dawn), scene.wild), scene.alps);
      const orbit = 4672 + pull.y * 90; // once more round, to the minute the page began
      const m = Math.round(gsap.utils.interpolate(gsap.utils.interpolate(today, south, scene.next), orbit, scene.round)) % 1440; // past midnight, into a polar dawn
      const now = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
      if (now !== label) { label = now; clock.textContent = now; grip.setAttribute('aria-valuenow', String(m)); grip.setAttribute('aria-valuetext', now); }
    };
    gsap.ticker.add(draw);

    // First light. The page loads in the dark and the sun finds the headline.
    gsap.timeline({ delay: 0.15 })
      .to('.v5-veil', { autoAlpha: 0, duration: 1.4, ease: 'power2.inOut' }, 0)
      .fromTo('.v5-line', { scaleX: 0 }, { scaleX: 1, duration: 1.5, ease: 'expo.inOut' }, 0)
      .to('.v5-line', { opacity: 0, duration: 1.2 }, 1.5)
      .to(rise, { y: 0, day: 0, duration: 3.4, ease: 'power2.out' }, 0.5)
      .from('.v5-hero__up > span', { yPercent: 105, duration: 1.7, ease: 'expo.out' }, 0.9)
      .from('.v5-hero__down > span', { yPercent: -105, duration: 1.7, ease: 'expo.out' }, 1.05)
      .from('.v5-top, .v5-foot, .v5-hint', { opacity: 0, duration: 1.2 }, 1.7);

    // The journey. Words above the line rise with the sky, words below it sink with the sea.
    const beat = (sel: string, from: number, to?: number) => {
      tl.fromTo(`${sel} > *`, { autoAlpha: 0, y: 46 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.12, ease: 'power2.out', immediateRender: true }, from);
      if (to) tl.to(`${sel} > *`, { autoAlpha: 0, y: 34, duration: 0.5, ease: 'power2.in' }, to);
    };
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: true } });
    tl.to('.v5-hero__up', { yPercent: -90, opacity: 0, duration: 0.9, ease: 'power1.in' }, 0)
      .to('.v5-hero__down', { yPercent: 160, opacity: 0, duration: 0.8, ease: 'power1.in' }, 0)
      .to('.v5-foot, .v5-hint', { autoAlpha: 0, duration: 0.35 }, 0)
      .to(scene, { y: 0.21, day: 0.62, duration: 2.2, ease: 'sine.inOut' }, 0)
      .to(scene, { x: 0, r: 0.1, duration: 2.2, ease: 'sine.inOut' }, 0.4)
      .to(scene, { r: 0.205, y: 0.27, day: 0.85, duration: 1.7, ease: 'power1.inOut' }, 2.7)
      .to(scene, { heat: 0, duration: 1.9 }, 3.0)
      .to(scene, { sky: 1.35, day: 1, duration: 1.8, ease: 'power1.in' }, 3.6)
      .to(scene, { land: 1.25, duration: 2, ease: 'sine.inOut' }, 6.1)
      .to(scene, { x: 0.23, y: 0.285, duration: 2.6, ease: 'sine.inOut' }, 5.7)
      .to(scene, { zoom: 1, duration: 3.6, ease: 'sine.out' }, 6.4)
      .fromTo('.v5-shade', { opacity: 0 }, { opacity: 1, duration: 1.2 }, 7);
    tl.to('.v5-clock', { autoAlpha: 0, duration: 0.4 }, 6.2); // before the ground under it turns dark
    beat('.v5-hour', 1.15, 2.6);
    beat('.v5-first', 4.9, 5.8);
    beat('.v5-valley', 7.5, 9.9);

    // From sunrise to noon, by the way we came: the water runs back in, a new sky opens, and the balloon becomes the sun.
    tl.set(scene, { noon: 1 }, 9)
      .to('.v5-shade', { opacity: 0, duration: 0.7 }, 9.9)
      .to(scene, { tide: 1.25, duration: 2, ease: 'sine.inOut' }, 10.2)
      .to(scene, { air: 1.35, duration: 2, ease: 'sine.inOut' }, 12.9)
      .to(scene, { heat: 1, duration: 1.6 }, 13)
      .to(scene, { x: 0.24, y: 0.36, r: 0.055, duration: 2.4, ease: 'sine.inOut' }, 12.9)
      .to(scene, { hour: 1, duration: 2 }, 12.9)
      .to(scene, { glide: 1, duration: 5.1, ease: 'sine.out' }, 12.9)
      .to('.v5-clock', { autoAlpha: 1, duration: 0.3 }, 12.7)
      .to('.v5-later', { autoAlpha: 1, duration: 0.4 }, 16.2);
    beat('.v5-tide', 11.6, 12.8);
    beat('.v5-heaven', 15.2, 18);

    // The sun goes down over the lagoon, and the same sea carries on into the northern night.
    tl.set(scene, { sky: 0 }, 17)
      .to('.v5-later', { autoAlpha: 0, duration: 0.3 }, 17.9)
      .to(scene, { y: -0.1, day: 0, duration: 2.6, ease: 'sine.inOut' }, 18)
      .to(scene, { y: -0.45, duration: 1 }, 20.6)
      .to(scene, { north: 1, duration: 3, ease: 'sine.inOut' }, 20)
      .to(scene, { late: 1, duration: 2.6 }, 20.6)
      .to(scene, { glide: 2.6, duration: 5, ease: 'sine.inOut' }, 19)
      .to(scene, { glow: 1, duration: 2.6, ease: 'sine.in' }, 22)
      .to('.v5-stir', { autoAlpha: 1, duration: 0.4 }, 24.6);
    beat('.v5-late', 19.9, 21.3);
    beat('.v5-north', 23.3, 26);

    // The lights go out, the sun rolls up low along the line, an iceberg drifts in, and the water clears to show the rest of it.
    tl.set(scene, { noon: 0, air: 0, x: -0.42 }, 26)
      .to('.v5-stir', { autoAlpha: 0, duration: 0.3 }, 25.9)
      .to(scene, { glow: 0, duration: 2 }, 26.1)
      .to(scene, { next: 1, duration: 4 }, 26.4)
      .to(scene, { polar: 1, day: 0.34, duration: 3.6, ease: 'sine.inOut' }, 26.6)
      .to(scene, { x: -0.135, y: 0.055, r: 0.05, duration: 4, ease: 'sine.out' }, 27)
      .to(scene, { drift: 1, duration: 3.6, ease: 'sine.out' }, 28.8)
      .to(scene, { deep: 1, duration: 2.4, ease: 'sine.inOut' }, 31.8)
      .to('.v5-lamp', { autoAlpha: 1, duration: 0.4 }, 34.8);
    beat('.v5-slow', 27.3, 29.1);
    beat('.v5-south', 33.4, 36.4);

    // The water closes, mist takes the ice, and what lifts out of it is a mountain lake with a train along the shore.
    tl.to('.v5-lamp', { autoAlpha: 0, duration: 0.3 }, 36.3)
      .to(scene, { deep: 0, duration: 2, ease: 'sine.inOut' }, 37)
      .to(scene, { alps: 1, duration: 4.2, ease: 'sine.inOut' }, 38.6)
      .to(scene, { day: 0.85, duration: 3.6, ease: 'sine.inOut' }, 38.8)
      .to(scene, { x: 0.25, y: 0.44, r: 0.045, duration: 4, ease: 'sine.inOut' }, 38.6)
      .to(scene, { train: 0.46, duration: 3.4, ease: 'sine.out' }, 41)
      .to('.v5-lead', { autoAlpha: 1, duration: 0.4 }, 44.8);
    beat('.v5-snow', 36.9, 38.5);
    beat('.v5-alps', 43.2, 46.4);

    // The train pulls out, the peaks go into the dust, and grass runs over the lake. A family of elephants walks in before the sun.
    tl.to('.v5-lead', { autoAlpha: 0, duration: 0.3 }, 46.3)
      .to(scene, { train: 2.2, duration: 2.4, ease: 'sine.in' }, 46.4)
      .to(scene, { wild: 1, duration: 4.4, ease: 'sine.inOut' }, 48.4)
      .to(scene, { x: -0.13, y: 0.125, r: 0.085, day: 0.6, duration: 4.4, ease: 'sine.inOut' }, 48.6)
      .to(scene, { herd: 0, duration: 4.6, ease: 'sine.out' }, 51.4)
      .to('.v5-call', { autoAlpha: 1, duration: 0.4 }, 55.8);
    beat('.v5-dry', 47.1, 48.9);
    beat('.v5-wild', 54.2, 57.4);

    // The sun drops behind the herd and cloud climbs over the grass. When it sinks again it is morning, and high in the Andes.
    tl.to('.v5-call', { autoAlpha: 0, duration: 0.3 }, 57.3)
      .to(scene, { y: -0.25, day: 0.42, duration: 2.8, ease: 'sine.in' }, 57.7)
      .to(scene, { fog: 1, duration: 3.6, ease: 'sine.inOut' }, 58)
      .to(scene, { dawn: 1, duration: 7 }, 59)
      .set(scene, { x: -0.19, r: 0.05 }, 61.6)
      .to(scene, { inca: 1, duration: 5.4, ease: 'sine.inOut' }, 61.8)
      .to(scene, { y: 0.345, day: 0.72, duration: 4.6, ease: 'sine.out' }, 62.6)
      .to('.v5-part', { autoAlpha: 1, duration: 0.4 }, 68);
    beat('.v5-walk', 60.6, 62.6);
    beat('.v5-inca', 66.4, 70);

    // Straight up. The peaks fall away, the line bends, night crosses the Earth, and the sun breaks over the edge of it.
    tl.to('.v5-part', { autoAlpha: 0, duration: 0.3 }, 69.9)
      .to(scene, { space: 1, duration: 9.4, ease: 'sine.inOut' }, 70.4)
      .to(scene, { x: 0.1, y: -0.2, day: 0.12, r: 0.04, duration: 5.4, ease: 'sine.inOut' }, 70.8)
      .set(scene, { r: 0.024 }, 76.4)
      .to(scene, { x: 0.3, duration: 4, ease: 'sine.inOut' }, 76.2)
      .to(scene, { round: 1, duration: 8, ease: 'sine.inOut' }, 72.2)
      .to(scene, { y: 0.02, duration: 3, ease: 'sine.out' }, 78.4)
      .to('.v5-again', { autoAlpha: 1, duration: 0.4 }, 82.6);
    beat('.v5-high', 75, 76.8);
    beat('.v5-space', 80.4);
    tl.set({}, {}, 84);

    // Taking hold of the sun.
    let sx = 0, sy = 0;
    const back = () => gsap.to(pull, { x: 0, y: 0, duration: 2.2, ease: 'power3.out', overwrite: true });
    const down = (e: PointerEvent) => {
      dragging = true; grip.setPointerCapture(e.pointerId); gsap.killTweensOf(pull);
      sx = e.clientX - pull.x * H; sy = e.clientY + pull.y * H;
      page.classList.add('is-held', 'has-dragged');
    };
    const move = (e: PointerEvent) => {
      const px = (e.clientX - W / 2) / H, py = HORIZON - e.clientY / H;
      const below = scene.deep > 0.5, cloud = scene.inca > 0.9 && scene.space < 0.01;
      stir.toX = px; stir.toY = below || cloud ? py : Math.max(py, 0.16); stir.toS = cloud || below === py < 0 ? 1 : 0;
      if (scene.herd < 0.02) { calf.near = !dragging && px < calf.x; calf.to = px; }
      if (scene.train > 0.45 && scene.train < 0.6 && !dragging) { rail.led = true; rail.to = px + 0.3; }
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
        <div className="v5-shade" aria-hidden="true" />
        <div className="v5-line" aria-hidden="true" />

        <div className="v5-hero">
          <h1>
            <span className="v5-hero__up"><span>Extraordinary journeys,</span></span>{' '}
            <span className="v5-hero__down"><span>thoughtfully curated around you.</span></span>
          </h1>
          <div className="v5-foot">
            <p>Scroll to let the day begin</p>
            <a className="v5-btn" href="#plan">Plan Your Journey</a>
          </div>
        </div>

        <div className="v5-beat v5-hour">
          <p className="v5-big">Every place has an hour when it is most itself.</p>
          <p className="v5-text">Tell us how you like to travel. We plan your days around those hours.</p>
        </div>

        <div className="v5-beat v5-first">
          <p className="v5-big">The sky gets there first.</p>
        </div>

        <div className="v5-beat v5-place v5-valley">
          <h2 className="v5-big">Among stories and traditions</h2>
          <p className="v5-text">Drift over the stone valleys of Cappadocia while the villages below are still waking up.</p>
          <a className="v5-btn" href="#plan">Plan This Experience</a>
        </div>

        <div className="v5-beat v5-tide">
          <p className="v5-big">This time, the sea does.</p>
        </div>

        <div className="v5-beat v5-place v5-heaven">
          <h2 className="v5-big">A slice of heaven</h2>
          <p className="v5-text">A quiet island in the Maldives, with nowhere to be until lunch.</p>
          <a className="v5-btn" href="#plan">Plan This Experience</a>
        </div>

        <div className="v5-beat v5-late">
          <p className="v5-big">Some places wait for dark.</p>
        </div>

        <div className="v5-beat v5-place v5-north">
          <h2 className="v5-big">Chasing the Northern Lights</h2>
          <p className="v5-text">A quiet Arctic shore, a warm coat, and a sky that never moves the same way twice.</p>
          <a className="v5-btn" href="#plan">Plan This Experience</a>
        </div>
        <p className="v5-stir" aria-hidden="true">Move through the lights</p>

        <div className="v5-beat v5-slow">
          <p className="v5-big">Further south, morning takes its time.</p>
        </div>

        <div className="v5-beat v5-place v5-south">
          <h2 className="v5-big">Ice, vast and untouched</h2>
          <p className="v5-text">Antarctica at first light. Blue ice, still water, and no sound but your own breath.</p>
          <a className="v5-btn" href="#plan">Plan This Experience</a>
        </div>
        <p className="v5-lamp" aria-hidden="true">Shine a light below</p>

        <div className="v5-beat v5-snow">
          <p className="v5-big">All ice begins as snow.</p>
        </div>

        <div className="v5-beat v5-place v5-alps">
          <h2 className="v5-big">Journey through Swiss Alps</h2>
          <p className="v5-text">A window seat on the slow red train, with a lake on one side and the peaks on the other.</p>
          <a className="v5-btn" href="#plan">Plan This Experience</a>
        </div>
        <p className="v5-lead" aria-hidden="true">Lead the train along the shore</p>

        <div className="v5-beat v5-dry">
          <p className="v5-big">Then the land lies down flat.</p>
        </div>

        <div className="v5-beat v5-place v5-wild">
          <h2 className="v5-big">Roam in the wilderness</h2>
          <p className="v5-text">Late afternoon on the African plains, when the heat lets go and the herds start to move.</p>
          <a className="v5-btn" href="#plan">Plan This Experience</a>
        </div>
        <p className="v5-call" aria-hidden="true">Point ahead, and the little one hurries</p>

        <div className="v5-beat v5-walk">
          <p className="v5-big">Walk far enough and the clouds are below you.</p>
        </div>

        <div className="v5-beat v5-place v5-inca">
          <h2 className="v5-big">The Inca Trail, reimagined</h2>
          <p className="v5-text">Reach Machu Picchu as the sun does, while cloud still clings to the stones.</p>
          <a className="v5-btn" href="#plan">Plan This Experience</a>
        </div>
        <p className="v5-part" aria-hidden="true">Part the cloud</p>

        <div className="v5-beat v5-high">
          <p className="v5-big">Go higher still, and even the horizon bends.</p>
        </div>

        <div className="v5-beat v5-place v5-space">
          <h2 className="v5-big">At the edge of space</h2>
          <p className="v5-text">A black sky, the curve of the Earth, and a sunrise seen from above.</p>
          <a className="v5-btn" href="#plan">Plan This Experience</a>
        </div>

        <div className="v5-sun" role="slider" tabIndex={0} aria-label="Time of day" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={1439} aria-valuenow={352} data-lenis-prevent-touch>
          <span className="v5-hint" aria-hidden="true">Drag the sun</span>
          <span className="v5-later" aria-hidden="true">Pull it down for sunset</span>
          <span className="v5-again" aria-hidden="true">Pull the day up</span>
        </div>
        <div className="v5-clock" aria-hidden="true">05:52</div>
        <div className="v5-veil" aria-hidden="true" />
      </div>
    </section>
  );
}
