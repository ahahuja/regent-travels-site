// The view from the footer's cabin window (Dusk.tsx): clouds close over the beach as we climb, three banks of them (Pexels 41062415). One WebGL canvas, clear where there is no cloud.
const vert = '#version 300 es\nin vec2 a; void main() { gl_Position = vec4(a, 0, 1); }';
const frag = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime, uCloud, uTravel; uniform sampler2D uPhoto, uGrain;
out vec4 o;
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); return texture(uGrain, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 128.0).r; }
float puff(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= 0.5; } return v; }
void main() {
  if (uCloud <= 0.0) { o = vec4(0); return; }
  vec2 q = vec2(gl_FragCoord.x / uRes.y, 1.0 - gl_FragCoord.y / uRes.y) - vec2(uRes.x / uRes.y / 2.0, 0.5); float thick = 0.0, glow = 0.0;
  for (int i = 0; i < 3; i++) { // one behind the other, and we rise through them
    float k = fract(uTravel + float(i) / 3.0), w = sin(3.1416 * k); vec2 r = q * mix(0.8, 3.8, k) + vec2(3.7, 9.1) * float(i + 1) + vec2(uTime * 0.02, 0.0);
    vec3 real = texture(uPhoto, vec2(0.21 + 0.37 * float(i) + uTime * 0.0015, 0.474) + q * vec2(1.0, 3.29) * mix(0.09, 0.24, k)).rgb; thick += w * puff(r); glow += w * dot(real, vec3(0.333));
  }
  float a = smoothstep(1.02 - uCloud, 1.32 - uCloud, thick * 0.52 + 0.22), lit = clamp((glow / 1.73 - 0.36) * 2.7, 0.0, 1.0);
  o = vec4(mix(vec3(0.8, 0.86, 0.925), vec3(1.0, 0.992, 0.975), lit) * a, a);
}`;

const NAMES = ['uRes', 'uTime', 'uCloud', 'uTravel', 'uPhoto', 'uGrain'] as const;
/** cloud: how much of them is before us; travel: how far we have come through them. */
export type Evening = { cloud: number; travel: number };

export async function evening(canvas: HTMLCanvasElement, lost: () => void) {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) throw new Error('no graphics card');
  const later = gl.getExtension('KHR_parallel_shader_compile'), prog = gl.createProgram()!;
  [vert, frag].forEach((src, i) => { const sh = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER)!; gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh); });
  gl.bindAttribLocation(prog, 0, 'a'); gl.linkProgram(prog);
  const fetched = fetch('/v5/sea/clouds.webp').then(async (res) => {
    if (!res.ok) throw new Error('clouds');
    return createImageBitmap(await res.blob(), { colorSpaceConversion: 'none' });
  });
  if (later) while (!gl.getProgramParameter(prog, later.COMPLETION_STATUS_KHR)) await new Promise((done) => setTimeout(done, 30));
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'shader');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(NAMES.map((n) => [n, gl.getUniformLocation(prog, n)])) as Record<(typeof NAMES)[number], WebGLUniformLocation | null>;
  const texture = (unit: number, wrap: number, min: number) => {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap], [gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  };
  const photo = await fetched; let seed = 7; const dice = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  texture(0, gl.MIRRORED_REPEAT, gl.LINEAR_MIPMAP_LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo); gl.generateMipmap(gl.TEXTURE_2D); photo.close();
  texture(1, gl.REPEAT, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 128, 128, 0, gl.RED, gl.UNSIGNED_BYTE, Uint8Array.from({ length: 128 * 128 }, () => dice() * 256));
  gl.useProgram(prog); gl.uniform1i(u.uPhoto, 0); gl.uniform1i(u.uGrain, 1);

  const size = (w: number, h: number) => { const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(3.4e6 / (w * h))); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); };
  const draw = (now: Evening, time: number) => {
    gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(u.uRes, canvas.width, canvas.height); gl.uniform1f(u.uTime, time); gl.uniform1f(u.uCloud, now.cloud); gl.uniform1f(u.uTravel, now.travel);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const bad = (e: Event) => { e.preventDefault(); lost(); };
  canvas.addEventListener('webglcontextlost', bad);
  return { size, draw, stop: () => { canvas.removeEventListener('webglcontextlost', bad); gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
}
