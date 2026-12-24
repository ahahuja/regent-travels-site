'use client';
// The opening of /v5 and its first two experiences. The horizon stays still while the sun carries the visitor from the
// sea to a valley at sunrise, then to a lagoon at noon. Scroll sets the scene, and the sun can be dragged at any time.
import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { frag } from './horizon.glsl';

gsap.registerPlugin(ScrollTrigger);

const HORIZON = 0.61; // share of the screen height above the line; the same number places the words in v5.css
const vert = '#version 300 es\nin vec2 a; void main() { gl_Position = vec4(a, 0, 1); }';
const names = ['uRes', 'uTime', 'uHorizon', 'uDay', 'uHeat', 'uSky', 'uLand', 'uZoom', 'uSun', 'uTouch', 'uNoon', 'uFlood', 'uCoral', 'uTurtle', 'uValley', 'uBalloon', 'uLagoon', 'uReef', 'uTurtleTex'] as const;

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
  ([['uValley', '/v5/valley.webp'], ['uBalloon', '/v5/balloon.webp'], ['uLagoon', '/v5/lagoon.webp'], ['uReef', '/v5/reef.webp'], ['uTurtleTex', '/v5/turtle.webp']] as const).forEach(([name, src], unit) => {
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
    const scene = { x: 0.2, y: -0.008, r: 0.072, day: 0.12, heat: 1, sky: 0, land: 0, zoom: 0, noon: 0, flood: 0, coral: 0, tx: 0.75, ty: -0.2, ts: 0.36 };
    const rise = { y: -0.1, day: -0.12 };
    const pull = { x: 0, y: 0 };
    const touch = { x: 0, y: -1, s: 0 };
    const swim = { x: 0, y: 0, face: 1 }; // how far the turtle has strayed towards the pointer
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
      const give = gsap.utils.clamp(0, 1, 3 - scene.r * 6); // up close the balloon can no longer be moved
      const x = scene.x * W / H + pull.x * give + Math.sin(time * 0.31) * 0.006 * bob;
      const y = scene.y + rise.y + pull.y * give + Math.sin(time * 0.47) * 0.007 * bob;
      const day = gsap.utils.clamp(0, 1, scene.day + rise.day + pull.y * 1.7);
      touch.s *= 0.965;
      const tx = scene.tx * W / H;
      const near = scene.flood > 0.9 && touch.y > -1;
      const goX = near ? gsap.utils.clamp(-0.3, 0.3, (touch.x - tx) * 0.5) : 0;
      const goY = near ? gsap.utils.clamp(-0.06, 0.1, (touch.y - scene.ty) * 0.35) : 0;
      const ease = 1 - Math.exp(-delta / 1400);
      if (Math.abs(goX - swim.x) > 0.1) swim.face += ((goX > swim.x ? -1 : 1) - swim.face) * ease * 2.2;
      swim.x += (goX - swim.x) * ease; swim.y += (goY - swim.y) * ease;
      gl.uniform1f(u.uNoon, scene.noon);
      gl.uniform1f(u.uFlood, scene.flood);
      gl.uniform1f(u.uCoral, scene.coral);
      gl.uniform4f(u.uTurtle, tx + swim.x, scene.ty + swim.y + Math.sin(time * 0.8) * 0.012, scene.ts, Math.abs(swim.face) < 0.12 ? 0.12 : swim.face);
      gl.uniform1f(u.uTime, time % 2000);
      gl.uniform1f(u.uDay, day);
      gl.uniform1f(u.uHeat, scene.heat);
      gl.uniform1f(u.uSky, scene.sky);
      gl.uniform1f(u.uLand, scene.land);
      gl.uniform1f(u.uZoom, scene.zoom);
      gl.uniform3f(u.uSun, x, y, scene.r);
      gl.uniform3f(u.uTouch, touch.x, touch.y, touch.s);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      const d = (scene.r * 2 + 0.03) * H;
      grip.style.width = grip.style.height = `${d}px`;
      grip.style.transform = `translate(${W / 2 + x * H - d / 2}px, ${HORIZON * H - y * H - d / 2}px)`;
      grip.style.pointerEvents = give < 1 || scene.flood > 1.3 ? 'none' : '';
      page.classList.toggle('is-day', day > 0.5 && (scene.noon < 0.5 || scene.r > 0.62));
      const m = Math.round(343 + day * 78 + scene.noon * 309);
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

    // From sunrise to noon. The balloon drifts over us, burns back into the sun, and leaves us under another sky.
    tl.to('.v5-shade', { opacity: 0, duration: 0.7 }, 9.9)
      .to(scene, { x: 0, y: 0.02, r: 1.5, duration: 1.9, ease: 'power2.in' }, 10.2)
      .to(scene, { heat: 1, duration: 0.9 }, 11.85)
      .to(scene, { noon: 1, duration: 1 }, 12.1)
      .to('.v5-clock', { autoAlpha: 1, duration: 0.2 }, 11.9)
      .to(scene, { r: 0.04, duration: 1.5, ease: 'power2.out' }, 13.35)
      .to(scene, { x: 0.25, y: 0.4, duration: 1.5, ease: 'power2.out' }, 13.35)
      // The sky got there first. Now the sea follows, and the rocks turn into coral.
      .to(scene, { flood: 1, duration: 2, ease: 'sine.inOut' }, 14.9)
      .to(scene, { coral: 1, duration: 1.4 }, 15.9)
      .to(scene, { tx: 0.2, duration: 2.6, ease: 'sine.out' }, 15.7)
      .to('.v5-clock', { autoAlpha: 0, duration: 0.3 }, 14.9)
      // Under.
      .to(scene, { flood: 2, duration: 1.9, ease: 'sine.inOut' }, 19.1)
      .to(scene, { tx: 0.17, ty: 0.06, ts: 0.78, duration: 2.6, ease: 'sine.inOut' }, 19.3);
    beat('.v5-later', 12.2, 12.9);
    beat('.v5-tide', 14.1, 15.3);
    beat('.v5-heaven', 17, 18.9);
    beat('.v5-under', 20.9);
    tl.set({}, {}, 22.4);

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
      if (py < 0 || scene.flood > 1) { touch.x = px; touch.y = py; touch.s = Math.min(1, touch.s + 0.09); }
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

        <div className="v5-beat v5-later">
          <p className="v5-big">Five hours and one ocean later.</p>
        </div>

        <div className="v5-beat v5-tide">
          <p className="v5-big">Now wait for the tide.</p>
        </div>

        <div className="v5-beat v5-place v5-heaven">
          <h2 className="v5-big">A slice of heaven</h2>
          <p className="v5-text">A quiet island in the Maldives, with nowhere to be until lunch.</p>
          <a className="v5-btn" href="#plan">Plan This Experience</a>
        </div>

        <div className="v5-beat v5-under">
          <p className="v5-big">The other slice is down here.</p>
        </div>

        <div className="v5-sun" role="slider" tabIndex={0} aria-label="Time of day" aria-orientation="vertical" aria-valuemin={343} aria-valuemax={730} aria-valuenow={352} data-lenis-prevent-touch>
          <span className="v5-hint" aria-hidden="true">Drag the sun</span>
        </div>
        <div className="v5-clock" aria-hidden="true">05:52</div>
        <div className="v5-veil" aria-hidden="true" />
      </div>
    </section>
  );
}
