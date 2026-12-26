// One sheet of paper (three.js): a folded letter that opens into a pop-up map, folds into a plane and flies out over a real coast.
// The sheet was cut along all its creases beforehand (how.py), and every corner knows which folds it takes part in,
// so the shader only has to turn the paper around each crease in order. How.tsx has the words and the timing.
import * as THREE from 'three';
import { NIB, PEN } from './pen';
import { HOLE, PASS } from './steps';

/** Everything that moves with the scroll, from 0 to 1. */
export type Now = {
  ink: number; // how much of the wish is written
  open: number; view: number; // the letter opens; the camera goes from above the letter to in front of the map
  rise: number; route: number; flat: number; // the map stands up, the route is drawn, and at the end it is only ink
  smooth: number; nose: number; sides: number; wings: number; // the folds of the plane
  fly: number; cloud: number; land: number; away: number; // the flight, the cloud on the way and the coast behind it
};

const W = 9.2, H = 6.2; // the open sheet
const WISH = ['Somewhere warm,', 'with the kids,', 'mountains one day', 'and the sea the next.', 'And no rushing'];
const PAGE = [1150, 1550], SIZE = 146, LEAD = 1.32; // the letter's own pixels

const FOLD = `
  uniform float uOpen, uRise, uFlat, uSmooth, uNose, uSides, uWings; uniform mat4 uPose;
  in vec3 position; in vec4 about; // kind (0 sheet, 1 map, 2 route, 3 window), folds, open sky, turn to appear
  out vec3 vP, vFlat; out vec4 vAbout, vBend;
  float tri(float u) { return abs(mod(u, 2.0) - 1.0); }
  vec3 turn(vec3 p, float a, float by) { // around a crease that starts at the nose
    vec2 d = vec2(-cos(a), sin(a)), n = vec2(sin(a), cos(a)), q = p.xy - vec2(${W / 2}, 0.0); float along = dot(q, d), out_ = dot(q, n);
    return vec3(vec2(${W / 2}, 0.0) + d * along + n * (out_ * cos(by) - p.z * sin(by)), out_ * sin(by) + p.z * cos(by));
  }
  vec3 paper() {
    vec3 p = position / 3000.0; int kind = int(about.x + 0.5), f = int(about.y + 0.5);
    vBend = vec4(0.0); vFlat = p; vAbout = vec4(about.x, about.y, about.zw / 255.0);
    float x = clamp((uRise * 1.6 - vAbout.w) / 0.42, 0.0, 1.0) - 1.0, up = max(1.0 + 1.9 * x * x * x + 0.9 * x * x, 0.0), crisp = mix(0.3, 1.0, uOpen) * (1.0 - uSmooth);
    if (kind == 0 || kind == 2) p.z = p.z * mix(1.0, 0.1, uFlat) + crisp * (0.01 + 0.22 * tri((p.x / ${W} + 0.5) * 4.0) + 0.06 * tri((p.y / ${H} + 0.5) * 2.0));
    else { p.z = 0.1 + (p.z - 0.1) * up; vAbout.w = up < 0.02 ? 2.0 : 0.0; }
    float s = (f & 8) > 0 ? -1.0 : 1.0; p.y *= s;
    if ((f & 1) > 0) p = turn(p, ${Math.PI / 4}, uNose * 3.09);
    if ((f & 2) > 0) p = turn(p, ${Math.PI / 8}, uSides * 3.07);
    if ((f & 4) > 0) p = turn(p, 0.0995, uWings * 1.62);
    p = turn(p, 0.0, uWings * -1.43);
    p.y *= s;
    if (p.x < 0.0 && uOpen < 1.0) { // the left half lies over the right one, and turns like a page
      float hinge = crisp * (0.23 + 0.06 * tri((p.y / ${H} + 0.5) * 2.0)), far = -p.x / ${W / 2}, by = 3.1416 * (1.0 - uOpen) - 0.55 * sin(3.1416 * uOpen) * far, bow = 0.55 * sin(3.1416 * uOpen) * far;
      vBend = vec4(mat3(uPose) * vec3(sin(by) + bow * cos(by), 0.0, cos(by) - bow * sin(by)), kind == 0 ? clamp(uOpen * 12.0, 0.0, 1.0) * clamp((1.0 - uOpen) * 6.0, 0.0, 1.0) : 0.0); // the curve of the page, so it is shaded round
      p = vec3(p.x * cos(by) + (p.z - hinge) * sin(by), p.y, -p.x * sin(by) + (p.z - hinge) * cos(by) + hinge + 0.03 * far * (1.0 - uOpen));
    }
    p.z += 0.03 + 0.05 * uSmooth; vec4 w = uPose * vec4(p, 1.0); vP = w.xyz; return w.xyz;
  }`;

