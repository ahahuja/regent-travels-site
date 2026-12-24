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
  ([['uValley', '/v5/valley.webp'], ['uBalloon', '/v5/balloon.webp'], ['uMountains', '/v5/mountains.webp'], ['uPeaks', '/v5/alps.webp'], ['uTree', '/v5/acacia.webp'], ['uWalk', '/v5/elephant.webp'], ['uInti', '/v5/inca.webp'], ['uEarth', '/v5/earth.webp']] as const).forEach(([name, src], unit) => {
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
    const stage = $('.v5-stage'), grip = $('.v5-sun');

    // x is a share of the screen width; everything else is in screen heights.
    const scene = { x: 0.3, y: -0.008, r: 0.072, day: 0.12, heat: 1, sky: 0, land: 0, zoom: 0, noon: 0, air: 0, tide: 0, glide: 0, north: 0, glow: 0, polar: 0, drift: 0, deep: 0, alps: 0, train: -1.3, wild: 0, herd: 1.7, fog: 0, inca: 0, space: 0, round: 0 };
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

    let slow = 0, frames = 0, label = -1;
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
      const light = Math.round(day * 100);
      if (light !== label) { label = light; grip.setAttribute('aria-valuenow', String(light)); }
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
      .from('.v5-top, .v5-foot', { opacity: 0, duration: 1.2 }, 1.7);

    // The journey. Words above the line rise with the sky, words below it sink with the sea.
    const beat = (sel: string, from: number, to?: number) => {
      tl.fromTo(`${sel} > *`, { autoAlpha: 0, y: 46 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.12, ease: 'power2.out', immediateRender: true }, from);
      // the handwriting is written, left to right
      tl.fromTo(`${sel} .v5-hand`, { clipPath: 'inset(-50% 105% -50% -10%)' }, { clipPath: 'inset(-50% -10% -50% -10%)', duration: 0.6, ease: 'power1.inOut', immediateRender: true }, from + 0.1);
      if (to) tl.to(`${sel} > *`, { autoAlpha: 0, y: 34, duration: 0.5, ease: 'power2.in' }, to);
    };
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: true } });
    tl.to('.v5-hero__up', { yPercent: -90, opacity: 0, duration: 0.9, ease: 'power1.in' }, 0)
      .to('.v5-hero__down', { yPercent: 160, opacity: 0, duration: 0.8, ease: 'power1.in' }, 0)
      .to('.v5-foot', { autoAlpha: 0, duration: 0.35 }, 0)
      .to(scene, { y: 0.21, day: 0.62, duration: 2.2, ease: 'sine.inOut' }, 0)
      .to(scene, { x: 0, r: 0.1, duration: 2.2, ease: 'sine.inOut' }, 0.4)
      .to(scene, { r: 0.205, y: 0.27, day: 0.85, duration: 1.7, ease: 'power1.inOut' }, 2.7)
      .to(scene, { heat: 0, duration: 1.9 }, 3.0)
      .to(scene, { sky: 1.35, day: 1, duration: 1.8, ease: 'power1.in' }, 3.6)
      .to(scene, { land: 1.25, duration: 2, ease: 'sine.inOut' }, 6.1)
      .to(scene, { x: 0.23, y: 0.285, duration: 2.6, ease: 'sine.inOut' }, 5.7)
      .to(scene, { zoom: 1, duration: 3.6, ease: 'sine.out' }, 6.4)
      .fromTo('.v5-shade', { opacity: 0 }, { opacity: 1, duration: 1.2 }, 7);
    beat('.v5-hour', 1.15, 2.6);
    beat('.v5-first', 4.8, 6);
    beat('.v5-valley', 7.5, 9.9);

    // The balloon burns down into the setting sun. The valley dims, water runs over it, and as night opens out from the last
    // light the peaks are already coming up in front of it.
    tl.to('.v5-shade', { opacity: 0, duration: 0.9 }, 10)
      .to(scene, { day: 0.3, duration: 2.6, ease: 'sine.inOut' }, 10)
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
    beat('.v5-north', 15, 18.2);

    // The lights go out and the sky pales. Mist takes these peaks and gives back others, over a lake with a train along the shore.
    tl.set(scene, { air: 0, x: 0.25, r: 0.045 }, 18)
      .to(scene, { glow: 0, duration: 1.6 }, 18.1)
      .to(scene, { polar: 1, day: 0.34, duration: 3, ease: 'sine.inOut' }, 18.3)
      .to(scene, { alps: 1, duration: 4, ease: 'sine.inOut' }, 18.3)
      .to(scene, { y: 0.44, duration: 2.8, ease: 'sine.out' }, 18.6)
      .to(scene, { day: 0.85, duration: 2.8, ease: 'sine.inOut' }, 21.3)
      .to(scene, { train: 0.46, duration: 3.4, ease: 'sine.out' }, 21.2);
    beat('.v5-alps', 23.4, 26.6);

    // The train pulls out, the peaks go into the dust, and grass runs over the lake. A family of elephants walks in before the sun.
    tl.to(scene, { train: 2.2, duration: 2.4, ease: 'sine.in' }, 26.6)
      .to(scene, { wild: 1, duration: 4.4, ease: 'sine.inOut' }, 28.6)
      .to(scene, { x: -0.13, y: 0.125, r: 0.085, day: 0.6, duration: 4.4, ease: 'sine.inOut' }, 28.8)
      .to(scene, { herd: 0, duration: 4.6, ease: 'sine.out' }, 31.6);
    beat('.v5-dry', 27.3, 29.1);
    beat('.v5-wild', 34.4, 37.6);

    // The sun drops behind the herd and cloud climbs over the grass. When it sinks again it is morning, and high in the Andes.
    tl.to(scene, { y: -0.25, day: 0.42, duration: 2.8, ease: 'sine.in' }, 37.9)
      .to(scene, { fog: 1, duration: 3.6, ease: 'sine.inOut' }, 38.2)
      .set(scene, { x: -0.19, r: 0.05 }, 41.8)
      .to(scene, { inca: 1, duration: 5.4, ease: 'sine.inOut' }, 42)
      .to(scene, { y: 0.345, day: 0.72, duration: 4.6, ease: 'sine.out' }, 42.8);
    beat('.v5-walk', 40.8, 42.8);
    beat('.v5-inca', 46.6, 50.2);

    // Straight up. The peaks fall away, the line bends, night crosses the Earth, and the sun breaks over the edge of it.
    tl.to(scene, { space: 1, duration: 9.4, ease: 'sine.inOut' }, 50.6)
      .to(scene, { x: 0.1, y: -0.2, day: 0.12, r: 0.04, duration: 5.4, ease: 'sine.inOut' }, 51)
      .set(scene, { r: 0.024 }, 56.6)
      .to(scene, { x: 0.3, duration: 4, ease: 'sine.inOut' }, 56.4)
      .to(scene, { round: 1, duration: 8, ease: 'sine.inOut' }, 52.4)
      .to(scene, { y: 0.02, duration: 3, ease: 'sine.out' }, 58.6);
    beat('.v5-high', 55.2, 57);
    beat('.v5-space', 60.6);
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
            <span className="v5-hero__up"><span><i className="v5-hand">Extraordinary</i> <b>journeys,</b></span></span>{' '}
            <span className="v5-hero__down"><span>thoughtfully curated around you.</span></span>
          </h1>
          <div className="v5-foot">
            <a className="v5-btn" href="#plan">Plan Your Journey</a>
          </div>
        </div>

        <div className="v5-beat v5-hour">
          <p className="v5-big"><i className="v5-hand">Every place has an hour</i> <b>when it is most itself.</b></p>
          <p className="v5-text">Tell us how you like to travel. We plan your days around those hours.</p>
        </div>

        <div className="v5-beat v5-first">
          <p className="v5-big"><i className="v5-hand">The sky gets</i> <b>there first.</b></p>
        </div>

        <div className="v5-beat v5-place v5-valley">
          <h2 className="v5-big"><i className="v5-hand">Among stories</i> <b>and traditions</b></h2>
          <p className="v5-text">Drift over the stone valleys of Cappadocia while the villages below are still waking up.</p>
          <a className="v5-btn" href="#plan">Plan This Experience</a>
        </div>

        <div className="v5-beat v5-place v5-north">
          <h2 className="v5-big"><i className="v5-hand">Chasing the</i> <b>Northern Lights</b></h2>
          <p className="v5-text">A quiet Arctic shore, a warm coat, and a sky that never moves the same way twice.</p>
          <a className="v5-btn" href="#plan">Plan This Experience</a>
        </div>

        <div className="v5-beat v5-place v5-alps">
          <h2 className="v5-big"><i className="v5-hand">Journey through</i> <b>Swiss Alps</b></h2>
          <p className="v5-text">A window seat on the slow red train, with a lake on one side and the peaks on the other.</p>
          <a className="v5-btn" href="#plan">Plan This Experience</a>
        </div>

        <div className="v5-beat v5-dry">
          <p className="v5-big"><i className="v5-hand">Then the land</i> <b>lies down flat.</b></p>
        </div>

        <div className="v5-beat v5-place v5-wild">
          <h2 className="v5-big"><i className="v5-hand">Roam in the</i> <b>wilderness</b></h2>
          <p className="v5-text">Late afternoon on the African plains, when the heat lets go and the herds start to move.</p>
          <a className="v5-btn" href="#plan">Plan This Experience</a>
        </div>

        <div className="v5-beat v5-walk">
          <p className="v5-big"><i className="v5-hand">Walk far enough and</i> <b>the clouds are below you.</b></p>
        </div>

        <div className="v5-beat v5-place v5-inca">
          <h2 className="v5-big"><b>The Inca Trail,</b> <i className="v5-hand">reimagined</i></h2>
          <p className="v5-text">Reach Machu Picchu as the sun does, while cloud still clings to the stones.</p>
          <a className="v5-btn" href="#plan">Plan This Experience</a>
        </div>

        <div className="v5-beat v5-high">
          <p className="v5-big"><i className="v5-hand">Go higher still, and</i> <b>even the horizon bends.</b></p>
        </div>

        <div className="v5-beat v5-place v5-space">
          <h2 className="v5-big"><i className="v5-hand">At the</i> <b>edge of space</b></h2>
          <p className="v5-text">A black sky, the curve of the Earth, and a sunrise seen from above.</p>
          <a className="v5-btn" href="#plan">Plan This Experience</a>
        </div>

        <div className="v5-sun" role="slider" tabIndex={0} aria-label="Daylight" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={12} data-lenis-prevent-touch />
        <div className="v5-veil" aria-hidden="true" />
      </div>
    </section>
  );
}
