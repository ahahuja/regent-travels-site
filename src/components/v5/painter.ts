// Paints the living picture behind /v5. Runs in a worker where the browser allows it, and on the page where it does not.
import { frag } from './horizon.glsl';

const vert = '#version 300 es\nin vec2 a; void main() { gl_Position = vec4(a, 0, 1); }';
const names = ['uRes', 'uTime', 'uHorizon', 'uDay', 'uHeat', 'uSky', 'uLand', 'uZoom', 'uSun', 'uNoon', 'uAir', 'uTide', 'uGlide', 'uNorth', 'uGlow', 'uStir', 'uPolar', 'uDrift', 'uDeep', 'uAlps', 'uTrain', 'uWild', 'uHerd', 'uCalf', 'uFog', 'uInca', 'uSpace', 'uValley', 'uBalloon', 'uIsland', 'uMountains', 'uIce', 'uPeaks', 'uTree', 'uWalk', 'uInti', 'uEarth', 'uClouds', 'uNoise'] as const;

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

// What the page sends: where the timeline stands, and what the visitor is doing.
export type Scene = Record<'x' | 'y' | 'r' | 'day' | 'heat' | 'sky' | 'land' | 'zoom' | 'noon' | 'air' | 'tide' | 'glide' | 'north' | 'glow' | 'polar' | 'drift' | 'deep' | 'alps' | 'wild' | 'herd' | 'fog' | 'inca' | 'space' | 'round', number>;
export type Look = { scene: Scene; W: number; H: number; dpr: number; horizon: number; seen: boolean; rush: number; at: { x: number; y: number } | null };
export type Said = 'first' | 'failed'; // the first picture is up, or there will be none

// The random numbers behind the water, clouds and mist: hash() of horizon.glsl.ts, worked out once with the same rounding,
// for 256 by 256 whole numbers, after which they repeat. Each pixel holds its own number and its right, upper and diagonal neighbours'.
const noisePixels = () => {
  const f = Math.fround, part = (v: number) => f(v - Math.floor(v)), whole = (n: number) => ((n + 128) & 255) - 128;
  const hash = (x: number, y: number) => {
    const a = part(f(whole(x) * f(123.34))), b = part(f(whole(y) * f(456.21)));
    const d = f(f(a * f(a + f(45.32))) + f(b * f(b + f(45.32))));
    return Math.round(part(f(f(a + d) * f(b + d))) * 255);
  };
  return Uint8Array.from({ length: 256 * 256 * 4 }, (_, i) => hash((i >> 2 & 255) + (i & 1), (i >> 10) + (i >> 1 & 1)));
};

const clamp = (min: number, max: number, v: number) => Math.min(max, Math.max(min, v));

