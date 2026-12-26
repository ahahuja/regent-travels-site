// The beach of "Where to next" (Sea.tsx), seen from above: sand with words pressed into it, and a wave from a photo (Pexels 6115935) whose
// foam keeps moving. Everything is one WebGL picture; what the canvas leaves clear shows the section before.
import { NIB, PEN } from './pen';
import { rest } from './steps';

const vert = '#version 300 es\nin vec2 a; void main() { gl_Position = vec4(a, 0, 1); }';
const frag = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime, uTide, uSlide, uNames, uHead, uWet, uSand, uHigh, uEm, uTexel;
uniform sampler2D uWater, uGrain, uPlaces, uNext, uWhere;
out vec4 o;
const float FOOT = 0.92, TALL = 0.99375; // where the lowest foam ends in the photo, and the photo's height for its width

vec4 water(vec2 p, float wide, float stir) {
  vec2 q = vec2(p.x - uRes.x / uRes.y / 2.0, p.y - uTide) / wide; q.x += 0.5 + uSlide; q.y = q.y / TALL + FOOT;
  float deep = smoothstep(FOOT - 0.09, FOOT - 0.3, q.y); // the foam's edge holds together, the open water churns
  vec3 slow = texture(uGrain, p * 0.35 + vec2(uTime * 0.006, -uTime * 0.004)).rgb - 0.5, quick = texture(uGrain, p * 0.9 - vec2(uTime * 0.011, uTime * 0.008)).rgb - 0.5;
  q += vec2(slow.b + quick.g * 0.35, slow.g * 0.3 + quick.b) * mix(0.012, 0.024, deep) * stir;
  vec4 c = vec4(0);
  for (int i = 0; i < 2; i++) { // the pattern drifts and starts over, in two layers that take turns
    float k = fract(uTime * 0.13 + float(i) * 0.5); vec2 at = q + vec2(0, (k - 0.5) * mix(0.006, 0.05, deep));
    at.y = abs(at.y); vec4 w = texture(uWater, at); w.a *= step(at.y, 0.995); c += vec4(w.rgb * w.a, w.a) * (1.0 - abs(k * 2.0 - 1.0));
  }
  return c; // premultiplied
}
// The words as a relief: r where the finger went, g when it came past, b and a the same mark, softer and softer.
vec2 press(sampler2D m, vec2 at, float when) { vec4 c = texture(m, at); float come = smoothstep(c.g - 0.015, c.g + 0.03, when * 1.06 - 0.03); return vec2(-c.b + 0.4 * max(c.a - c.r * 0.5, 0.0), c.r) * come; }
// Where to NEXT: the two lines are pressed in apart, or the finger writing the first would show the tops of the capitals under it.
vec2 ask(vec2 at) { return press(uNext, at, uHead) + press(uWhere, at, uHead); }

