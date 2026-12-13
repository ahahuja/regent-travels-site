'use client';
// One driver: progress through the pinned section → position along the list (0..n-1). The whole part picks the
// active entry; the fraction, eased so each photo holds before it moves, is the mix of a two-texture liquid
// dissolve (fbm noise threshold plus a counter-warp). Renders on scroll; a slow drift keeps the surface alive at
// rest while on screen. No WebGL or reduced motion: the static list stays.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion, scrollToTarget } from '@/engine';
import { usePage } from '@/engine/next';

gsap.registerPlugin(ScrollTrigger);

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p * 0.5 + 0.5; gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `precision mediump float;
varying vec2 v; uniform sampler2D A, B; uniform float m, t; uniform vec2 res, ia, ib;
float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 q){ float s = 0., a = .5; for (int k = 0; k < 5; k++){ s += a * n(q); q *= 2.03; a *= .5; } return s; }
vec2 cover(vec2 uv, vec2 img){ float r = res.x / res.y, ri = img.x / img.y; vec2 s = r > ri ? vec2(1., ri / r) : vec2(r / ri, 1.);
  return (uv - .5) * s + .5; }
void main(){
  vec2 uv = vec2(v.x, 1. - v.y);
  float f = fbm(uv * 2.6 + vec2(t * .02, -t * .015));
  float edge = mix(-.25, 1.25, m);
  float k = smoothstep(edge - .12, edge + .12, f * .75 + (1. - uv.y) * .35);
  vec2 d = (vec2(f, fbm(uv * 3.1 + 4.)) - .5) * .12 * sin(m * 3.14159);
  vec4 a = texture2D(A, cover(uv + d * m, ia));
  vec4 b = texture2D(B, cover(uv - d * (1. - m), ib));
  vec3 c = mix(b.rgb, a.rgb, k);
  c = pow(c, vec3(.86)) * 1.06; // the source photos carry a baked-in dark overlay: lift them
  float rim = smoothstep(.0, .06, abs(f * .75 + (1. - uv.y) * .35 - edge)) ; c += (1. - rim) * .06 * step(.001, m) * step(m, .999);
  gl_FragColor = vec4(c, 1.);
}`;

export function ExperiencesMotion() {
  usePage(() => {
    const el = document.querySelector<HTMLElement>('.xp');
    if (!el || prefersReducedMotion()) return;
    const canvas = el.querySelector<HTMLCanvasElement>('.xp__gl')!;
    const ctx = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false });
    if (!ctx) return;
    const gl: WebGLRenderingContext = ctx;
    el.classList.add('is-live');
    const items = gsap.utils.toArray<HTMLElement>('.xp__item', el);
    const imgs = items.map((li) => li.querySelector('img') as HTMLImageElement);
    const cap = el.querySelector<HTMLElement>('.xp__cap')!;
    const capPlace = cap.querySelector<HTMLElement>('.xp__cap-place')!, capLine = cap.querySelector<HTMLElement>('.xp__cap-line')!;
    const countB = el.querySelector<HTMLElement>('.xp__count b')!;
    const bar = el.querySelector<HTMLElement>('.xp__bar i')!;
    const N = items.length;

    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog); gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (k: string) => gl.getUniformLocation(prog, k);
    const uM = U('m'), uT = U('t'), uRes = U('res'), uIa = U('ia'), uIb = U('ib');
    gl.uniform1i(U('A'), 0); gl.uniform1i(U('B'), 1);

    const tex: (WebGLTexture | null)[] = imgs.map(() => null);
    const size: [number, number][] = imgs.map(() => [562, 812]);
    const load = (i: number) => {
      if (tex[i] || i < 0 || i >= N) return;
      const im = new Image(); im.decoding = 'async'; im.src = items[i].dataset.hero || imgs[i].currentSrc || imgs[i].src;
      im.onload = () => {
        const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
        [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((w) => gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE));
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        tex[i] = t; size[i] = [im.naturalWidth, im.naturalHeight]; draw();
      };
    };
    imgs.forEach((_, i) => load(i));

    const st = { pos: 0, time: 0, active: -1 };
    const resize = () => {
      const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 1.75);
      canvas.width = Math.max(1, Math.round(r.width * dpr)); canvas.height = Math.max(1, Math.round(r.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(uRes, canvas.width, canvas.height); draw();
    };
    function draw() {
      const i = Math.min(N - 1, Math.floor(st.pos)), j = Math.min(N - 1, i + 1);
      const raw = st.pos - i, mix = gsap.utils.clamp(0, 1, (raw - 0.3) / 0.4);
      const m = mix * mix * (3 - 2 * mix);
      const a = tex[i], b = tex[j] || a;
      if (!a) return;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b);
      gl.uniform2f(uIa, ...size[i]); gl.uniform2f(uIb, ...size[j]);
      gl.uniform1f(uM, m); gl.uniform1f(uT, st.time);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    const setActive = (k: number) => {
      if (k === st.active) return; st.active = k;
      items.forEach((li, i) => li.classList.toggle('is-active', i === k));
      const src = items[k];
      capPlace.textContent = src.querySelector('.xp__place')!.textContent;
      capLine.textContent = src.querySelector('.xp__line')!.textContent;
      countB.textContent = String(k + 1).padStart(2, '0');
      gsap.fromTo(cap, { opacity: 0, y: 12, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.7, ease: 'power2.out', overwrite: true });
    };

    const trig = ScrollTrigger.create({
      trigger: el.querySelector('.xp__pin'), start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true,
      onUpdate: (s) => { st.pos = s.progress * (N - 1); setActive(Math.round(st.pos)); bar.style.transform = `scaleX(${s.progress})`; draw(); },
      onRefresh: () => resize(),
    });
    // Click an entry: travel to its place in the pin; click the active one to open its page.
    const onClick = (e: Event) => {
      const li = (e.target as HTMLElement).closest('.xp__item') as HTMLElement | null;
      if (!li || li.classList.contains('is-active')) return; // the active entry opens its page
      e.preventDefault();
      const k = Number(li.dataset.i);
      scrollToTarget(trig.start + (trig.end - trig.start) * (k / (N - 1)) + 2);
    };
    el.addEventListener('click', onClick);
    // Idle: the surface drifts slowly while on screen.
    const tick = (_t: number, dt: number) => { st.time += dt / 1000; draw(); };
    ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)) });
    const ro = new ResizeObserver(resize); ro.observe(canvas); resize(); setActive(0);
    return () => { gsap.ticker.remove(tick); ro.disconnect(); el.removeEventListener('click', onClick); el.classList.remove('is-live'); };
  });
  return null;
}
