// Three real places as paper models (three.js). Each one was built from map data and lined up with a photograph, so when the
// camera arrives where the photographer stood, the model and the photo are the same picture and one can turn into the other.
// Map data: Overture Maps, OpenStreetMap contributors (ODbL). The footer must credit them.
// Scroll sets the scene (Journeys.tsx) and draw() paints it; nothing runs while the page is still.
import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

type XY = [number, number];
type City = {
  id: string; size: XY; // the photo, in the pixels its camera is given in
  cam: number[]; // where the photographer stood (metres), yaw, pitch, roll, and focal length
  from: number[]; // how far from there the camera starts, in metres
  rect: number[]; // the part of the photo a wide screen may show: left, top, right, bottom
  mark: XY; wide: XY; tall: XY; // the landmark in the photo, and where on a wide and an upright screen it should stand
  heart: XY; reach: number; base: number; // the paper rises outward from here, this far, from this height
  zone: number[]; // what the moving shadow covers: centre and radius
  sun: XY; turn: number; // the last place of the sun (compass, height), and how far it crosses to get there
  haze: number;
  air?: { cam: number[]; mark: XY; wide: XY; tall: XY }; // a second, high view for the paper; from there we fly down to the photographer
  below?: number; // water added under the upright cut, so the whole landmark fits a phone
};
export const CITIES: City[] = [
  { id: 'santorini', size: [1800, 1202], cam: [0, 0, 0, 0, -0.3353, -0.0215, 1415.26], from: [5, -2, 6], rect: [0, 95, 1560, 972], mark: [837, 600], wide: [0.6, 0.5], tall: [0.5, 0.42], heart: [-1.4, 33], reach: 120, base: -34, zone: [-10, 45, -15, 62], sun: [205, 40], turn: 120, haze: 9000 },
  { id: 'sydney', size: [1800, 1012.5], cam: [276.812, 136.744, 81.408, 4.108, -0.175, 0.012, 1411.563], from: [40, 70, 90], rect: [0, 0, 1800, 1012.5], mark: [1240, 520], wide: [0.69, 0.5], tall: [0.5, 0.38], heart: [20, 40], reach: 1100, base: 0, zone: [-230, -260, 0, 760], sun: [322, 34], turn: -120, haze: 5200, below: 340 },
  { id: 'dubai', size: [1800, 1440], cam: [-129.6852, 1405.2887, 72.7686, 3.0426, 0.0731, 0.0013, 1383.6459], from: [-60, 60, 170], rect: [0, 10, 1560, 897], mark: [935, 480], wide: [0.6, 0.6], tall: [0.38, 0.4], heart: [-24.6, 2.2], reach: 1700, base: 0, zone: [-60, 620, 0, 950], sun: [262, 27], turn: 110, haze: 6500, air: { cam: [-480, 1760, 430, 2.683354, -0.10956, 0], mark: [1199, 660], wide: [0.687, 0.468], tall: [0.5, 0.4] } },
];
export type Now = { city: number; rise: number; sun: number; cam: number; bloom: number; near: number; words: number };

const COMMON = /* glsl */ `
  precision highp float; precision highp sampler2DShadow;
  const vec3 PAGE = vec3(1.0, 0.98039, 0.95686);
  uniform vec2 uScreen, uMark; uniform float uBloom, uPx, uTall; uniform vec4 uRect; uniform sampler2D uPhoto;
  // how far inside the light we are, in css pixels; Journeys.tsx clips the white words with the same line (edge() below)
  float inside() {
    vec2 p = vec2(gl_FragCoord.x, uScreen.y - gl_FragCoord.y) / uPx - uMark; float a = atan(p.y, p.x);
    return uBloom * (1.0 + 0.035 * sin(3.0 * a + 1.0) + 0.018 * sin(5.0 * a + 2.0)) - length(p);
  }
  vec3 photo(vec2 uv) { return texture(uPhoto, clamp((uv - uRect.xy) / uRect.zw, 0.0, 1.0)).rgb; }
  vec3 turned(vec3 paper, vec2 uv) {
    float d = inside();
    paper *= mix(vec3(1.0), vec3(1.0, 0.84, 0.62), 0.9 * exp(-max(-d, 0.0) / 60.0) * smoothstep(0.0, 60.0, uBloom)); // warm light runs ahead of it
    if (d < -1.5) return paper;
    vec3 real = photo(uv) + vec3(0.50, 0.27, 0.08) * exp(-max(d, 0.0) / 40.0);
    return mix(paper, real, smoothstep(-1.5, 1.5, d));
  }`;
