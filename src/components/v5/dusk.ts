// The view from the footer's cabin window (Dusk.tsx): clouds close over the beach, and we come out above them into a late sun (Pexels 41062415), with a paper plane
// flying alongside. One WebGL canvas; over the beach it is clear.
import { PLANE } from './plane';

const vert = '#version 300 es\nin vec2 a; void main() { gl_Position = vec4(a, 0, 1); }';
const frag = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime, uLine, uAbove, uCloud, uTravel, uPart, uFar;
uniform sampler2D uSky, uGrain;
out vec4 o;
const float LINE = 0.576, TALL = 0.6666; // where the horizon lies in the photo, and the photo's height for its width
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); return texture(uGrain, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 128.0).r; }
float puff(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= 0.5; } return v; }

void main() {
  float asp = uRes.x / uRes.y; vec2 p = vec2(gl_FragCoord.x / uRes.y, 1.0 - gl_FragCoord.y / uRes.y), mid = vec2(asp / 2.0, uLine); vec4 c = vec4(0);
  if (uAbove > 0.5) {
    float up = uLine - p.y, wide = max(asp, 1.62) * uFar, high = wide * TALL, d = max(-up, 0.0), x = (p.x - mid.x) / wide;
    // the clouds near us are drawn out a little where the screen is taller than the photo, and all of them breathe
    float room = (1.0 - LINE) * high, far = d / room, v = LINE - max(up, 0.0) / high + (1.0 - LINE) * min(far / (1.0 + max(0.0, 1.0 - room / (1.02 - uLine)) * far), 0.998);
    vec2 stir = vec2(noise(p * 2.6 + vec2(uTime * 0.05, 3.0)) - 0.5, noise(p * 3.1 + vec2(7.0, uTime * 0.04)) - 0.5) * 0.006 * smoothstep(0.03, 0.4, d), at = vec2(x + 0.4875 + 0.004 * sin(uTime * 0.05), v) + stir;
    vec3 s = texture(uSky, at).rgb;
    float sun = length(vec2(x, (up - 0.03 * wide) / wide)); s += vec3(1.0, 0.62, 0.22) * (0.16 + 0.03 * sin(uTime * 0.6)) * exp(-sun * 11.0);
    c = vec4(s, 1.0);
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
  c.rgb += (noise(gl_FragCoord.xy * 0.73 + fract(uTime) * 61.0) - 0.5) / 160.0 * c.a; // no bands in the sky
  o = vec4(clamp(c.rgb, 0.0, 1.0), c.a);
}`;
// The plane, turned and placed by hand: uAt is its place in screen heights and its size.
const planeVert = `#version 300 es
in vec3 a; uniform mat3 uTurn; uniform vec3 uAt; uniform float uAsp; out vec3 vP;
void main() { vec3 q = uTurn * a; vP = q; float near = 1.0 / (1.0 - q.z * 0.35); vec2 s = uAt.xy + vec2(q.x, -q.y) * uAt.z * near; gl_Position = vec4(s.x / uAsp * 2.0 - 1.0, 1.0 - s.y * 2.0, -q.z * 0.5, 1.0); }`;
const planeFrag = `#version 300 es
precision highp float; in vec3 vP; uniform float uFog; out vec4 o;
void main() {
  vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); if (n.z < 0.0) n = -n;
  float d = max(dot(n, vec3(-0.941, 0.314, -0.125)), 0.0);
  vec3 c = vec3(0.7, 0.68, 0.69) + vec3(0.6, 0.45, 0.24) * d + vec3(0.13, 0.12, 0.1) * n.y;
  float a = 1.0 - uFog; o = vec4(min(c, 1.0) * a, a);
}`;

const NAMES = ['uRes', 'uTime', 'uLine', 'uAbove', 'uCloud', 'uTravel', 'uPart', 'uFar', 'uSky', 'uGrain'] as const, PARTS = ['uTurn', 'uAt', 'uAsp', 'uFog'] as const;
/** line: the horizon, in screen heights; above: 1 once we are over the clouds; cloud: how much of them is before us, travel: how far we have come through them, part: they open from the top. */
export type Evening = { line: number; above: number; cloud: number; travel: number; part: number; far: number };
/** The plane: its place and size in screen heights, where its nose and roof point (x right, y up, z to us). */
export type Flight = { at: [number, number, number]; nose: number[]; roof: number[]; fog: number };

export async function evening(canvas: HTMLCanvasElement, lost: () => void) {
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
  gl.useProgram(prog); gl.uniform1i(u.uSky, 0); gl.uniform1i(u.uGrain, 1); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const size = (w: number, h: number) => { const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(3.4e6 / (w * h))); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); };
  const draw = (now: Evening, flight: Flight | undefined, time: number) => {
    const asp = canvas.width / canvas.height;
    if (flight) {
      const unit = (v: number[]) => { const l = Math.hypot(...v); return v.map((q) => q / l); }, cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const nose = unit(flight.nose), wing = unit(cross(flight.roof, nose)), roof = cross(nose, wing);
      gl.useProgram(craft); gl.uniformMatrix3fv(c.uTurn, false, [...wing, ...roof, ...nose]); gl.uniform3f(c.uAt, ...flight.at); gl.uniform1f(c.uAsp, asp); gl.uniform1f(c.uFog, flight.fog);
    }
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(prog);
    gl.uniform2f(u.uRes, canvas.width, canvas.height); gl.uniform1f(u.uTime, time); gl.uniform1f(u.uLine, now.line);
    gl.uniform1f(u.uAbove, now.above); gl.uniform1f(u.uCloud, now.cloud); gl.uniform1f(u.uTravel, now.travel); gl.uniform1f(u.uPart, now.part); gl.uniform1f(u.uFar, now.far);
    gl.bindVertexArray(screen); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (flight && flight.fog < 1) { gl.useProgram(craft); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.bindVertexArray(paper); gl.drawArrays(gl.TRIANGLES, 0, PLANE.length / 3); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); }
  };
  const bad = (e: Event) => { e.preventDefault(); lost(); };
  canvas.addEventListener('webglcontextlost', bad);
  return { size, draw, stop: () => { canvas.removeEventListener('webglcontextlost', bad); gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
}
