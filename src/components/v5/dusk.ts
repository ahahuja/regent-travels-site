// The evening of the footer (Dusk.tsx): a sunset over open sea (Pexels 15991147, its own small sun painted out) with a sun that sets, REGENT TRAVELS
// standing on the horizon and lying broken on the water, with the water darkening under the links. One WebGL picture; above the beach it is clear until the water turns gold.
const vert = '#version 300 es\nin vec2 a; void main() { gl_Position = vec4(a, 0, 1); }';
const frag = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime, uLine, uCover, uSunY, uSunR, uShade, uRise; uniform vec4 uWord; // uWord: left, height, width, 1 for letters that come one by one
uniform sampler2D uSky, uSwell, uGrain, uName;
out vec4 o;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

// The name at a height above the line, in screen heights. It comes up from behind the horizon.
float name(vec2 at) {
  vec2 q = vec2((at.x - uWord.x) / uWord.z, 0.98 - at.y / uWord.y); if (q.x < 0.0 || q.x > 1.0 || uRise <= 0.0) return 0.0;
  float turn = texture(uName, vec2(q.x, 0.5)).g * uWord.w, k = clamp(uRise * 1.7 - turn * 0.7, 0.0, 1.0); k = 1.0 - pow(1.0 - k, 3.0);
  q.y -= (1.0 - k) * 1.04; return q.y < 0.0 || q.y > 1.0 ? 0.0 : texture(uName, q).r;
}
void main() {
  float asp = uRes.x / uRes.y; vec2 p = vec2(gl_FragCoord.x / uRes.y, 1.0 - gl_FragCoord.y / uRes.y), mid = vec2(asp / 2.0, uLine);
  float up = uLine - p.y, wide = max(asp, 1.62), soft = 1.4 / uRes.y; // up: how far above the line
  vec2 sun = vec2(p.x - mid.x, up - uSunY);
  vec3 c; float alpha = 1.0;
  if (up > 0.0) {
    c = texture(uSky, vec2((p.x - mid.x) / wide + 0.5 + 0.004 * sin(uTime * 0.05), 1.0 - up / (wide * 0.4108))).rgb;
    float d = length(sun);
    c += vec3(1.0, 0.59, 0.235) * 0.3 * exp(-max(d - uSunR, 0.0) / (uSunR * 1.3));
    c = mix(c, mix(vec3(1.0, 0.985, 0.88), vec3(1.0, 0.86, 0.56), clamp(0.5 - sun.y / uSunR * 0.5, 0.0, 1.0)), smoothstep(uSunR + soft, uSunR - soft, d));
    float m = name(vec2(p.x, up)), rim = m * (1.0 - name(vec2(p.x, up + 0.0028)));
    c = mix(c, mix(vec3(0.078, 0.11, 0.204), vec3(0.16, 0.133, 0.18), clamp(1.0 - up / uWord.y, 0.0, 1.0)), m);
    c = mix(c, vec3(1.0, 0.78, 0.47), rim * 0.75);
  } else {
    float d = -up, tall = max(wide * 0.3596, 1.02 - uLine), v = d / tall, far = d + 0.05;
    // the swell: the picture is pushed about by two sets of waves that roll towards us, and drifts and starts over in turns
    vec2 lay = vec2((p.x - mid.x) / far * 0.12, 0.1 / far);
    vec3 a = texture(uGrain, lay * 1.3 + vec2(uTime * 0.008, uTime * 0.021)).rgb - 0.5, b = texture(uGrain, lay * vec2(2.3, 2.9) + vec2(-uTime * 0.012, uTime * 0.034)).rgb - 0.5;
    vec2 push = vec2(a.b * 0.05 + b.b * 0.03, a.g * 0.02 + b.b * 0.05) * smoothstep(0.0, 0.5, d) * 0.9; vec3 w = vec3(0);
    for (int i = 0; i < 2; i++) { float k = fract(uTime * 0.11 + float(i) * 0.5); w += texture(uSwell, vec2((p.x - mid.x) / wide + 0.5, v) + push + vec2(0, (k - 0.5) * -0.045 * min(v * 2.0, 1.0))).rgb * (1.0 - abs(k * 2.0 - 1.0)); }
    float L = dot(w, vec3(0.33));
    c = w;
    // the sun's road
    float road = exp(-pow((p.x - mid.x + push.x * 0.5) / (uSunR * (0.8 + v * 1.5)), 2.0)) * clamp(L * 2.4 - 0.35 + 0.5 * exp(-d * 60.0), 0.0, 1.0) * (1.0 - 0.5 * min(v, 1.0));
    c = c * (1.0 - road * 0.7) + vec3(1.0, 0.804, 0.47) * road * 0.95;
    // the name again, broken by the waves
    float bent = d / 1.35, shake = 0.35 + smoothstep(0.0, 0.2, d) * 1.6, m = name(vec2(p.x + (b.b * 0.05 + a.b * 0.03) * shake, max(bent + b.g * 0.03 * shake, 0.0))) * clamp(1.0 - bent / uWord.y / 1.02, 0.0, 1.0);
    c = mix(c, vec3(0.11, 0.105, 0.17), m * 0.72 * (0.75 + 0.5 * clamp(0.6 - L, 0.0, 1.0)));
    alpha = 1.0 - smoothstep(uCover - 0.5, uCover, d + a.b * 0.25);
  }
  // darker behind the bar, and in the water behind the links
  c *= 1.0 - 0.42 * (1.0 - smoothstep(0.0, 0.21, p.y));
  c = mix(c, vec3(0.09, 0.035, 0.035), 0.8 * uShade * smoothstep(0.02, 0.24, -up));
  c += (hash(gl_FragCoord.xy * 0.017 + fract(uTime)) - 0.5) / 160.0; // no bands in the sky
  o = vec4(clamp(c, 0.0, 1.0) * alpha, alpha);
}`;

const NAMES = ['uRes', 'uTime', 'uLine', 'uCover', 'uSunY', 'uSunR', 'uShade', 'uRise', 'uWord', 'uSky', 'uSwell', 'uGrain', 'uName'] as const;
/** line: the horizon, sunY: the sun's height above it, sunR: its size, all in screen heights. The rest runs from 0 to 1. */
export type Evening = { line: number; cover: number; sunY: number; sunR: number; shade: number; rise: number };

export async function evening(canvas: HTMLCanvasElement, font: string, lost: () => void) {
  const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) throw new Error('no graphics card');
  const later = gl.getExtension('KHR_parallel_shader_compile'), prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) { const sh = gl.createShader(type)!; gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh); }
  gl.bindAttribLocation(prog, 0, 'a'); gl.linkProgram(prog);
  const fetched = Promise.all(['sunset', 'swell', 'sand'].map(async (name) => {
    const res = await fetch(`/v5/sea/${name}.webp`); if (!res.ok) throw new Error(name);
    return createImageBitmap(await res.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  }));
  if (later) while (!gl.getProgramParameter(prog, later.COMPLETION_STATUS_KHR)) await new Promise((done) => setTimeout(done, 30));
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'shader');
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(NAMES.map((n) => [n, gl.getUniformLocation(prog, n)])) as Record<(typeof NAMES)[number], WebGLUniformLocation | null>;
  const texture = (unit: number, x: number, y: number, src?: ImageBitmap) => {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, x], [gl.TEXTURE_WRAP_T, y], [gl.TEXTURE_MIN_FILTER, unit === 1 || unit === 2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    if (src) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (unit) gl.generateMipmap(gl.TEXTURE_2D); src.close(); }
  };
  const [sky, swell, grain] = await fetched;
  texture(0, gl.MIRRORED_REPEAT, gl.CLAMP_TO_EDGE, sky); texture(1, gl.MIRRORED_REPEAT, gl.MIRRORED_REPEAT, swell); texture(2, gl.REPEAT, gl.REPEAT, grain); texture(3, gl.CLAMP_TO_EDGE, gl.CLAMP_TO_EDGE);
  gl.uniform1i(u.uSky, 0); gl.uniform1i(u.uSwell, 1); gl.uniform1i(u.uGrain, 2); gl.uniform1i(u.uName, 3);

  /** Fits the picture and the name to the screen; gives back how tall the name stands, in screen heights. */
  const size = (w: number, h: number, edge: number) => {
    const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(3.4e6 / (w * h))); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); gl.viewport(0, 0, canvas.width, canvas.height);
    const upright = w / h <= 0.8, wide = w - 2 * edge, W = Math.round(wide * dpr), c = document.createElement('canvas'), x = c.getContext('2d')!; c.width = W;
    const rows = (upright ? ['REGENT', 'TRAVELS'] : ['REGENT TRAVELS']).map((word) => { // each line as wide as the page, set tight like every headline here
      x.font = `900 1000px ${font}`; let at = 0; const marks = [...word].map((letter) => { const m = x.measureText(letter), left = at; at += m.width - 35; return { letter, left, m }; }), first = marks[0].m.actualBoundingBoxLeft, last = marks.at(-1)!, end = last.left + last.m.actualBoundingBoxRight;
      return { marks, first, k: W / (end + first) };
    });
    const cap = 0.7, gap = 0.1, tall = rows.reduce((sum, { k }) => sum + k * 1000 * cap, 0) + (rows.length - 1) * gap * rows[0].k * 1000; c.height = Math.ceil(tall);
    x.fillStyle = '#000'; x.fillRect(0, 0, W, c.height); let foot = 0;
    for (const { marks, first, k } of rows) {
      foot += k * 1000 * cap; x.font = `900 ${k * 1000}px ${font}`;
      marks.forEach(({ letter, left }, i) => { // red is the letter, green its turn, over the whole column
        x.globalCompositeOperation = 'lighter'; x.fillStyle = '#f00'; x.fillText(letter, (left + first) * k, foot);
        if (!upright) { x.fillStyle = `rgb(0,${Math.round(255 * i / (marks.length - 1))},0)`; const between = (j: number) => { const a = marks[j], b = marks[j + 1]; return Math.round(((a.left + a.m.actualBoundingBoxRight + b.left - b.m.actualBoundingBoxLeft) / 2 + first) * k); }, from = i ? between(i - 1) : 0, to = i < marks.length - 1 ? between(i) : W; x.fillRect(from, 0, to - from, c.height); }
      });
      foot += gap * rows[0].k * 1000;
    }
    gl.activeTexture(gl.TEXTURE3); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    const high = c.height / dpr / h; gl.uniform4f(u.uWord, edge / h, high, wide / h, upright ? 0 : 1); return high;
  };
  const draw = (now: Evening, time: number) => {
    gl.uniform2f(u.uRes, canvas.width, canvas.height); gl.uniform1f(u.uTime, time); gl.uniform1f(u.uLine, now.line); gl.uniform1f(u.uCover, now.cover); gl.uniform1f(u.uSunY, now.sunY); gl.uniform1f(u.uSunR, now.sunR); gl.uniform1f(u.uShade, now.shade); gl.uniform1f(u.uRise, now.rise);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const bad = (e: Event) => { e.preventDefault(); lost(); };
  canvas.addEventListener('webglcontextlost', bad);
  return { size, draw, stop: () => { canvas.removeEventListener('webglcontextlost', bad); gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
}