void main() {
  vec2 seen = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRes.xy, uv = (seen - 0.5) * uHigh + 0.5, p = vec2(uv.x * uRes.x / uRes.y, uv.y); // p counts in screen heights
  float wide = max(uRes.x / uRes.y * 1.16, 1.3);
  vec4 sea = water(p, wide, 1.0);

  vec3 fine = texture(uGrain, p * 3.1).rgb - 0.5, fine2 = texture(uGrain, p.yx * 1.7 + 0.37).rgb - 0.5, broad = texture(uGrain, p * vec2(0.22, 0.5)).rgb - 0.5;
  float near = 1.0 - smoothstep(-0.02, 0.16 + broad.b * 0.12, p.y - uTide + 0.05), wet = max(uWet, near * 0.8);
  vec3 dry = mix(vec3(0.985, 0.775, 0.575), vec3(0.965, 0.715, 0.48), clamp(0.5 + broad.b * 1.3 - uv.x * 0.18, 0.0, 1.0)), damp = mix(vec3(0.86, 0.62, 0.435), vec3(0.79, 0.545, 0.365), clamp(0.5 + broad.b, 0.0, 1.0));
  vec3 sand = mix(dry, damp, wet * 0.9);
  sand += (fine.r * 0.1 + fine2.r * 0.07) * mix(1.0, 0.7, wet) + (fine.g + fine2.g) * 0.014 + broad.b * 0.03;
  // what is left of the water shines with the morning sky and drains away downhill
  float film = wet * smoothstep(0.75, 0.0, abs(uv.y - 0.34 + broad.b * 0.35)) * (0.75 + 0.25 * sin(uTime * 0.35 + broad.g * 9.0 + uv.x * 3.0));
  sand = mix(sand, vec3(1.0, 0.875, 0.79), film * 0.46 * step(0.001, uWet));

  // the words
  vec2 rough = (texture(uGrain, p * 0.8 / uEm * 0.35).gb - 0.5) * uEm * 0.03 * vec2(uRes.y / uRes.x, 1.0), at = uv + rough, e = vec2(uTexel * uRes.y / uRes.x, uTexel);
  vec2 mark = vec2(0); vec2 slope = vec2(0);
  float under = 1.0 - smoothstep(0.02, 0.3, uTide - 0.12 - p.y); // the water takes the marks a little behind its edge
  if (uNames > 0.0) { mark = press(uPlaces, at, uNames) * under; slope = (vec2(press(uPlaces, at + vec2(e.x, 0), uNames).x - press(uPlaces, at - vec2(e.x, 0), uNames).x, press(uPlaces, at + vec2(0, e.y), uNames).x - press(uPlaces, at - vec2(0, e.y), uNames).x)) * under; }
  if (uHead > 0.0) { mark = ask(at) * under; slope = vec2(ask(at + vec2(e.x, 0)).x - ask(at - vec2(e.x, 0)).x, ask(at + vec2(0, e.y)).x - ask(at - vec2(0, e.y)).x) * under; }
  float side = slope.x + slope.y * 1.1; // the light comes from the upper left: the near wall lies in shadow, the far one catches it
  sand *= pow(vec3(1.0 + clamp(side * 1.1, -0.5, 0.2)), vec3(0.8, 1.0, 1.15)); // shadows in sand stay warm
  vec2 back = at - e * 3.2; float shade = uHead > 0.0 ? texture(uNext, back).b + texture(uWhere, back).b : uNames > 0.0 ? texture(uPlaces, back).b : 1.0;
  sand *= mix(vec3(1), vec3(0.76, 0.70, 0.66) + (fine.r + fine2.r) * 0.2, mark.y * 0.8) * (1.0 - 0.36 * mark.y * (1.0 - smoothstep(0.1, 0.95, shade)));

  // the shadow under the lip of the foam
  float lip = water(p - vec2(0.004, 0.011), wide, 1.0).a; sand *= 1.0 - 0.34 * clamp(lip - sea.a, 0.0, 1.0);

  float shown = max(uSand, 1.0 - smoothstep(-0.36, -0.2, p.y - uTide)); // over the last photo there is sand only well behind the edge
  vec4 c = vec4(sand * shown, shown); c = sea + c * (1.0 - sea.a);
  float bar = (1.0 - smoothstep(0.0, uRes.x > uRes.y ? 0.21 : 0.17, seen.y)) * 0.56 * max(shown, sea.a); c.rgb = mix(c.rgb, vec3(0.16, 0.075, 0.04) * c.a, bar);
  o = c;
}`;

const NAMES = ['uRes', 'uTime', 'uTide', 'uSlide', 'uNames', 'uHead', 'uWet', 'uSand', 'uHigh', 'uEm', 'uTexel', 'uWater', 'uGrain', 'uPlaces', 'uNext', 'uWhere'] as const;
export type Shore = { tide: number; slide: number; names: number; head: number; wet: number; sand: number; high: number };
export type Fonts = { hand: string; caps: string };
/** foot: the headline's baseline, in CSS pixels; big: the size of its capitals. */
export type Lines = { foot: number; big: number };

// The four places, as shares of the screen: left end, baseline and lean.
const PLACES = {
  wide: [['Santorini', 0.215, 0.54, 9], ['Kyoto', 0.565, 0.42, -8], ['Venice', 0.325, 0.73, -6], ['Agra', 0.595, 0.82, 13]],
  tall: [['Santorini', 0.13, 0.4, 10], ['Kyoto', 0.47, 0.49, -9], ['Venice', 0.15, 0.63, -7], ['Agra', 0.46, 0.81, 13]],
} as const;

const blur = async (src: Float32Array, w: number, h: number, r: number) => { // three box blurs are as good as a soft one
  const n = Math.max(1, Math.round(r)), out = new Float32Array(src.length);
  for (let pass = 0; pass < 3; pass++) for (const [len, step, rows, next] of [[w, 1, h, w], [h, w, w, 1]]) {
    out.set(src);
    for (let k = 0; k < rows; k++) {
      const o = k * next, get = (i: number) => out[o + Math.min(len - 1, Math.max(0, i)) * step]; let sum = 0;
      for (let i = -n; i <= n; i++) sum += get(i);
      for (let i = 0; i < len; i++) { src[o + i * step] = sum / (2 * n + 1); sum += get(i + n + 1) - get(i - n); }
      if (k % 400 === 399) await rest();
    }
    await rest();
  }
  return src;
};

export async function shore(canvas: HTMLCanvasElement, fonts: Fonts, lost: () => void) {
  const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) throw new Error('no graphics card');
  const later = gl.getExtension('KHR_parallel_shader_compile'), prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) { const sh = gl.createShader(type)!; gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh); }
  gl.linkProgram(prog);
  const fetched = Promise.all(['water', 'sand'].map(async (name) => {
    const res = await fetch(`/v5/sea/${name}.webp`); if (!res.ok) throw new Error(name);
    return createImageBitmap(await res.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  }));
  if (later) while (!gl.getProgramParameter(prog, later.COMPLETION_STATUS_KHR)) await new Promise((done) => setTimeout(done, 30));
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'shader');
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(NAMES.map((n) => [n, gl.getUniformLocation(prog, n)])) as Record<(typeof NAMES)[number], WebGLUniformLocation | null>;

  const texture = (unit: number, wrap: number, mips: boolean) => {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap === gl.MIRRORED_REPEAT ? gl.CLAMP_TO_EDGE : wrap], [gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  };
  const [sea, grain] = await fetched;
  texture(0, gl.MIRRORED_REPEAT, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sea); await rest(); gl.generateMipmap(gl.TEXTURE_2D); await rest();
  texture(1, gl.REPEAT, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, grain); gl.generateMipmap(gl.TEXTURE_2D);
  texture(2, gl.CLAMP_TO_EDGE, false); texture(3, gl.CLAMP_TO_EDGE, false); texture(4, gl.CLAMP_TO_EDGE, false);
  sea.close(); grain.close();
  gl.uniform1i(u.uWater, 0); gl.uniform1i(u.uGrain, 1); gl.uniform1i(u.uPlaces, 2); gl.uniform1i(u.uNext, 3); gl.uniform1i(u.uWhere, 4);

  let w = 1, h = 1, em = 1, texel = 1, turn = 0;
  /** Writes the words for a screen of this size: once where they are, once with the moment the finger passes. In small pieces: in one go it held up the scroll. */
  const write = async (lines: Lines) => {
    const mine = ++turn; // a new size starts over
    const k = Math.min(devicePixelRatio, 1.5, 1600 / Math.max(w, h)), W = Math.round(w * k), H = Math.round(h * k), upright = w / h <= 0.8;
    const sheet = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true })!; x.scale(k, k); return x; };
    const hand = (mark: CanvasRenderingContext2D, when: CanvasRenderingContext2D, word: string, x: number, y: number, size: number, lean: number, from: number, to: number) => {
      for (const pen of [mark, when]) { pen.save(); pen.translate(x, y); pen.rotate(-lean * Math.PI / 180); pen.scale(size / 1000, size / 1000); }
      mark.font = `400 1000px ${fonts.hand}`; mark.lineWidth = 16; mark.strokeStyle = mark.fillStyle = '#fff'; mark.fillText(word, 0, 0); mark.strokeText(word, 0, 0);
      when.lineCap = when.lineJoin = 'round'; when.lineWidth = NIB * 1.7;
      for (const [d, s, l] of [...PEN[word]].reverse()) { // the first strokes on top, so that none waits for a later one
        const dots = d.slice(1).split('L').map((q) => q.split(' ').map(Number)), far = dots.map((q, i) => i ? Math.hypot(q[0] - dots[i - 1][0], q[1] - dots[i - 1][1]) : 0), all = far.reduce((a, b) => a + b) || 1; let gone = 0;
        for (let i = 1; i < dots.length; i++) for (let part = 0, parts = Math.ceil(far[i] / 40); part < parts; part++) {
          const at = (t: number) => [dots[i - 1][0] + (dots[i][0] - dots[i - 1][0]) * t, dots[i - 1][1] + (dots[i][1] - dots[i - 1][1]) * t] as const, v = Math.round(255 * (from + (to - from) * (s + l * (gone + far[i] * part / parts) / all)));
          when.strokeStyle = `rgb(${v},${v},${v})`; when.beginPath(); when.moveTo(...at(part / parts)); when.lineTo(...at((part + 1) / parts)); when.stroke();
          if (part === parts - 1) gone += far[i];
        }
      }
      mark.restore(); when.restore();
    };
    const send = async (unit: number, mark: CanvasRenderingContext2D, when: CanvasRenderingContext2D) => {
      const m = mark.getImageData(0, 0, W, H).data, t = when.getImageData(0, 0, W, H).data, soft = new Float32Array(W * H), px = new Uint8Array(W * H * 4), r = em * k * 0.011;
      for (let i = 0; i < soft.length; i++) soft[i] = m[i * 4 + 3];
      await rest(); const near = await blur(soft, W, H, r), wide = await blur(near.slice(), W, H, r * 2.2);
      if (mine !== turn) return;
      for (let i = 0; i < soft.length; i++) { px[i * 4] = m[i * 4 + 3]; px[i * 4 + 1] = t[i * 4]; px[i * 4 + 2] = near[i]; px[i * 4 + 3] = wide[i]; }
      gl.activeTexture(gl.TEXTURE0 + unit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
    };
    em = upright ? Math.min(w * 0.28, h * 0.132) : Math.min(w * 0.139, h * 0.248); texel = em * 0.012 / h;

    const mark = sheet(), when = sheet(); when.fillStyle = '#fff'; when.fillRect(0, 0, w, h); // what lies beside a stroke waits for the end
    for (const [i, [word, x, y, lean]] of PLACES[upright ? 'tall' : 'wide'].entries()) { hand(mark, when, word, (x + (upright ? 0.4 - em / w * 1.43 : 0)) * w, y * h, em, lean, i / 4, (i + 0.94) / 4); await rest(); }
    await send(2, mark, when);
    if (mine !== turn) return;

    const mark2 = sheet(), when2 = sheet(); when2.fillStyle = '#fff'; when2.fillRect(0, 0, w, h);
    const { foot, big } = lines, size = big * 0.65;
    mark2.font = `900 ${big}px ${fonts.caps}`; mark2.fillStyle = '#fff'; const long = [...'NEXT'].reduce((sum, c) => sum + mark2.measureText(c).width - big * 0.035, big * 0.035); let x = (w - long) / 2;
    [...'NEXT'].forEach((c, i) => { // letter by letter, tight like every headline here; each is pressed in as one
      const wide = mark2.measureText(c).width; mark2.fillText(c, x, foot); const v = Math.round(255 * (0.56 + i * 0.12)); when2.fillStyle = `rgb(${v},${v},${v})`; when2.fillRect(x - (i ? big * 0.018 : big), foot - big * 0.78, i === 3 ? w : i ? wide : wide + big, big);
      x += wide - big * 0.035;
    });
    await rest(); await send(3, mark2, when2);
    if (mine !== turn) return;

    const mark3 = sheet(), when3 = sheet(); when3.fillStyle = '#fff'; when3.fillRect(0, 0, w, h);
    mark3.font = `400 ${size}px ${fonts.hand}`; hand(mark3, when3, 'Where to', (w - mark3.measureText('Where to').width) / 2, foot - big * 0.74, size, 5, 0, 0.55);
    await rest(); await send(4, mark3, when3);
  };
  const size = (nw: number, nh: number, lines: Lines) => {
    w = nw; h = nh; const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(3.4e6 / (w * h))); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); gl.viewport(0, 0, canvas.width, canvas.height);
    return write(lines);
  };
  const draw = (now: Shore, time: number) => {
    gl.uniform2f(u.uRes, canvas.width, canvas.height); gl.uniform1f(u.uTime, time); gl.uniform1f(u.uEm, em / h); gl.uniform1f(u.uTexel, texel);
    gl.uniform1f(u.uTide, now.tide); gl.uniform1f(u.uSlide, now.slide); gl.uniform1f(u.uNames, now.names); gl.uniform1f(u.uHead, now.head); gl.uniform1f(u.uWet, now.wet); gl.uniform1f(u.uSand, now.sand); gl.uniform1f(u.uHigh, now.high);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const bad = (e: Event) => { e.preventDefault(); lost(); };
  canvas.addEventListener('webglcontextlost', bad);
  return { size, draw, stop: () => { canvas.removeEventListener('webglcontextlost', bad); gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
}
