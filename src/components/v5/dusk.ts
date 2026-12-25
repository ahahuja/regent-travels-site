// The footer (Dusk.tsx): a paper plane and its shadow cross the beach, clouds close over it, and we come out above them into a late sun (Pexels 41062415),
// where REGENT TRAVELS stands among the clouds. One WebGL canvas; over the beach it is clear.
import { PLANE } from './plane';

const vert = '#version 300 es\nin vec2 a; void main() { gl_Position = vec4(a, 0, 1); }';
const frag = `#version 300 es
precision highp float;
uniform vec2 uRes, uDrop; uniform float uTime, uLine, uShade, uRise, uAbove, uCloud, uTravel, uPart, uDark, uFar; uniform vec4 uWord; // uWord: left, height, width, 1 for letters that come one by one
uniform sampler2D uSky, uGrain, uName, uShadow;
out vec4 o;
const float LINE = 0.576, TALL = 0.6666; // where the horizon lies in the photo, and the photo's height for its width
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); return texture(uGrain, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 128.0).r; }
float puff(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= 0.5; } return v; }

// The name at a height above its foot, in screen heights. It comes up from behind the clouds.
float name(vec2 at) {
  vec2 q = vec2((at.x - uWord.x) / uWord.z, 0.98 - at.y / uWord.y); if (q.x < 0.0 || q.x > 1.0 || uRise <= 0.0) return 0.0;
  float turn = texture(uName, vec2(q.x, 0.5)).g * uWord.w, k = clamp(uRise * 1.7 - turn * 0.7, 0.0, 1.0); k = 1.0 - pow(1.0 - k, 3.0);
  q.y -= (1.0 - k) * 1.04; return q.y < 0.0 || q.y > 1.0 ? 0.0 : texture(uName, q).r;
}
void main() {
  float asp = uRes.x / uRes.y; vec2 p = vec2(gl_FragCoord.x / uRes.y, 1.0 - gl_FragCoord.y / uRes.y), mid = vec2(asp / 2.0, uLine); vec4 c = vec4(0);
  if (uAbove > 0.5) {
    float up = uLine - p.y, wide = max(asp, 1.62) * uFar, high = wide * TALL, d = max(-up, 0.0), x = (p.x - mid.x) / wide;
    // the clouds near us are drawn out a little where the screen is taller than the photo, and all of them breathe
    float room = (1.0 - LINE) * high, far = d / room, v = LINE - max(up, 0.0) / high + (1.0 - LINE) * min(far / (1.0 + max(0.0, 1.0 - room / (1.02 - uLine)) * far), 0.998);
    vec2 stir = vec2(noise(p * 2.6 + vec2(uTime * 0.05, 3.0)) - 0.5, noise(p * 3.1 + vec2(7.0, uTime * 0.04)) - 0.5) * 0.006 * smoothstep(0.03, 0.4, d), at = vec2(x + 0.4875 + 0.004 * sin(uTime * 0.05), v) + stir;
    vec4 sky = texture(uSky, at); vec3 s = sky.rgb;
    float sun = length(vec2(x, (up - 0.03 * wide) / wide)); s += vec3(1.0, 0.62, 0.22) * (0.16 + 0.03 * sin(uTime * 0.6)) * exp(-sun * 11.0);
    float foot = wide * mix(0.013, 0.0215, uWord.w), t = up + foot, m = name(vec2(p.x, t)), low = clamp(1.0 - t / uWord.y, 0.0, 1.0), warm = exp(-abs(x) * 5.5);
    // The name has the sun behind it: its face is as cool and as bright as the shaded side of the clouds, lit from below by them, with the sky spilling over its edges.
    vec3 near = textureLod(uSky, at, 7.0).rgb, ink = mix(vec3(0.21, 0.27, 0.375), mix(vec3(0.47, 0.5, 0.59), vec3(0.93, 0.62, 0.42), warm), low * low * mix(0.45, 0.9, uWord.w)) * 0.86 + near * 0.12;
    vec2 to = normalize(vec2(-x, 0.012)) * 0.0022; float rim = m * (1.0 - name(vec2(p.x + to.x, t + to.y + 0.0012)));
    ink += vec3(1.0, 0.52, 0.18) * mix(0.24, 0.42, uWord.w) * exp(-sun * 13.0);
    ink = mix(ink, vec3(1.0, 0.85, 0.6), rim * mix(0.28, 0.95, warm));
    // and it throws a soft shadow over the clouds towards us
    float veil = 0.0; for (int i = 0; i < 6; i++) { float r = float(i) * 0.5; veil += name(vec2(mid.x + (p.x - mid.x) / (1.0 + d * 0.9) + (r - 1.25) * 0.02 * (0.2 + d * 6.0) + stir.x * 5.0, max(d - foot * 0.2, 0.0) * (1.1 + 0.1 * r) + 0.004)); }
    s *= 1.0 - vec3(0.3, 0.25, 0.17) * veil / 6.0 * sky.a * smoothstep(0.24, 0.0, d);
    s = mix(s, ink, m * (1.0 - sky.a));
    // a little mist around the feet of the letters
    float mist = smoothstep(0.38, 0.75, puff(vec2(p.x * 3.4 - uTime * 0.018, p.y * 8.0 + uTime * 0.006))) * exp(-pow((t - foot * 0.55) / (foot * 0.62), 2.0)) * uRise;
    s = mix(s, mix(vec3(0.7, 0.71, 0.77), vec3(1.0, 0.8, 0.56), exp(-abs(x) * 5.0)), mist * 0.62);
    s = mix(s, vec3(0.845, 0.855, 0.895), 0.72 * uShade * smoothstep(0.02, 0.2, -up)); // paler behind the links
    c = vec4(s, 1.0);
  } else if (uDark > 0.0) { // the plane's shadow on the sand, softer the higher it flies
    float dark = 0.0, soft = 0.006 + 0.05 * length(uDrop); vec2 q = vec2((p.x - uDrop.x) / asp, 1.0 - p.y + uDrop.y);
    for (int i = 0; i < 24; i++) { float g = float(i) * 2.4, r = sqrt(float(i) + 0.5) / 4.9 * soft; dark += texture(uShadow, q + r * vec2(cos(g) / asp, sin(g))).a; }
    float a = dark / 24.0 * uDark; c = vec4(vec3(0.2, 0.09, 0.05) * a, a);
  }
  if (uCloud > 0.0) { // three banks, one behind the other, that we rise through
    vec2 q = p - vec2(asp / 2.0, 0.5); float thick = 0.0, glow = 0.0;
    for (int i = 0; i < 3; i++) {
      float k = fract(uTravel + float(i) / 3.0), w = sin(3.1416 * k); vec2 r = q * mix(0.8, 3.8, k) + vec2(3.7, 9.1) * float(i + 1) + vec2(uTime * 0.02, 0.0);
      // the billows are the photo's own clouds
      vec3 real = texture(uSky, vec2(0.21 + 0.37 * float(i) + uTime * 0.0015, 0.8) + q * vec2(1.0, 1.25) * mix(0.09, 0.24, k)).rgb; float d = puff(r); thick += w * d; glow += w * dot(real, vec3(0.333));
    }
    thick *= 0.52; float much = uCloud + uPart * (p.y - uLine) * 1.5, a = smoothstep(1.02 - much, 1.32 - much, thick + 0.22), lit = clamp((glow / 1.73 - 0.36) * 2.7, 0.0, 1.0);
    vec3 day = mix(vec3(0.8, 0.86, 0.925), vec3(1.0, 0.992, 0.975), lit), late = mix(vec3(0.63, 0.67, 0.75), vec3(1.0, 0.875, 0.7), lit * clamp(1.25 - length(q * vec2(0.6, 0.8)), 0.45, 1.0));
    c = mix(c, vec4(mix(day, late, uPart), 1.0), a);
  }
  c.rgb *= 1.0 - 0.42 * mix(1.0, smoothstep(0.02, 0.3, uLine), uAbove) * (1.0 - smoothstep(0.0, 0.21, p.y)); // darker behind the bar
  c.rgb += (noise(gl_FragCoord.xy * 0.73 + fract(uTime) * 61.0) - 0.5) / 160.0 * c.a; // no bands in the sky
  o = vec4(clamp(c.rgb, 0.0, 1.0), c.a);
}`;
// The plane, turned and placed by hand: uAt is its place in screen heights and its size.
const planeVert = `#version 300 es
in vec3 a; uniform mat3 uTurn; uniform vec3 uAt; uniform float uAsp; out vec3 vP;
void main() { vec3 q = uTurn * a; vP = q; float near = 1.0 / (1.0 - q.z * 0.35); vec2 s = uAt.xy + vec2(q.x, -q.y) * uAt.z * near; gl_Position = vec4(s.x / uAsp * 2.0 - 1.0, 1.0 - s.y * 2.0, -q.z * 0.5, 1.0); }`;
const planeFrag = `#version 300 es
precision highp float; in vec3 vP; uniform float uLate, uFog; out vec4 o;
void main() {
  vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); if (n.z < 0.0) n = -n;
  float d = max(dot(n, normalize(mix(vec3(-0.5, 0.5, 0.7), vec3(-0.75, 0.25, -0.1), uLate))), 0.0);
  vec3 c = mix(vec3(0.78, 0.755, 0.73) + vec3(0.24, 0.235, 0.215) * d, vec3(0.62, 0.61, 0.625) + vec3(0.6, 0.45, 0.24) * d + vec3(0.13, 0.12, 0.1) * n.y, uLate);
  float a = 1.0 - uFog; o = vec4(min(c, 1.0) * a, a);
}`;