/** Draws on its own clock, always from the latest look it was given, so a slow picture never holds up the page. */
export function painter(canvas: HTMLCanvasElement | OffscreenCanvas, base: string, say: (word: Said) => void) {
  // What was drawn is kept, because at speed each picture is laid thinly over the last.
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }) as WebGL2RenderingContext | null;
  if (!gl) { say('failed'); return null; }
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
      if (!gl.getProgramParameter(part.prog, gl.LINK_STATUS)) { stop(); say('failed'); return; }
      gl.useProgram(part.prog);
      part.u = Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(part.prog!, n)])) as Part['u'];
      maps.forEach(([name], unit) => gl.uniform1i(part.u![name], unit));
      gl.uniform1i(part.u!.uNoise, maps.length);
      if (!later) return; // here each one costs a short wait, so one at a time
    }
    if (want.u) { const rest = parts.filter((part) => !part.prog); (later ? rest : rest.slice(0, 1)).forEach(start); } // the others side by side, once the page is up
  };
  const maps = [['uValley', '/v5/valley.webp'], ['uBalloon', '/v5/balloon.webp'], ['uMountains', '/v5/mountains.webp'], ['uPeaks', '/v5/alps.webp'], ['uTree', '/v5/acacia.webp'], ['uWalk', '/v5/elephant.webp'], ['uInti', '/v5/inca.webp'], ['uEarth', '/v5/earth.webp'], ['uClouds', '/v5/clouds.webp']] as const;
  gl.activeTexture(gl.TEXTURE0 + maps.length);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, noisePixels());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  const loaded = new Set<string>();
  maps.forEach(async ([name, src], unit) => {
    const file = await fetch(base + src);
    if (!file.ok) return;
    const img = await createImageBitmap(await file.blob(), { premultiplyAlpha: 'none' });
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    img.close();
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    loaded.add(name);
  });

  const stir = { x: 0, y: 0.3, s: 0 }; // the lights follow the pointer, slowly
  let train = -9; // where its front is
  const calf = { roam: 0, x: 0, walked: 0 }; // the herd walks on by itself; the calf keeps up with it, or with the pointer
  let near = false, was: Look['at'] = null;
  let look: Look | null = null, W = 0, H = 0, scale = 1, sharp = 1, fresh = true, shown = false;
  let time = 0, last = 0, rush = 0, slow = 0, frames = 0, next = 0;

  const draw = (now: number) => {
    next = requestAnimationFrame(draw);
    const gap = now - (last || now), delta = Math.min(gap, 100);
    last = now;
    if (!look) return;
    const { scene, seen, horizon, at: pointer } = look;
    const part = parts.find(({ fixed }) => fixed.every(([k, v]) => scene[k as keyof typeof scene] === v))!;
    prepare(part);
    const { prog, u } = part;
    if ((!seen && shown) || !u || !look.W) return; // until its shader is ready the last picture stays
    gl.useProgram(prog);
    // Slower graphics cards get a softer picture before they get a slower one.
    if (time > 3) {
      slow += delta; frames++;
      if (frames === 24) { if (slow / 24 > 22 && scale * sharp > 0.55) sharp *= slow / 24 > 40 ? 0.65 : 0.8; slow = frames = 0; }
    }
    const w = Math.round(look.W * look.dpr * sharp), h = Math.round(look.H * look.dpr * sharp);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); fresh = true; }
    W = look.W; H = look.H; scale = look.dpr;

    // A fast scroll stirs the world: clouds, water and grass hurry, and everything that moves leaves a trail. Stop, and it settles.
    rush += (look.rush - rush) * (1 - Math.exp(-delta / (look.rush > rush ? 90 : 320)));
    time += delta / 1000 * (1 + 2.5 * rush);
    const trail = rush * 60; // how long a picture lingers, in milliseconds
    if (fresh || trail < 4 || gap > 50) // after a late frame the last picture is too old: it would show through as a ghost
      gl.disable(gl.BLEND);
    else { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, Math.max(0.16, 1 - Math.exp(-delta / trail))); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); }
    fresh = false;
    const bob = 1 - scene.heat;
    const r = scene.r * Math.min(1, 0.35 + W / H * 0.9); // a narrow screen gets a smaller sun and balloon
    const x = scene.x * W / H + Math.sin(time * 0.31) * 0.006 * bob;
    const bend = scene.round * 0.504 * (Math.hypot(1.4, x) - 1.4); // in orbit the line falls away to the sides, and the sun with it
    const y = scene.y - bend + Math.sin(time * 0.47) * 0.007 * bob;
    const day = clamp(0, 1, scene.day);
    if (pointer) {
      const cloud = scene.inca > 0.9 && scene.space < 0.01, ease = 1 - Math.exp(-delta / 450);
      stir.x += (pointer.x - stir.x) * ease;
      stir.y += ((cloud ? pointer.y : Math.max(pointer.y, 0.16)) - stir.y) * ease;
      stir.s += ((cloud || pointer.y >= 0 ? 1 : 0) - stir.s) * ease;
      if (scene.herd < 0.02 && pointer !== was) near = pointer.x < calf.x;
      was = pointer;
    }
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
    train += delta * 0.00026;
    gl.uniform1f(u.uAlps, scene.alps);
    gl.uniform1f(u.uTrain, train);
    // The herd: scrolling walks it in from the right, then it carries on alone.
    if (scene.herd > 1.6) { calf.roam = 0; near = false; }
    const pace = delta * 0.000042;
    calf.roam += pace * (1.7 - scene.herd) / 1.7;
    const at = scene.herd - calf.roam;
    let home = 0.17 + at; // a step behind the second elephant
    home += 2.9 * Math.max(0, Math.ceil((-1.3 - home) / 2.9));
    if (scene.herd > 0.02 || calf.x - home > 0.5 || home - calf.x > 2) { calf.walked += Math.max(0, calf.x - home); calf.x = home; }
    else {
      if (calf.x - home > 0.3) near = false; // never left behind
      // it can hurry or wait, but it never walks backwards
      const go = clamp(0, pace * 2.4, calf.x - (near && pointer ? pointer.x : home));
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
    if (!shown && loaded.has('uClouds')) { shown = true; say('first'); } // the opening sky is a photograph, so the loader waits for it too
  };
  next = requestAnimationFrame(draw);

  function stop() { cancelAnimationFrame(next); gl!.getExtension('WEBGL_lose_context')?.loseContext(); }
  return { see: (now: Look) => { look = now; }, stop };
}