const LIGHT = `
  uniform sampler2DShadow uShade; uniform mat4 uSunView; uniform vec3 uSun; uniform vec2 uPower; uniform float uGain;
  float lit(vec3 at) {
    vec4 s = uSunView * vec4(at, 1.0); vec2 c = abs(s.xy - 0.5); float sum = 0.0;
    for (int i = 0; i < 16; i++) { float a = float(i) * 2.4, r = sqrt(float(i) + 0.5) * 0.00062; sum += texture(uShade, vec3(s.xy + r * vec2(cos(a), sin(a)), s.z - 0.0005)); }
    return mix(sum / 16.0, 1.0, smoothstep(0.46, 0.5, max(c.x, c.y)));
  }
  vec3 shown(vec3 c) { vec3 v = pow(max(c, 0.0), vec3(0.4545)) * uGain; return mix(v, 0.93 + 0.07 * (1.0 - exp((0.93 - v) / 0.07)), step(0.93, v)); }`;

/** Kind of random, the same every time. */
const random = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

export function folder(canvas: HTMLCanvasElement, air: HTMLCanvasElement, hand: string, ready: () => void, lost: () => void) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); // throws where there is no graphics card
  gl.outputColorSpace = THREE.LinearSRGBColorSpace; // the photo goes through untouched
  gl.autoClear = false;
  const eye = new THREE.PerspectiveCamera(), sun = new THREE.OrthographicCamera(), MAP = 2048;
  const shade = new THREE.WebGLRenderTarget(MAP, MAP), depth = new THREE.DepthTexture(MAP, MAP, THREE.UnsignedIntType);
  depth.compareFunction = THREE.LessEqualCompare; depth.minFilter = depth.magFilter = THREE.LinearFilter; shade.depthTexture = depth;

  const page = Object.assign(document.createElement('canvas'), { width: PAGE[0], height: PAGE[1] }), ink = page.getContext('2d')!;
  const written = new THREE.CanvasTexture(page); written.generateMipmaps = true; written.minFilter = THREE.LinearMipmapLinearFilter; written.anisotropy = 8;
  const dice = random(7), grain = new THREE.DataTexture(Uint8Array.from({ length: 128 * 128 * 4 }, () => dice() * 256), 128, 128);
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.minFilter = grain.magFilter = THREE.LinearFilter; grain.needsUpdate = true;

  const u = {
    uOpen: { value: 0 }, uRise: { value: 0 }, uFlat: { value: 0 }, uSmooth: { value: 0 }, uNose: { value: 0 }, uSides: { value: 0 }, uWings: { value: 0 }, uRoute: { value: 0 }, uPose: { value: new THREE.Matrix4() },
    uShade: { value: depth }, uSunView: { value: new THREE.Matrix4() }, uSun: { value: new THREE.Vector3() }, uPower: { value: new THREE.Vector2() }, uGain: { value: 1 }, uInk: { value: written },
    uCloud: { value: 0 }, uLand: { value: 0 }, uTravel: { value: 0 }, uTime: { value: 0 }, uPhoto: { value: null as THREE.Texture | null }, uWater: { value: null as THREE.Texture | null }, uGrain: { value: grain },
    uFrame: { value: new THREE.Vector4(1, 1, 0, 0) }, uWide: { value: 1 }, uTall: { value: 0 }, uDrop: { value: new THREE.Vector4() }, uVeil: { value: 0 },
  };
  const make = (vertexShader: string, fragmentShader: string, more: THREE.ShaderMaterialParameters = {}) => new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u, side: THREE.DoubleSide, ...more,
    vertexShader: `precision highp float; precision highp int; uniform mat4 projectionMatrix, viewMatrix, modelMatrix; ${vertexShader}`,
    fragmentShader: `precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow; ${fragmentShader}`,
  });
  const SKIP = 'if (vAbout.x > 1.5 && vAbout.x < 2.5 ? vAbout.w > uRoute * 1.01 - 0.005 : vAbout.w > 1.0) discard;';
  const look = make(`${FOLD} void main() { gl_Position = projectionMatrix * viewMatrix * vec4(paper(), 1.0); }`, `
    ${LIGHT} uniform float uRise, uRoute; uniform sampler2D uInk; in vec3 vP, vFlat; in vec4 vAbout, vBend; out vec4 color;
    void main() {
      ${SKIP}
      vec3 to = normalize(cameraPosition_ - vP), n = normalize(cross(dFdx(vP), dFdy(vP))); if (dot(n, to) < 0.0) n = -n;
      if (vBend.w > 0.0) { vec3 b = normalize(vBend.xyz); n = normalize(mix(n, dot(b, n) < 0.0 ? -b : b, vBend.w)); }
      float kind = vAbout.x, open = mix(1.0, vAbout.z, clamp(uRise * 1.3, 0.0, 1.0)); open += (1.0 - open) * 0.3; // light also comes back from the paper around it
      vec3 paint = kind < 1.5 ? vec3(0.93, 0.912, 0.875) : kind < 2.5 ? vec3(0.78, 0.12, 0.035) : vec3(0.42, 0.38, 0.33);
      if (kind < 0.5 && vFlat.x < 0.0 && !gl_FrontFacing) paint = mix(paint, vec3(0.004, 0.02, 0.066), texture(uInk, vec2(-vFlat.x / ${W / 2}, vFlat.y / ${H} + 0.5)).a);
      float d = dot(n, uSun), through = kind < 1.5 ? max(-d, 0.0) * 0.16 : 0.0;
      vec3 l = uPower.x * open * mix(vec3(0.94, 0.95, 1.0), vec3(1.0, 0.98, 0.94), 0.5 - 0.5 * n.z) + uPower.y * vec3(1.0, 0.965, 0.9) * (max(d, 0.0) * lit(vP + n * 0.02) + through);
      color = vec4(shown(paint * l), 1.0);
    }`.replace('LIGHT_', '').replace('uniform float uRise', 'uniform vec3 cameraPosition_; uniform float uRise'));
  const uEye = { value: eye.position }; look.uniforms = { ...u, cameraPosition_: uEye };
  const cast = make(`${FOLD} void main() { gl_Position = projectionMatrix * viewMatrix * vec4(paper(), 1.0); }`, `uniform float uRoute; in vec4 vAbout; out vec4 color; void main() { ${SKIP} color = vec4(1.0); }`);

  const solid = 'in vec3 position, normal; out vec3 vP, vN; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }';
  const table = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), make(solid, `${LIGHT} in vec3 vP, vN; out vec4 color;
    void main() { color = vec4(shown(vec3(0.905, 0.862, 0.80) * (uPower.x * vec3(0.94, 0.95, 1.0) + uPower.y * vec3(1.0, 0.965, 0.9) * uSun.z * lit(vP))), 1.0); }`));
  const metal = (paint: string) => make(solid, `${LIGHT} in vec3 vP, vN; out vec4 color;
    void main() { vec3 n = normalize(vN); float shine = pow(max(dot(n, normalize(uSun + vec3(0.0, -0.3, 0.9))), 0.0), 60.0); color = vec4(shown(vec3(${paint}) * (uPower.x + uPower.y * max(dot(n, uSun), 0.0) * lit(vP + n * 0.02)) + 0.35 * shine), 1.0); }`, { side: THREE.FrontSide });
  const lathe = (points: number[][]) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 40);
  const pen = new THREE.Group().add( // it stands on its tip
    new THREE.Mesh(lathe([[0.05, 0.42], [0.105, 0.56], [0.12, 1.1], [0.125, 2.4], [0.115, 3.9], [0.1, 4.05], [0, 4.09]]), metal('0.02, 0.05, 0.10')),
    new THREE.Mesh(lathe([[0, 0], [0.012, 0.02], [0.05, 0.42]]), metal('0.7, 0.45, 0.12')),
    new THREE.Mesh(lathe([[0.122, 1.5], [0.131, 1.51], [0.131, 1.6], [0.122, 1.61]]), metal('0.7, 0.45, 0.12')),
  );
  const shape = (corners: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(corners), 3)); return g; };
  const leaves = [[2.3, 8.6, 2.6, -50], [4.6, 8.9, 2.8, -75]].map(([x, y, z, deg]) => { // two palm leaves outside the picture, only there for their shadow
    const c: number[] = [], a = deg * Math.PI / 180;
    for (let i = 0; i < 26; i++) for (const s of [-1, 1]) {
      const t = i / 26, L = 1.7 * Math.sin(Math.PI * (t * 0.85 + 0.12)), d = a + s * 0.96, [px, py, pz] = [5 * t * Math.cos(a), 5 * t * Math.sin(a), -t * t], [nx, ny] = [-Math.sin(d) * 0.075, Math.cos(d) * 0.075];
      c.push(px - nx, py - ny, pz, px + nx, py + ny, pz, px + Math.cos(d) * L, py + Math.sin(d) * L, pz - 0.3);
    }
    const m = new THREE.Mesh(shape(c)); m.position.set(x, y, z);
    return m;
  });
  const plain = make('in vec3 position; void main() { gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }', 'out vec4 color; void main() { color = vec4(1.0); }');
  leaves.forEach((m) => { m.material = plain; });

  // The cloud and the coast cover the table, under the plane; a last wisp passes in front of it.
  const AIR = `
    uniform sampler2D uGrain; uniform float uCloud, uTravel, uTime, uWide;
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); return texture(uGrain, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 128.0).r; }
    float puff(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= 0.5; } return v; }
    vec4 air(vec2 at, float much) { // three banks, one behind the other, that we go through
      vec2 q = vec2((at.x - 0.5) * uWide, at.y - 0.5); float thick = 0.0, glow = 0.0;
      for (int i = 0; i < 3; i++) {
        float k = fract(uTravel + float(i) / 3.0), w = sin(3.1416 * k); vec2 p = q * mix(4.2, 0.9, k) + vec2(3.7, 9.1) * float(i + 1) + vec2(uTime * 0.02, 0.0);
        float d = puff(p); thick += w * d; glow += w * (d - puff(p + vec2(-0.16, 0.24)));
      }
      thick *= 0.52; float cover = smoothstep(1.02 - much, 1.32 - much, thick + 0.22);
      return vec4(mix(vec3(0.86, 0.905, 0.95), vec3(1.0, 0.992, 0.975), clamp(0.72 + glow * 1.7 - (thick - 0.45) * 0.5, 0.0, 1.0)), cover);
    }`;
  const over = 'in vec3 position; out vec2 vAt; void main() { vAt = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const quad = new THREE.PlaneGeometry(2, 2), veil = { depthTest: false, depthWrite: false, transparent: true };
  const sky = new THREE.Mesh(quad, make(over, `${AIR} uniform sampler2D uPhoto, uWater; uniform sampler2DShadow uShade; uniform vec4 uFrame, uDrop; uniform float uLand, uTall; in vec2 vAt; out vec4 color;
    void main() {
      vec4 cloud = air(vAt, uCloud); vec3 c = cloud.rgb; float a = cloud.a;
      if (uLand > 0.0 && a < 1.0) {
        vec2 uv = vAt * uFrame.xy + uFrame.zw; float wet = texture(uWater, uv).r; // the swell pulls at the water, the wind at the leaves
        vec2 p = uv * vec2(1.5, 1.0) * 22.0, pull = vec2(noise(p + vec2(uTime * 0.55, uTime * 0.2)) - 0.5, noise(p + vec2(9.0 - uTime * 0.3, uTime * 0.5)) - 0.5);
        vec2 q = uv * 60.0, wind = vec2(noise(q * 0.5 + uTime * 0.8) - 0.5, 0.0) * smoothstep(0.35, 0.65, noise(uv * 6.0 + uTime * 0.25));
        vec3 photo = texture(uPhoto, uv + mix(wind * 0.0016, pull * 0.0085, wet)).rgb;
        vec2 s = (vAt - uDrop.xy) * vec2(uWide, 1.0) * uDrop.z + 0.5; float dark = 0.0; // the plane's own shadow, far below it
        for (int i = 0; i < 20; i++) { float g = float(i) * 2.4, r = sqrt(float(i) + 0.5) * 0.0065; dark += 1.0 - texture(uShade, vec3(s + r * vec2(cos(g), sin(g)), 0.985)); }
        photo *= 1.0 - 0.42 * dark / 20.0 * uDrop.w;
        float foot = uTall > 0.5 ? smoothstep(0.62, 0.1, vAt.y) * 0.72 : smoothstep(0.78, 0.0, length(vec2(vAt.x * 1.05, vAt.y * 0.9))) * 0.72; // so the words and the bar can be read
        photo = mix(photo, vec3(0.012, 0.12, 0.19), max(foot, 0.42 * smoothstep(0.78, 1.0, vAt.y)));
        c = mix(photo, c, a); a = max(a, uLand);
      }
      color = vec4(c, a);
    }`, veil));
  const wisp = new THREE.Mesh(quad, make(over, `${AIR} uniform float uVeil; in vec2 vAt; out vec4 color; void main() { vec4 c = air(vAt * 0.8 + 0.37, uCloud * 0.8); color = vec4(c.rgb, c.a * uVeil); }`, veil));
  sky.frustumCulled = wisp.frustumCulled = false;
  const ground = new THREE.Scene().add(table), above = new THREE.Scene().add(sky), front = new THREE.Scene().add(wisp), things = new THREE.Scene().add(pen), shades = new THREE.Scene().add(...leaves);
  let sheet: THREE.Mesh | undefined, papers: THREE.Scene | undefined;

  // The wish, stroke by stroke, along the path of the pen.
  const strokes = WISH.flatMap((line, row) => PEN[line].map(([d]) => {
    const p = d.slice(1).split('L').map((q) => q.split(' ').map(Number)).map(([x, y]) => [150 + x * SIZE / 1000, 330 + row * SIZE * LEAD + y * SIZE / 1000]);
    return { p, l: p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])) };
  }));
  const LIFT = 26, all = strokes.reduce((n, s) => n + LIFT + s.l.reduce((a, b) => a + b, 0), 0), nib = new THREE.Vector3();
  let inked = -1;
  const write = (share: number) => {
    if (share === inked) return;
    inked = share;
    let left = share * all, at = strokes[0].p[0], up = 0;
    ink.globalCompositeOperation = 'source-over'; ink.clearRect(0, 0, PAGE[0], PAGE[1]);
    ink.lineWidth = NIB * SIZE / 1000; ink.lineCap = ink.lineJoin = 'round'; ink.beginPath();
    for (const { p, l } of strokes) {
      if (left <= 0) break;
      const hop = Math.min(left / LIFT, 1); up = Math.sin(hop * Math.PI);
      at = [at[0] + (p[0][0] - at[0]) * hop, at[1] + (p[0][1] - at[1]) * hop];
      left -= LIFT;
      if (left <= 0) break;
      ink.moveTo(p[0][0], p[0][1]);
      for (let i = 0; i < l.length && left > 0; i++) {
        const k = Math.min(left / l[i], 1); at = [p[i][0] + (p[i + 1][0] - p[i][0]) * k, p[i][1] + (p[i + 1][1] - p[i][1]) * k]; ink.lineTo(at[0], at[1]); left -= l[i];
      }
    }
    ink.stroke();
    ink.globalCompositeOperation = 'source-in'; ink.font = `400 ${SIZE}px ${hand}`; ink.lineWidth = SIZE * 0.012;
    ink.save(); ink.beginPath(); ink.rect(0, 0, PAGE[0], PAGE[1]); ink.fillStyle = words(); ink.fill(); ink.restore();
    written.needsUpdate = true;
    nib.set(at[0] / PAGE[0] * W / 2, (0.5 - at[1] / PAGE[1]) * H, 0.16 + 0.14 * up);
  };
  let pattern: CanvasPattern | undefined;
  const words = () => { // all of it, finished: the strokes let it through
    if (pattern) return pattern;
    const whole = Object.assign(document.createElement('canvas'), { width: PAGE[0], height: PAGE[1] }), c = whole.getContext('2d')!;
    c.font = `400 ${SIZE}px ${hand}`; c.lineWidth = SIZE * 0.026;
    WISH.forEach((line, row) => { c.fillText(line, 150, 330 + row * SIZE * LEAD); c.strokeText(line, 150, 330 + row * SIZE * LEAD); });
    return pattern = ink.createPattern(whole, 'no-repeat')!;
  };

  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), rad = Math.PI / 180;
  const towards = (from: THREE.Vector3, to: THREE.Vector3) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(from, to, v(0, 0, 1)));
  const mix = (a: number, b: number, k: number) => a + (b - a) * k, ease = (k: number) => k * k * (3 - 2 * k), clamp = THREE.MathUtils.clamp;
  // where the camera stands for the letter and for the map: on wide screens and on upright ones, with half the width it sees
  const VIEWS = { wide: [[v(-0.6, -6.2, 12.4), v(-0.6, -0.45, 0), 0.45], [v(-2.45, -11.6, 7.7), v(-2.45, -0.2, 0.85), 0.439]], tall: [[v(2.05, -6.4, 14), v(2.05, -2.0, 0), 0.215], [v(-0.35, -12.4, 9.2), v(-0.35, -2.35, 0), 0.25]] } as const;
  const lamp = (x: number, y: number) => v(0, 0, 1).applyEuler(new THREE.Euler(x * rad, y * rad, 0, 'ZYX')); // which way the sun stands
  const SUNS = [lamp(-38, -34), lamp(14, -54)], studio = towards(v(0, -9, 3.6), v(0, 0, 0)).invert();
  const nose = v(0.62, 0.5, -0.6).normalize(), roof = v(-0.42, 0.62, 0.66).addScaledVector(nose, -v(-0.42, 0.62, 0.66).dot(nose)).normalize(); // over the coast, in the camera's own space
  const TOP = v(-0.2, 0.3, 0.9), roofs = [roof, TOP.addScaledVector(nose, -TOP.dot(nose)).normalize()];
  const AIMS = roofs.map((up) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(nose, up.clone().cross(nose), up)));
  const last0 = v(PASS.nose[0], PASS.nose[1], PASS.nose[2]).normalize(), side = v(PASS.roof[0], PASS.roof[1], PASS.roof[2]).cross(last0).normalize(), PASSING = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(last0, side, last0.clone().cross(side)));
  const HIGH = lamp(30, 38).applyQuaternion(studio);

  let w = 1, h = 1, gone = false, last: Now | undefined, upright: boolean | undefined;
  const free = air.getContext('2d')!; // the plane alone, in front of the keyhole
  const draw = (now: Now, time = 0, out = false) => {
    last = now;
    if (!sheet || !papers) return;
    const tall = w / h <= 0.8, wide = w / h, k = now.view, [a, b] = tall ? VIEWS.tall : VIEWS.wide, fly = ease(now.fly);
    eye.position.lerpVectors(a[0], b[0], k); eye.position.z += Math.sin(k * Math.PI) * 0.8; eye.position.x += (tall ? 0.8 : 2.6) * ease(now.smooth); if (tall) { eye.position.y -= 4.4 * ease(now.smooth); eye.position.z += 3.4 * ease(now.smooth); }
    eye.quaternion.copy(towards(a[0], a[1])).slerp(towards(b[0], b[1]), k);
    const half = mix(a[2], b[2], k); // half the width of the view, one step ahead
    eye.fov = 2 * Math.atan(half / (tall ? wide : Math.min(wide, 16 / 9))) / rad; eye.aspect = wide; eye.near = 1; eye.far = 80 + 190 * now.away; eye.updateProjectionMatrix(); eye.updateMatrixWorld();

    for (const [name, value] of [['uOpen', now.open], ['uRise', now.rise], ['uFlat', now.flat], ['uSmooth', now.smooth], ['uNose', now.nose], ['uSides', now.sides], ['uWings', now.wings], ['uRoute', now.route]] as const) u[name].value = value;
    write(now.ink);

    // the sheet lies a little askew until it opens; as a plane it leaves the table for a place in front of the camera
    const lie = new THREE.Matrix4().makeTranslation(2.3 - 0.2 * (1 - now.open), 0.25 * (1 - now.open), 0).multiply(new THREE.Matrix4().makeRotationZ(-9 * rad * (1 - now.open))).multiply(new THREE.Matrix4().makeTranslation(-2.3, 0, 0));
    if (fly > 0) {
      const far = tall ? 27 : 30, half2 = Math.tan(eye.fov * rad / 2), drift = Math.min(now.land, 1);
      const spot = tall ? [0.0, 0.27] : [-0.045, 0.255], leave = now.away ** 2;
      const long = PASS.long[tall ? 'tall' : 'wide'], deep = mix(far, W / (2 * half2 * long), leave), calm = drift * (1 - leave); // away into the keyhole of the next section
      const goal = v((mix(spot[0], HOLE.x - 0.5 - 0.13 * long / wide, leave) + calm * 0.008 * Math.sin(time * 0.5)) * 2 * half2 * wide * deep, (mix(spot[1], 0.5 - HOLE.y, leave) + calm * 0.012 * Math.sin(time * 0.8)) * 2 * half2 * deep, -deep);
      const from = v(0.8, 0, 0.7).applyMatrix4(eye.matrixWorldInverse), turned = eye.quaternion.clone().invert();
      const swing = Math.sin(fly * Math.PI), at = from.lerp(goal, fly).add(v(tall ? 0.6 * swing : -2.4 * swing, -0.6 * swing, 0));
      const pose = turned.slerp(AIMS[tall ? 1 : 0].clone().slerp(PASSING, ease(now.away)), fly).multiply(new THREE.Quaternion().setFromAxisAngle(v(1, 0, 0), 0.45 * swing + calm * 0.05 * Math.sin(time * 0.65))).multiply(new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), -0.15 * swing + calm * 0.025 * Math.sin(time * 0.8 + 1)));
      u.uPose.value.copy(eye.matrixWorld).multiply(new THREE.Matrix4().compose(at, pose, v(1, 1, 1))).multiply(new THREE.Matrix4().makeTranslation(-0.8, 0, 0));
    } else {
      u.uPose.value.copy(lie); u.uPose.value.elements[14] += now.wings * 0.75; // the body hangs under the wings
    }

    const lift = 1 - now.open, tip = nib.clone(), back = ease(clamp((now.ink - 0.985) / 0.015, 0, 1)) , off = ease(clamp(now.open * 2.2, 0, 1));
    tip.applyMatrix4(lie).lerp(v(4.95 + 5 * off, -2.6 - 2 * off, 0.12), back); if (back > 0) tip.z += Math.sin(back * Math.PI) * 0.9;
    pen.visible = off < 1 && lift > 0; pen.position.copy(tip);
    pen.quaternion.setFromUnitVectors(v(0, 1, 0), v(0.52, 0.2, 0.62).normalize()).slerp(new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), v(0.206, 0.979, 0).normalize()), back);
    leaves.forEach((m, i) => { m.position.x = [2.3, 4.6][i] + now.open * 9; m.rotation.set(Math.sin(time * 0.9 + i) * 0.05, Math.sin(time * 0.7 + i * 2) * 0.04, Math.sin(time * 0.6 + i) * 0.03); });

    // the sun, and what stands in its way
    const to = u.uSun.value.copy(SUNS[0]).lerp(SUNS[1], k).lerp(HIGH.clone().applyQuaternion(eye.quaternion), fly).normalize(), zone = mix(8.4, 5.6, Math.min(now.wings + fly, 1));
    const mid = fly > 0 ? v(0.8, 0, 0).applyMatrix4(u.uPose.value) : v(0, 0, 0);
    u.uPower.value.set(mix(mix(0.36, 0.36, k), 0.5, fly), mix(mix(0.95, 1.16, k), 0.92, fly)); u.uGain.value = mix(mix(1.07, 1.03, k), 1.08, fly);
    sun.left = sun.bottom = -zone; sun.right = sun.top = zone; sun.near = 0; sun.far = 40; sun.updateProjectionMatrix();
    sun.position.copy(mid).addScaledVector(to, 20); sun.up.copy(fly > 0.5 ? v(0, 1, 0).applyQuaternion(eye.quaternion) : v(0, 0, 1)); sun.lookAt(mid); sun.updateMatrixWorld();
    u.uSunView.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(sun.projectionMatrix).multiply(sun.matrixWorldInverse);
    gl.setRenderTarget(shade); gl.clear();
    sheet.material = cast; gl.render(papers, sun);
    if (fly <= 0) { gl.render(shades, sun); if (pen.visible) { things.overrideMaterial = plain; gl.render(things, sun); things.overrideMaterial = null; } }
    gl.setRenderTarget(null); sheet.material = look;

    // the coast: the part of the photo that fills the screen, coming closer while the plane flies on
    const ratio = tall ? 0.75 : 1.5, near = 1.13 - 0.1 * ease(clamp(now.land * 0.4 + now.away * 0.6, 0, 1)) + 0.006 * Math.sin(time * 0.17), fw = Math.min(wide / ratio, 1) / near, fh = Math.min(ratio / wide, 1) / near;
    const cx = tall ? 0.36 : 0.5, cy = 0.42;
    u.uFrame.value.set(fw, fh, clamp(cx - fw / 2 + 0.01 * now.away, 0, 1 - fw), clamp(cy - fh / 2, 0, 1 - fh));
    const p = mid.clone().project(eye), size = zone * 2 / (2 * Math.tan(eye.fov * rad / 2) * Math.max(mid.clone().applyMatrix4(eye.matrixWorldInverse).z * -1, 1));
    u.uDrop.value.set(p.x / 2 + 0.5 + (tall ? 0.1 : 0.035), p.y / 2 + 0.5 - (tall ? 0.1 : 0.19), 1 / size * 1.25, fly * (1 - now.away));
    u.uCloud.value = now.cloud; u.uLand.value = now.land; u.uTravel.value = now.fly * 1.15; u.uTime.value = time; u.uWide.value = wide; u.uTall.value = tall ? 1 : 0; u.uVeil.value = Math.sin(clamp(now.fly * 1.5 - 0.5, 0, 1) * Math.PI) * 0.75;

    if (air.width !== canvas.width || air.height !== canvas.height) { air.width = canvas.width; air.height = canvas.height; } else free.clearRect(0, 0, air.width, air.height);
    gl.clear();
    if (out) {
      const r = Math.ceil(W * 0.75 * canvas.height / (2 * Math.tan(eye.fov * rad / 2) * -mid.clone().applyMatrix4(eye.matrixWorldInverse).z)), x = Math.round((p.x / 2 + 0.5) * canvas.width) - r, y = Math.round((0.5 - p.y / 2) * canvas.height) - r;
      gl.render(papers, eye); free.drawImage(canvas, x, y, 2 * r, 2 * r, x, y, 2 * r, 2 * r); gl.clear();
    }
    if (now.land < 1) { gl.render(ground, eye); if (pen.visible) gl.render(things, eye); }
    if (u.uPhoto.value && (now.cloud > 0 || now.land > 0)) { gl.render(above, eye); gl.clearDepth(); }
    if (!out) gl.render(papers, eye);
    if (u.uVeil.value > 0 && now.cloud > 0) gl.render(front, eye);
  };

  const picture = async (src: string) => {
    const res = await fetch(src);
    if (!res.ok) throw new Error(src);
    const map = new THREE.Texture(await createImageBitmap(await res.blob(), { imageOrientation: 'flipY' }) as unknown as HTMLImageElement); map.flipY = false; map.anisotropy = 4; map.minFilter = THREE.LinearMipmapLinearFilter; map.needsUpdate = true;
    return map;
  };
  const coast = async () => { // upright screens get their own, sharper cut of the photo
    const tall = w / h <= 0.8;
    if (upright === tall) return;
    upright = tall;
    const [photo, water] = await Promise.all([picture(`/v5/how/coast${tall ? '-tall' : ''}.webp`), picture(`/v5/how/water${tall ? '-tall' : ''}.webp`)]);
    if (gone || upright !== tall) { photo.dispose(); water.dispose(); return; }
    gl.initTexture(photo); gl.initTexture(water);
    u.uPhoto.value?.dispose(); u.uWater.value?.dispose(); u.uPhoto.value = photo; u.uWater.value = water;
    if (last) draw(last);
  };
  const size = (nw: number, nh: number) => {
    w = nw; h = nh;
    const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(5e6 / (w * h)));
    gl.setPixelRatio(dpr); gl.setSize(w, h, false);
    if (upright !== undefined) void coast().catch(lost); // turned over; the first one is fetched below
  };
  const bad = (e: Event) => { e.preventDefault(); lost(); };
  canvas.addEventListener('webglcontextlost', bad);
  (async () => {
    const [res] = await Promise.all([fetch('/v5/how/sheet.bin'), document.fonts.load(`${SIZE}px ${hand.split(',')[0]}`)]);
    if (!res.ok) throw new Error('sheet');
    const file = await res.arrayBuffer(), [corners, count] = new Uint32Array(file, 0, 2), body = new THREE.BufferGeometry();
    body.setAttribute('position', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int16Array(file, 8, corners * 6), 6), 3, 0));
    body.setAttribute('about', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Uint8Array(file, 8, corners * 12), 12), 4, 8));
    body.setIndex(new THREE.BufferAttribute(new Uint16Array(file, 8 + corners * 12, count), 1));
    sheet = new THREE.Mesh(body, look); sheet.frustumCulled = false; papers = new THREE.Scene().add(sheet);
    await Promise.all([ground, things, papers].map((s) => gl.compileAsync(s, eye)));
    if (gone) return;
    ready(); // the letter does not wait for the coast, a large photo that comes much later
    await Promise.all([coast(), ...[above, front].map((s) => gl.compileAsync(s, eye))]);
  })().catch(() => { if (!gone) lost(); });
  const stop = () => {
    gone = true; canvas.removeEventListener('webglcontextlost', bad);
    [u.uPhoto.value, u.uWater.value, written, grain, shade, depth].forEach((t) => t?.dispose());
    sheet?.geometry.dispose(); gl.dispose();
  };
  return { draw, size, stop };
}