const NAMES = ['uRes', 'uDrop', 'uTime', 'uLine', 'uShade', 'uRise', 'uAbove', 'uCloud', 'uTravel', 'uPart', 'uDark', 'uFar', 'uWord', 'uSky', 'uGrain', 'uName', 'uShadow'] as const, PARTS = ['uTurn', 'uAt', 'uAsp', 'uLate', 'uFog'] as const;
/** line: the horizon, in screen heights; above: 1 once we are over the clouds; cloud: how much of them is before us, travel: how far we have come through them, part: they open from the top. */
export type Evening = { line: number; shade: number; rise: number; above: number; cloud: number; travel: number; part: number; far: number };
/** The plane: its place and size in screen heights, where its nose and roof point (x right, y up, z to us), how far its shadow has fallen behind and how dark it is. */
export type Flight = { at: [number, number, number]; nose: number[]; roof: number[]; drop: [number, number]; dark: number; fog: number };

export async function evening(canvas: HTMLCanvasElement, font: string, lost: () => void) {
  const gl = canvas.getContext('webgl2', { antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) throw new Error('no graphics card');
  const later = gl.getExtension('KHR_parallel_shader_compile'), progs = [[vert, frag], [planeVert, planeFrag]].map((pair) => {
    const prog = gl.createProgram()!;
    pair.forEach((src, i) => { const sh = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER)!; gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh); });
    gl.bindAttribLocation(prog, 0, 'a'); gl.linkProgram(prog); return prog;
  }), [prog, craft] = progs;
  const fetched = fetch('/v5/sea/above.webp').then(async (res) => {
    if (!res.ok) throw new Error('above');
    return createImageBitmap(await res.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  });
  if (later) while (!progs.every((it) => gl.getProgramParameter(it, later.COMPLETION_STATUS_KHR))) await new Promise((done) => setTimeout(done, 30));
  for (const it of progs) if (!gl.getProgramParameter(it, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(it) ?? 'shader');
  const shape = (data: number[], size: number) => { const it = gl.createVertexArray(); gl.bindVertexArray(it); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, size, gl.FLOAT, false, 0, 0); return it; };
  const screen = shape([-1, -1, 3, -1, -1, 3], 2), paper = shape(PLANE, 3);
  const places = <T extends string>(it: WebGLProgram, names: readonly T[]) => Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(it, n)])) as Record<T, WebGLUniformLocation | null>, u = places(prog, NAMES), c = places(craft, PARTS);
  const texture = (unit: number, wrap: number, min: number) => {
    const it = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, it);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap === gl.REPEAT ? wrap : gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return it;
  };
  const sky = await fetched; let seed = 7; const dice = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  texture(0, gl.MIRRORED_REPEAT, gl.LINEAR_MIPMAP_LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sky); gl.generateMipmap(gl.TEXTURE_2D); sky.close();
  texture(1, gl.REPEAT, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 128, 128, 0, gl.RED, gl.UNSIGNED_BYTE, Uint8Array.from({ length: 128 * 128 }, () => dice() * 256));
  const cast = texture(2, gl.CLAMP_TO_EDGE, gl.LINEAR), CAST = 640; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, CAST, CAST, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const under = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, under); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, cast, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  texture(3, gl.CLAMP_TO_EDGE, gl.LINEAR);
  gl.useProgram(prog); gl.uniform1i(u.uSky, 0); gl.uniform1i(u.uGrain, 1); gl.uniform1i(u.uShadow, 2); gl.uniform1i(u.uName, 3); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  /** Fits the picture and the name to the screen; gives back how tall the name stands, in screen heights. */
  const size = (w: number, h: number, edge: number) => {
    const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(3.4e6 / (w * h))); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const upright = w / h <= 0.8, wide = w - 2 * edge, W = Math.round(wide * dpr), sheet = document.createElement('canvas'), x = sheet.getContext('2d')!; sheet.width = W;
    const rows = (upright ? ['REGENT', 'TRAVELS'] : ['REGENT TRAVELS']).map((word) => { // each line as wide as the page, set tight like every headline here
      x.font = `900 1000px ${font}`; let at = 0; const marks = [...word].map((letter) => { const m = x.measureText(letter), left = at; at += m.width - 35; return { letter, left, m }; }), first = marks[0].m.actualBoundingBoxLeft, last = marks.at(-1)!, end = last.left + last.m.actualBoundingBoxRight;
      return { marks, first, k: W / (end + first) };
    });
    const cap = 0.7, gap = 0.1, tall = rows.reduce((sum, { k }) => sum + k * 1000 * cap, 0) + (rows.length - 1) * gap * rows[0].k * 1000; sheet.height = Math.ceil(tall);
    x.fillStyle = '#000'; x.fillRect(0, 0, W, sheet.height); let foot = 0;
    for (const { marks, first, k } of rows) {
      foot += k * 1000 * cap; x.font = `900 ${k * 1000}px ${font}`;
      marks.forEach(({ letter, left }, i) => { // red is the letter, green its turn, over the whole column
        x.globalCompositeOperation = 'lighter'; x.fillStyle = '#f00'; x.fillText(letter, (left + first) * k, foot);
        if (!upright) { x.fillStyle = `rgb(0,${Math.round(255 * i / (marks.length - 1))},0)`; const between = (j: number) => { const a = marks[j], b = marks[j + 1]; return Math.round(((a.left + a.m.actualBoundingBoxRight + b.left - b.m.actualBoundingBoxLeft) / 2 + first) * k); }, from = i ? between(i - 1) : 0, to = i < marks.length - 1 ? between(i) : W; x.fillRect(from, 0, to - from, sheet.height); }
      });
      foot += gap * rows[0].k * 1000;
    }
    gl.activeTexture(gl.TEXTURE3); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    const high = sheet.height / dpr / h; gl.useProgram(prog); gl.uniform4f(u.uWord, edge / h, high, wide / h, upright ? 0 : 1); return high;
  };
  const draw = (now: Evening, flight: Flight | undefined, time: number) => {
    const asp = canvas.width / canvas.height, dark = flight && !now.above ? flight.dark : 0;
    const fly = () => { gl.bindVertexArray(paper); gl.drawArrays(gl.TRIANGLES, 0, PLANE.length / 3); };
    if (flight) {
      const unit = (v: number[]) => { const l = Math.hypot(...v); return v.map((q) => q / l); }, cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const nose = unit(flight.nose), wing = unit(cross(flight.roof, nose)), roof = cross(nose, wing);
      gl.useProgram(craft); gl.uniformMatrix3fv(c.uTurn, false, [...wing, ...roof, ...nose]); gl.uniform3f(c.uAt, ...flight.at); gl.uniform1f(c.uAsp, asp); gl.uniform1f(c.uLate, now.above); gl.uniform1f(c.uFog, 0);
      if (dark > 0) { gl.bindFramebuffer(gl.FRAMEBUFFER, under); gl.viewport(0, 0, CAST, CAST); gl.clear(gl.COLOR_BUFFER_BIT); fly(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
      gl.uniform1f(c.uFog, flight.fog);
    }
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(prog);
    gl.uniform2f(u.uRes, canvas.width, canvas.height); gl.uniform2f(u.uDrop, ...(flight?.drop ?? [0, 0] as [number, number])); gl.uniform1f(u.uTime, time); gl.uniform1f(u.uLine, now.line); gl.uniform1f(u.uShade, now.shade); gl.uniform1f(u.uRise, now.rise);
    gl.uniform1f(u.uAbove, now.above); gl.uniform1f(u.uCloud, now.cloud); gl.uniform1f(u.uTravel, now.travel); gl.uniform1f(u.uPart, now.part); gl.uniform1f(u.uFar, now.far); gl.uniform1f(u.uDark, dark);
    gl.bindVertexArray(screen); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (flight && flight.fog < 1) { gl.useProgram(craft); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); fly(); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); }
  };
  const bad = (e: Event) => { e.preventDefault(); lost(); };
  canvas.addEventListener('webglcontextlost', bad);
  return { size, draw, stop: () => { canvas.removeEventListener('webglcontextlost', bad); gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
}