export const edge = (R: number, a: number) => R * (1 + 0.035 * Math.sin(3 * a + 1) + 0.018 * Math.sin(5 * a + 2));

const GROW = /* glsl */ `
  uniform vec2 uHeart; uniform float uReach, uBase, uRise;
  #ifdef TREES
    in vec4 at;
  #endif
  vec3 rest() {
    #ifdef TREES
      return position * at.w + at.xyz;
    #else
      return position;
    #endif
  }
  float grown(vec3 p) { float x = clamp(uRise * 1.9 - 0.9 * sqrt(min(length(p.xy - uHeart) / uReach, 1.0)), 0.0, 1.0); return 1.0 - pow(1.0 - x, 3.0); }
  vec3 risen(vec3 p, float g) { return vec3(p.xy, uBase + (p.z - uBase) * g); }`;

const kinds = (trees: boolean, air: boolean) => ({ ...(trees && { TREES: 1 }), ...(air && { AIR: 1 }) });
const material = (trees: boolean, uniforms: Record<string, THREE.IUniform>, air: boolean) => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms, defines: kinds(trees, air), side: THREE.DoubleSide,
  vertexShader: `${GROW} uniform mat4 uShot, uShotAir, uSunView; uniform float uTexel; out vec3 vShot, vShotAir, vN; out vec4 vSun; out float vG, vFar;
    void main() {
      vec3 p = rest(), q; float g = grown(p); vG = g; vN = normal; vShot = (uShot * vec4(p, 1.0)).xyz; vShotAir = (uShotAir * vec4(p, 1.0)).xyz; q = risen(p, g);
      vSun = uSunView * vec4(q + normal * uTexel * 1.6, 1.0);
      vec4 eye = viewMatrix * vec4(q, 1.0); vFar = -eye.z; gl_Position = projectionMatrix * eye;
    }`,
  fragmentShader: `${COMMON}
    uniform sampler2D uLight, uDepth, uLightAir, uDepthAir; uniform sampler2DShadow uShade; uniform vec3 uSun; uniform float uTexel, uDone, uHaze, uWords, uMapPx, uFly; uniform vec2 uNearFar;
    in vec3 vShot, vShotAir, vN; in vec4 vSun; in float vG, vFar; out vec4 color;
    // the baked light at this point: open sky, full sun, and whether that camera could see it at all
    vec3 baked(sampler2D light, sampler2D depth, vec3 shot) {
      vec2 uv = shot.xy / shot.z, e = abs(uv - 0.5), px = 1.2 / vec2(textureSize(depth, 0)), at = vec2(uv.x, 1.0 - uv.y); // the farthest thing around this point, so outlines do not flicker
      float far = max(max(texture(depth, at + px).r, texture(depth, at - px).r), max(texture(depth, at + vec2(px.x, -px.y)).r, texture(depth, at + vec2(-px.x, px.y)).r));
      float z = 2.0 * uNearFar.x * uNearFar.y / (uNearFar.y + uNearFar.x - (far * 2.0 - 1.0) * (uNearFar.y - uNearFar.x));
      float seen = shot.z > 0.0 ? smoothstep(0.045, 0.025, shot.z / z - 1.0) * smoothstep(0.5, 0.49, max(e.x, e.y)) : 0.0;
      vec2 lit = vec2(texture(light, vec2(uv.x, uv.y * 0.5)).r, texture(light, vec2(uv.x, uv.y * 0.5 + 0.5)).r);
      return vec3(lit * lit, seen);
    }
    void main() {
      vec2 uv = vShot.xy / vShot.z; vec3 n = normalize(vN), lit = baked(uLight, uDepth, vShot);
      #ifdef AIR
        vec3 high = baked(uLightAir, uDepthAir, vShotAir); float k = high.z * max(smoothstep(0.0, 0.5, uFly), 1.0 - lit.z);
        lit = vec3(mix(lit.xy, high.xy, k), max(lit.z, high.z));
      #else
        lit.z = max(lit.z, uDone); // slivers just uncovered take the light beside them, so no dark outlines
      #endif
      float seen = lit.z, sky = mix(0.66 + 0.3 * n.z, lit.x * 1.21, seen);
      vec3 s = vSun.xyz; vec2 c = abs(s.xy - 0.5); float dark = 0.0;
      for (int i = 0; i < 8; i++) { float a = float(i) * 2.4, r = sqrt(float(i) + 0.5) * 0.9 / uMapPx; dark += texture(uShade, vec3(s.xy + r * vec2(cos(a), sin(a)), s.z - 0.0006)); }
      float sun = mix(dark / 8.0, 1.0, smoothstep(0.46, 0.5, max(c.x, c.y)));
      float direct = max(dot(n, uSun), 0.0) / max(uSun.z, 0.38) * sun;
      float L = 0.45 * sky + 0.55 * direct;
      L = mix(L, lit.y * 1.6 / (0.495 + 0.945 * uSun.z), uDone * seen);
      L = pow(min(L, 1.25) * mix(1.0, min(sky, 1.0), 0.4), 1.5); L = L > 0.8 ? 0.8 + 0.2 * (1.0 - exp((0.8 - L) / 0.2)) : L;
      vec3 paper = pow(mix(vec3(0.97, 0.955, 0.93), vec3(1.0), min(L * 1.15, 1.0)) * L, vec3(0.4545)) * PAGE;
      paper = mix(PAGE, paper, smoothstep(0.0, 0.35, vG) * exp(-vFar * vFar / uHaze / uHaze));
      vec2 at = gl_FragCoord.xy / uScreen; // the page stays clean under the words
      float calm = mix(smoothstep(0.64, 0.3, at.x) * smoothstep(0.78, 0.5, at.y), smoothstep(0.58, 0.4, at.y), uTall);
      calm *= uWords;
      #ifndef AIR
        calm = max(calm, vShot.z > 0.0 ? smoothstep(0.495, 0.535, abs(uv.x - 0.5)) : 1.0); // what the photographer never saw stays page
        calm = max(calm, 0.94 * smoothstep(170.0, 80.0, (uScreen.y - gl_FragCoord.y) / uPx)); // and under the bar, where a city reaches that high
      #endif
      color = vec4(turned(mix(paper, PAGE, calm), uv), 1.0);
    }`,
});
const depthOnly = (trees: boolean, uniforms: Record<string, THREE.IUniform>) => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms, defines: kinds(trees, false), side: THREE.DoubleSide,
  vertexShader: `${GROW} void main() { vec3 p = rest(); gl_Position = projectionMatrix * viewMatrix * vec4(risen(p, grown(p)), 1.0); }`,
  fragmentShader: 'precision highp float; out vec4 color; void main() { color = vec4(1.0); }',
});

/** Everything of one place that lives on the graphics card. */
type Place = { scene: THREE.Scene; paint: THREE.Mesh[]; solid: THREE.Material[]; looks: THREE.Material[]; u: Record<string, THREE.IUniform>; tall?: boolean; done?: boolean };

const files = new Map<string, Promise<Blob>>(); // each file is fetched once, by whoever asks first
const get = (src: string) => {
  let file = files.get(src);
  if (!file) {
    file = fetch(src).then((res) => { if (!res.ok) throw new Error(src); return res.blob(); });
    file.catch(() => files.delete(src));
    files.set(src, file);
  }
  return file;
};
const small = () => Math.min(screen.width, screen.height) < 700;
const sources = ({ id, air }: City, tall: boolean) => {
  const kind = `${small() ? '-small' : ''}.webp`, at = `/v5/journeys/${id}`;
  return { model: `${at}.bin`, light: `${at}-light${kind}`, air: air && `${at}-air${kind}`, photo: `${at}${tall ? '-tall' : ''}.webp` };
};
/** Fetches everything, place by place, well before the reader arrives; theatre() then finds it here. */
export const gather = async () => {
  for (const city of CITIES) {
    const { photo, ...paper } = sources(city, innerWidth / innerHeight <= 0.8);
    await Promise.all(Object.values(paper).map((src) => src && get(src))); await get(photo); // the paper is seen first
  }
};

const picture = async (src: string, format: THREE.PixelFormat = THREE.RGBAFormat) => {
  const map = new THREE.Texture(await createImageBitmap(await get(src)) as unknown as HTMLImageElement, undefined, THREE.ClampToEdgeWrapping, THREE.ClampToEdgeWrapping, THREE.LinearFilter, THREE.LinearMipmapLinearFilter, format);
  map.flipY = false; map.anisotropy = 4; map.needsUpdate = true;
  return map;
};

const model = async (src: string) => {
  const file = await (await get(src)).arrayBuffer(), [verts, count, a, b, c, trees] = new Uint32Array(file, 0, 6), pad = (x: number) => (x + 3) & ~3;
  await MeshoptDecoder.ready;
  let at = 24 + trees * 16;
  const part = (length: number) => { const bytes = new Uint8Array(file, at, length); at += pad(length); return bytes; };
  const p = new Uint8Array(verts * 12), n = new Uint8Array(verts * 4), i = new Uint8Array(count * 4);
  MeshoptDecoder.decodeVertexBuffer(p, verts, 12, part(a), 'EXPONENTIAL');
  MeshoptDecoder.decodeVertexBuffer(n, verts, 4, part(b), 'OCTAHEDRAL');
  MeshoptDecoder.decodeIndexBuffer(i, count, 4, part(c));
  const land = new THREE.BufferGeometry();
  land.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p.buffer), 3));
  land.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(n.buffer), 4), 3, 0, true));
  land.setIndex(new THREE.BufferAttribute(new Uint32Array(i.buffer), 1));
  if (!trees) return [land];
  const ball = new THREE.IcosahedronGeometry(1, 1), wood = new THREE.InstancedBufferGeometry();
  wood.setAttribute('position', ball.getAttribute('position'));
  wood.setAttribute('normal', ball.getAttribute('position'));
  wood.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(file, 24, trees * 4), 4));
  wood.instanceCount = trees;
  return [land, wood];
};

export function theatre(canvas: HTMLCanvasElement, ready: (city: number) => void, lost: () => void) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); // throws where there is no graphics card
  gl.outputColorSpace = THREE.LinearSRGBColorSpace; // the photos go through untouched
  gl.autoClear = false;
  const MAP = small() ? 2048 : 4096, SHOT = small() ? 1024 : 2048;
  const flat = new THREE.PerspectiveCamera(), eye = new THREE.PerspectiveCamera(), sun = new THREE.OrthographicCamera();
  const target = (w: number, h: number, soft: boolean) => {
    const t = new THREE.WebGLRenderTarget(w, h), d = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    if (soft) { d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; }
    t.depthTexture = d;
    return t;
  };
  const shade = target(MAP, MAP, true);
  const shared = {
    uScreen: { value: new THREE.Vector2(1, 1) }, uMark: { value: new THREE.Vector2() }, uBloom: { value: 0 }, uPx: { value: 1 }, uTall: { value: 0 }, uRise: { value: 0 },
    uShade: { value: shade.depthTexture }, uSunView: { value: new THREE.Matrix4() }, uSun: { value: new THREE.Vector3() }, uTexel: { value: 1 }, uDone: { value: 0 }, uWords: { value: 0 },
    uMapPx: { value: MAP }, uFly: { value: 0 }, uNearFar: { value: new THREE.Vector2(3, 30000) },
  };
  const places: (Place | undefined)[] = [], shotOf = ([x, y, z, yaw, pitch, roll]: number[], f: number, [w, h]: XY) => {
    // the same turn the photo was solved with (x right, y down, z ahead)
    const [cy, sy, cp, sp, cr, sr] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch), Math.cos(roll), Math.sin(roll)];
    const r0 = [cy, -sy, 0], u0 = [-sy * sp, -cy * sp, cp], ahead = [sy * cp, cy * cp, sp];
    const right = r0.map((v, i) => cr * v - sr * u0[i]), up = u0.map((v, i) => cr * v + sr * r0[i]);
    const at = new THREE.Vector3(x, y, z), turn = new THREE.Matrix4().makeBasis(new THREE.Vector3(...right), new THREE.Vector3(...up), new THREE.Vector3(...ahead).negate());
    const see = new THREE.Matrix4().set(f / w, 0, 0.5, 0, 0, f / h, 0.5, 0, 0, 0, 1, 0, 0, 0, 0, 1)
      .multiply(new THREE.Matrix4().set(right[0], right[1], right[2], 0, -up[0], -up[1], -up[2], 0, ahead[0], ahead[1], ahead[2], 0, 0, 0, 0, 1))
      .multiply(new THREE.Matrix4().makeTranslation(-x, -y, -z));
    return { at, turn: new THREE.Quaternion().setFromRotationMatrix(turn), see };
  }, shots = CITIES.map(({ cam, size, air }) => ({ ...shotOf(cam, cam[6], size), air: air && shotOf(air.cam, cam[6], size) }));

  // The sky, and later the whole photo: every point of the screen looks up its own direction in the photo.
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false,
    uniforms: { ...shared, uPhoto: { value: null }, uRect: { value: new THREE.Vector4() }, uLook: { value: new THREE.Matrix4() } },
    vertexShader: 'uniform mat4 uLook; out vec3 vQ; void main() { vQ = (uLook * vec4(position.xy, 1.0, 1.0)).xyz; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `${COMMON} in vec3 vQ; out vec4 color; void main() { color = vec4(turned(PAGE, vQ.xy / vQ.z), 1.0); }`,
  }));
  back.frustumCulled = false;
  const sky = new THREE.Scene().add(back);

  let W = 1, H = 1, gone = false;
  const upright = () => W / H <= 0.8;
  const photoOf = async (i: number) => { // upright screens get their own, sharper cut of the photo
    const place = places[i]!, tall = upright(), { size: [w, h], mark, below = 0 } = CITIES[i];
    if (place.tall === tall) return;
    place.tall = tall;
    const map = await picture(sources(CITIES[i], tall).photo), wide = Math.min(w, (h + below) * 0.8);
    if (gone || place.tall !== tall) { map.dispose(); return; }
    gl.initTexture(map);
    place.u.uPhoto.value?.dispose();
    place.u.uPhoto.value = map;
    place.u.uRect.value.set(tall ? Math.min(Math.max(mark[0] - wide / 2, 0), w - wide) / w : 0, 0, tall ? wide / w : 1, tall ? 1 + below / h : 1);
    if (place.done) ready(i); // paints it again
  };

  const load = async (i: number) => {
    const { size: [w, h], heart, reach, base, cam, haze, air } = CITIES[i], from = sources(CITIES[i], upright());
    const [parts, light, high] = await Promise.all([model(from.model), picture(from.light, THREE.RedFormat), from.air && picture(from.air, THREE.RedFormat)]);
    if (gone) return;
    const depth = target(SHOT, Math.round(SHOT * h / w), false), depthAir = air && target(SHOT, Math.round(SHOT * h / w), false);
    const u: Record<string, THREE.IUniform> = {
      ...shared, uPhoto: { value: null }, uRect: { value: new THREE.Vector4(0, 0, 1, 1) }, uLight: { value: light }, uDepth: { value: depth.depthTexture },
      uLightAir: { value: high ?? null }, uDepthAir: { value: depthAir?.depthTexture ?? null }, uShotAir: { value: (shots[i].air ?? shots[i]).see },
      uShot: { value: shots[i].see }, uHeart: { value: new THREE.Vector2(...heart) }, uReach: { value: reach }, uBase: { value: base }, uHaze: { value: haze },
    };
    const looks = parts.map((_, k) => material(k > 0, u, !!air)), solid = parts.map((_, k) => depthOnly(k > 0, u));
    const paint = parts.map((g, k) => { const m = new THREE.Mesh(g, looks[k]); m.frustumCulled = false; return m; });
    const scene = new THREE.Scene().add(...paint), place: Place = { scene, paint, solid, looks, u };
    places[i] = place;
    void photoOf(i).catch(lost); // the paper does not wait for it; the light does (draw)
    gl.initTexture(light); if (high) gl.initTexture(high);
    await gl.compileAsync(scene, eye);
    if (gone) return;
    // what the photographer could see, once, with the whole model standing
    flat.fov = 2 * Math.atan(h / 2 / cam[6]) * 180 / Math.PI; flat.aspect = w / h; flat.near = 3; flat.far = 30000; flat.updateProjectionMatrix();
    shared.uRise.value = 1;
    for (const [shot, to] of [[shots[i], depth], [shots[i].air, depthAir]] as const) if (shot && to) {
      flat.position.copy(shot.at); flat.quaternion.copy(shot.turn); flat.updateMatrixWorld();
      cast(place, flat, to);
    }
    place.done = true; ready(i);
  };
  const cast = (place: Place, from: THREE.Camera, to: THREE.WebGLRenderTarget) => {
    place.paint.forEach((m, k) => { m.material = place.solid[k]; });
    gl.setRenderTarget(to); gl.clear(); gl.render(place.scene, from); gl.setRenderTarget(null);
    place.paint.forEach((m, k) => { m.material = place.looks[k]; });
  };

  /** Paints one moment and returns the outline of the light, for the words to be clipped with. */
  const draw = (now: Now) => {
    const city = CITIES[now.city], place = places[now.city], { size: [w, h], rect, mark, cam } = city, tall = upright();
    // the part of the photo that fills the screen, with the landmark where the layout wants it
    const [l, t, r, b] = tall ? [0, 0, w, h + (city.below ?? 0)] : rect, k = Math.min((r - l) * H / W, b - t), share = tall ? city.tall : city.wide;
    let ch = k * (1 - 0.06 * now.near), cw = ch * W / H;
    const hold = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi), full = k * W / H;
    const x0 = hold(mark[0] - share[0] * full, l, r - full), y0 = hold(mark[1] - share[1] * k, t, b - k);
    let x = x0 + (mark[0] - x0) * (1 - ch / k), y = y0 + (mark[1] - y0) * (1 - ch / k); // coming closer, the landmark stays put
    const mx = (mark[0] - x) / cw * W, my = (mark[1] - y) / ch * H, bloom = place?.u.uPhoto.value ? now.bloom : 0, R = bloom * 1.12 * Math.hypot(Math.max(mx, W - mx), Math.max(my, H - my));
    shared.uMark.value.set(mx, my); shared.uBloom.value = R; shared.uTall.value = tall ? 1 : 0; shared.uWords.value = now.words; shared.uFly.value = now.cam; shared.uDone.value = hold((now.sun - 0.8) / 0.2, 0, 1);
    if (place) {
      const shot = shots[now.city], away = now.cam;
      eye.fov = 2 * Math.atan(h / 2 / cam[6]) * 180 / Math.PI; eye.aspect = w / h; eye.near = 3; eye.far = 30000;
      if (city.air && away > 0) { // the high view has a frame of its own, which slides into the photo's on the way down
        const { mark: [ax, ay], wide, tall: up } = city.air, at = tall ? up : wide, bh = Math.min(w * H / W, h, 1600 * H / W), bw = bh * W / H;
        x += (hold(ax - at[0] * bw, 0, w - bw) - x) * away; y += (hold(ay - at[1] * bh, 0, h - bh) - y) * away; cw += (bw - cw) * away; ch += (bh - ch) * away;
      }
      eye.setViewOffset(w, h, x, y, cw, ch);
      if (shot.air) { eye.position.lerpVectors(shot.at, shot.air.at, away); eye.quaternion.slerpQuaternions(shot.turn, shot.air.turn, away); }
      else eye.position.copy(shot.at).add(new THREE.Vector3(...city.from).multiplyScalar(away));
      if (away > 0 && !shot.air) {
        const aim = new THREE.Vector3(0, 0, -1).applyQuaternion(shot.turn), far = Math.hypot(city.heart[0] - cam[0], city.heart[1] - cam[1]);
        const look = new THREE.Matrix4().lookAt(eye.position, shot.at.clone().addScaledVector(aim, far), new THREE.Vector3(0, 0, 1));
        eye.quaternion.copy(shot.turn).slerp(new THREE.Quaternion().setFromRotationMatrix(look), Math.min(away * 4, 1));
      } else if (!shot.air) eye.quaternion.copy(shot.turn);
      eye.updateMatrixWorld();
      const m = back.material as THREE.ShaderMaterial, spin = new THREE.Matrix4().makeRotationFromQuaternion(eye.quaternion);
      m.uniforms.uPhoto.value = place.u.uPhoto.value; m.uniforms.uRect.value = place.u.uRect.value;
      m.uniforms.uLook.value.copy(shot.see).setPosition(0, 0, 0).multiply(spin).multiply(eye.projectionMatrixInverse);
      const whole = bloom >= 1 && !away; // nothing but the photo is left to see
      if (!whole && now.rise > 0) {
        const s = 1 - (1 - now.sun) ** 1.6, az = (city.sun[0] - city.turn * (1 - s)) * Math.PI / 180, el = (12 + (city.sun[1] - 12) * Math.sin(Math.min(s * 1.05, 1) * Math.PI / 2)) * Math.PI / 180, [zx, zy, zz, zr] = city.zone;
        const to = shared.uSun.value.set(Math.sin(az) * Math.cos(el), Math.cos(az) * Math.cos(el), Math.sin(el));
        sun.left = sun.bottom = -zr; sun.right = sun.top = zr; sun.near = 0; sun.far = zr * 6; sun.updateProjectionMatrix();
        sun.position.set(zx, zy, zz).addScaledVector(to, zr * 3); sun.up.set(0, 0, 1); sun.lookAt(zx, zy, zz); sun.updateMatrixWorld();
        shared.uSunView.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(sun.projectionMatrix).multiply(sun.matrixWorldInverse);
        shared.uTexel.value = 2 * zr / MAP; shared.uRise.value = now.rise;
        cast(place, sun, shade);
      }
      gl.clear();
      gl.render(sky, eye);
      if (!whole && now.rise > 0) gl.render(place.scene, eye);
    }
    return `path('M${Array.from({ length: 73 }, (_, i) => { const a = i / 36 * Math.PI, e = edge(R, a); return `${(mx + e * Math.cos(a)).toFixed(1)} ${(my + e * Math.sin(a)).toFixed(1)}`; }).join('L')}Z')`;
  };

  const size = (w: number, h: number) => {
    W = w; H = h;
    const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(5e6 / (w * h)));
    gl.setPixelRatio(dpr); gl.setSize(w, h, false);
    shared.uScreen.value.set(canvas.width, canvas.height); shared.uPx.value = dpr;
    places.forEach((p, i) => { if (p) void photoOf(i).catch(lost); });
  };
  const bad = (e: Event) => { e.preventDefault(); lost(); };
  canvas.addEventListener('webglcontextlost', bad);
  (async () => { for (let i = 0; i < CITIES.length; i++) await load(i); })().catch(() => { if (!gone) lost(); });
  const stop = () => {
    gone = true; canvas.removeEventListener('webglcontextlost', bad);
    for (const p of places) if (p) { p.paint.forEach((m) => m.geometry.dispose()); [...p.looks, ...p.solid].forEach((m) => m.dispose()); p.u.uPhoto.value?.dispose(); p.u.uLight.value.dispose(); p.u.uLightAir.value?.dispose(); }
    gl.dispose();
  };
  return { draw, size, stop };
}
