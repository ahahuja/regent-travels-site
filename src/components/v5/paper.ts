// The paper of "Planned around you" and "The Regent difference" (three.js): a pleated sun; a ribbon the orange ball rolls along; the
// ribbon lies down and lifts again as the road of a pop-up bridge; then the page folds up into a wall, its door opens and we go through.
// t runs in hundredths of a screen. Difference.tsx has the words.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LAST } from './steps';

const clamp = (v: number) => Math.min(1, Math.max(0, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k;
const part = (t: number, a: number, b: number) => clamp((t - a) / (b - a)), soft = (k: number) => k * k * (3 - 2 * k);
const wave = (k: number, at: number, width: number) => k <= 0 ? 0 : soft(clamp((k * (1 + width) - at) / width)); // a change that runs along the paper instead of happening everywhere at once
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const ROUTE = [[-19, 1, 0], [-14, 1, 0], [-9, 1, 0], [-6, 1, 0.02], [-4.1, 1, 0.32], [-2.5, 0.95, 1.37], [-2.05, 0.75, 2.67], [-3, 0.5, 3.57], [-4.35, 0.25, 3.07], [-4.4, 0.05, 1.67], [-2.9, 0, 0.72], [-1, 0, 0.97], [0.45, 0, 2.57], [1.55, 0, 4.02], [2.75, 0, 4.12], [3.1, 0, 2.87], [2.95, 0, 1.17], [3.9, 0, 0.32], [4.75, 0, 1.27], [5.35, 0, 2.97], [6.05, 0, 2.67], [6.4, 0, 0.92], [7.1, 0, 0.37], [7.8, 0, 1.47], [8.5, 0, 0.97], [9.5, 0, 0.02], [14, 0, 0], [19, 0, 0]];
const BALL = 0.36, THICK = 0.045, DECK = 1.15, SIDE = 0.62, TOP = 4.7; // the ball, the paper of the ribbon, and the bridge: its road, half its width, its towers
const WALL = 0.565, DOOR = { w: 3.1, high: 4.75, x: 3 }, FAN = 60, RINGS = 420, SUN = 2.7;
const TO_SUN = v(-0.62, -0.5, 0.62).normalize();

const VERTEX = `
  uniform float uPop, uHalf; uniform vec2 uRamp; varying vec3 vP, vN;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0); vN = mat3(modelMatrix) * normal;
    if (uPop >= 0.0) { // the bridge lies flat in the page and stands up from the left to the right
      float k = clamp((uPop * 1.6 - (w.x / uHalf + 1.0) * 0.5) / 0.6, 0.0, 1.0), a = 1.5708 * k * k * (3.0 - 2.0 * k), c = cos(a), s = sin(a);
      w.z *= smoothstep(uRamp.x, uRamp.y, w.x); w.y += w.z * c; w.z *= s; vN = vec3(vN.xy * s, vN.z - c * vN.y);
    }
    vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
  }`;
// kind 0 is the page: where nothing stands in its light it has exactly the page's own color
const FRAGMENT = `
  uniform int uKind; uniform sampler2DShadow uShade, uAbove; uniform mat4 uSunView, uAboveView; uniform float uReach, uCave, uGo, uPixel, uTallness; uniform vec2 uTone; uniform vec3 uPage, uToSun; uniform vec4 uGlow, uSpill, uRect; uniform sampler2D uPhoto;
  varying vec3 vP, vN;
  float seen(sampler2DShadow map, mat4 view, vec3 at, int taps, float wide, float bias) {
    vec4 s = view * vec4(at, 1.0); vec2 e = abs(s.xy - 0.5); float sum = 0.0;
    for (int i = 0; i < taps; i++) { float a = float(i) * 2.4, r = sqrt((float(i) + 0.5) / float(taps)) * wide / uReach; sum += texture(map, vec3(s.xy + r * vec2(cos(a), sin(a)), s.z - bias)); }
    return mix(sum / float(taps), 1.0, smoothstep(0.45, 0.5, max(e.x, e.y)));
  }
  float arch(vec2 p) { float r = ${DOOR.w / 2}, up = p.y - ${DOOR.high} + r; return (up > 0.0 ? length(vec2(p.x, up)) : abs(p.x)) - r; }
  void main() {
    if (uKind == 3) {
      vec2 at = vec2(gl_FragCoord.x, uTallness - gl_FragCoord.y) / uPixel; vec3 c = texture2D(uPhoto, vec2(at.x - uRect.x, uRect.y + uRect.w - at.y) / uRect.zw).rgb;
      float y = at.y * uPixel / uTallness, shade = max(0.45 * (1.0 - smoothstep(0.0, 0.22, y)), 0.75 * smoothstep(0.45, 0.9, y)) * uGo; // the words and the bar stand on it
      gl_FragColor = vec4(mix(vec3(0.72, 0.68, 0.62), mix(c, vec3(0.008, 0.1, 0.1), shade), uCave), 1.0);
      return;
    }
    vec3 n = normalize(vN); if (dot(n, cameraPosition - vP) < 0.0) n = -n;
    float d = max(dot(n, uToSun), 0.0), sun = d > 0.0 ? seen(uShade, uSunView, vP + n * 0.06, 12, 0.05, 0.001) : 0.0, open = seen(uAbove, uAboveView, vP + n * 0.05, 16, 0.62, 0.002);
    float light = (0.6 * mix(0.74, 1.0, open) * mix(0.92, 1.0, 0.5 + 0.5 * n.z) + 0.66 * d * sun) / (0.6 + 0.66 * uToSun.z); if (uKind == 0) light = min(light, 1.0); if (uKind == 2) light = mix(light, 1.0, 0.4);
    vec3 paint = uKind == 0 ? uPage : uKind == 1 ? vec3(1.03, 1.0, 0.905) : mix(vec3(0.95, 0.15, 0.022), vec3(1.0, 0.55, 0.085), clamp((vP.z - uTone.x) / (uTone.y - uTone.x), 0.0, 1.0)) * 1.22;
    vec3 c = paint * mix(uKind == 2 ? vec3(1.0, 0.8, 0.6) : vec3(1.07, 0.965, 0.84), vec3(1.0), clamp(light, 0.0, 1.0)) * light;
    if (uKind < 2) {
      vec3 g = vP - uGlow.xyz; c *= mix(vec3(1.0), vec3(1.0, 0.8, 0.62), uGlow.w * exp(-dot(g, g) * 0.42)); // the sun colors the paper around it
      if (uSpill.w > 0.0 && vP.y < uSpill.z && n.z > 0.5) { // daylight of the cave through the open door
        float k = (uSpill.z - vP.y) / (7.5 - vP.y); vec2 q = vec2(mix(vP.x, uSpill.x - 0.2, k) - uSpill.x, 7.5 * k); float blur = 0.03 + 0.75 * k;
        float into = smoothstep(blur, -blur, arch(q)) * smoothstep(-blur, blur, uSpill.y - q.x) * exp(k * -1.5);
        c = mix(c, c * vec3(0.7, 0.97, 0.88) + vec3(0.02, 0.05, 0.045), into * uSpill.w);
      }
    }
    c = pow(max(c, 0.0), vec3(0.4545)); if (uKind > 0) c = mix(c, 0.94 + 0.06 * (1.0 - exp((0.94 - c) / 0.06)), step(0.94, c));
    gl_FragColor = vec4(c, 1.0);
  }`;

/** `half` is a sideways phone, where the drawing stands to the right of the words. */
export function paper(canvas: HTMLCanvasElement, lost: () => void) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); // throws where there is no graphics card
  gl.outputColorSpace = THREE.LinearSRGBColorSpace;
  const map = (size: number) => {
    const depth = new THREE.DepthTexture(size, size, THREE.UnsignedIntType); depth.compareFunction = THREE.LessEqualCompare; depth.minFilter = depth.magFilter = THREE.LinearFilter;
    return Object.assign(new THREE.WebGLRenderTarget(size, size), { depthTexture: depth });
  };
  const shade = map(2048), above = map(512), sun = new THREE.OrthographicCamera(), high = new THREE.OrthographicCamera(), eye = new THREE.PerspectiveCamera();
  const u = {
    uShade: { value: shade.depthTexture }, uAbove: { value: above.depthTexture }, uSunView: { value: new THREE.Matrix4() }, uAboveView: { value: new THREE.Matrix4() }, uReach: { value: 1 }, uToSun: { value: TO_SUN },
    uPage: { value: new THREE.Color() }, uTone: { value: new THREE.Vector2(0, 1) }, uGlow: { value: new THREE.Vector4() }, uSpill: { value: new THREE.Vector4() }, uHalf: { value: 10 }, uRamp: { value: new THREE.Vector2(-1e4, -9e3) },
    uPhoto: { value: null as THREE.Texture | null }, uRect: { value: new THREE.Vector4(0, 0, 1, 1) }, uCave: { value: 0 }, uGo: { value: 0 }, uPixel: { value: 1 }, uTallness: { value: 1 },
  };
  const stuff = (kind: number, own: Record<string, THREE.IUniform> = {}) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { ...u, uPop: { value: -1 }, uKind: { value: kind }, ...own } });
  const dark = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: VERTEX, fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }', uniforms: { uPop: { value: -1 }, uHalf: u.uHalf, uRamp: u.uRamp } }), darkPop = dark.clone();
  darkPop.uniforms = { ...dark.uniforms, uPop: { value: 0 } };
  const page = stuff(0), white = stuff(1), orange = stuff(2), cave = stuff(3), pop = stuff(1, { uPop: darkPop.uniforms.uPop });
  const add = <T extends THREE.Object3D>(o: T, to: THREE.Object3D) => { o.frustumCulled = false; to.add(o); return o; };
  const scene = new THREE.Scene();
  const ground = add(new THREE.Mesh(new THREE.PlaneGeometry(400, 400), page), scene);

  // Paper whose corners are moved by hand. Its corners do not share a normal, so every fold stays sharp.
  const sheet = (corners: number, index: number[] | undefined, material: THREE.Material) => {
    const g = new THREE.BufferGeometry(), p = new THREE.BufferAttribute(new Float32Array(corners * 3), 3), n = new THREE.BufferAttribute(new Float32Array(corners * 3), 3);
    g.setAttribute('position', p); g.setAttribute('normal', n); if (index) g.setIndex(index);
    return { mesh: add(new THREE.Mesh(g, material), scene), p, n };
  };

  const fan = sheet(FAN * 2 * 3, undefined, orange);
  /** A pleated sun around (x, y, z), open to this angle on both sides of upright. The paper of a pleat keeps its width, so a closed fan is a thick stack. */
  const pleat = (x: number, y: number, z: number, r: number, open: number, full: number, deep: number) => {
    const N = FAN * 2, leaf = Math.hypot(r * full * 2 / N, 2 * deep), amp = Math.sqrt(Math.max(leaf ** 2 - (r * open * 2 / N) ** 2, 0)) / 2;
    const rim = (i: number) => { const a = Math.PI / 2 + open * (1 - 2 * i / N); return v(x + r * Math.cos(a), y + (i % 2 ? amp : -amp), z + r * Math.sin(a)); }, hub = v(x, y, z);
    for (let i = 0; i < N; i++) {
      const [a, b] = [rim(i), rim(i + 1)], n = a.clone().sub(hub).cross(b.clone().sub(hub)).normalize();
      if (n.y > 0) n.negate();
      n.lerp(v(0, -1, 0), 1 - soft(Math.min(1.5 * open / full, 1))); // pleats finer than the screen can show are shaded as one, and so is the middle
      [hub, a, b].forEach((q, j) => { fan.p.setXYZ(i * 3 + j, q.x, q.y, q.z); fan.n.setXYZ(i * 3 + j, j && n.x, j ? n.y : -1, j && n.z); });
    }
    fan.p.needsUpdate = fan.n.needsUpdate = true;
  };

  const curve = new THREE.CatmullRomCurve3(ROUTE.map(([x, y, z]) => v(x, y, z)), false, 'catmullrom'); curve.arcLengthDivisions = 900;
  const route = curve.getSpacedPoints(900), at = (u: number) => { const i = clamp(u) * 900, a = Math.min(Math.floor(i), 899); return route[a].clone().lerp(route[a + 1], i - a); };
  const crest = route.reduce((best, p, i) => p.z > 2.6 && Math.abs(p.x - 0.95) < Math.abs(route[best].x - 0.95) ? i : best, 450) / 900; // where the ball comes to rest
  const quads = Array.from({ length: RINGS }, (_, i) => [0, 2, 4, 6].flatMap((s) => [0, 1, 8, 1, 9, 8].map((c) => i * 8 + s + c))).flat();
  const ribbon = sheet((RINGS + 1) * 8, quads, white);

  const ball = add(new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), stuff(2, { uTone: { value: new THREE.Vector2() } })), scene), tone = (ball.material as THREE.ShaderMaterial).uniforms.uTone.value as THREE.Vector2;

  let bridge: THREE.Mesh | undefined, X = [-3.4, 4];
  const outline = (p: number[][]) => p.map(([x, z]) => new THREE.Vector2(x, z));
  const arch = (x: number, z: number, w: number, tall: number, n = 40) => [[x - w / 2, z], [x + w / 2, z], ...Array.from({ length: n + 1 }, (_, i) => [x + w / 2 * Math.cos(Math.PI * i / n), z + tall - w / 2 + w / 2 * Math.sin(Math.PI * i / n)])];
  const plate = (p: number[][], holes: number[][][], thick: number, y: number) => { // standing up, its front at y
    const s = new THREE.Shape(outline(p)); s.holes.push(...holes.map((q) => new THREE.Path(outline(q))));
    return new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, y + thick, 0).deleteAttribute('uv');
  };
  const build = (left: number, right: number, side: number) => {
    X = [left, right];
    const box = (x: number, y: number, z: number, w: number, d: number, tall: number) => new THREE.BoxGeometry(w, d, tall).translate(x, y, z).toNonIndexed().deleteAttribute('uv');
    const mid = (left + right) / 2, wide = (right - left) / 2, all: THREE.BufferGeometry[] = [];
    const cable = (x: number) => x >= left && x <= right ? DECK + 0.22 + (TOP - 0.57 - DECK) * ((x - mid) / wide) ** 2 : DECK + 0.1 + (TOP - 0.45 - DECK) * Math.max(0, 1 - Math.min(Math.abs(x - left), Math.abs(x - right)) / side) ** 1.8;
    for (const y of [-SIDE, SIDE]) {
      for (const x of X) all.push(plate([[x - 0.26, 0], [x + 0.26, 0], [x + 0.26, TOP], [x - 0.26, TOP]], [0.2, 1.35, 2.5].map((z) => arch(x, DECK + z, 0.24, 0.8, 12)), 0.07, y - 0.035));
      for (const [a, b] of [[left - side, left - 0.2], [left + 0.2, right - 0.2], [right + 0.2, right + side]]) {
        const line = Array.from({ length: 41 }, (_, i) => mix(a, b, i / 40));
        all.push(plate([...line.map((x) => [x, cable(x) - 0.05]), ...line.toReversed().map((x) => [x, cable(x) + 0.05])], [], 0.05, y - 0.025));
        const n = Math.floor((b - a) / 0.34);
        for (let i = 1; i < n; i++) { const x = mix(a, b, i / n), tall = cable(x) - DECK; if (tall > 0.12) all.push(box(x, y, DECK + tall / 2, 0.035, 0.02, tall)); }
      }
      all.push(box(0, y * 0.94, DECK + 0.03, 60, 0.03, 0.2));
    }
    for (const x of X) for (const z of [TOP - 0.07, DECK + 2.38, DECK + 1.22]) all.push(box(x, 0, z, 0.4, 2 * SIDE, 0.07));
    bridge?.geometry.dispose(); bridge?.removeFromParent();
    bridge = add(new THREE.Mesh(mergeGeometries(all), pop), scene); all.forEach((g) => g.dispose());
  };

  // The wall is the page behind the fold; the door hangs in it on the right.
  const { w: DW, high: DH } = DOOR, wall = add(new THREE.Group(), scene), hinge = add(new THREE.Group(), wall), hole = arch(0, 0, DW, DH);
  add(new THREE.Mesh(plate([[-60, 0], [60, 0], [60, 90], [-60, 90]], [hole], 0.07, 0), page), wall);
  add(new THREE.Mesh(plate(arch(-DW / 2, 0.02, DW - 0.05, DH - 0.045), [], 0.055, 0.005), white), hinge); hinge.position.x = DW / 2;
  const view = add(new THREE.Mesh(new THREE.PlaneGeometry(DW + 0.5, DH + 0.5).rotateX(Math.PI / 2).translate(0, 0.09, DH / 2), cave), wall);
  const inner = add(new THREE.Mesh(ball.geometry, orange), hinge); inner.position.set(0.28 - DW, 0.13, 1.75); inner.scale.setScalar(0.1);
  const KNOB = v(0.28 - DW, -0.06, 1.75);

  let W = 1, H = 1, line = 1, tall = false, low = false, dpr = 1;
  type View = { cx: number; unit: number; tilt: number; x: number }; // the middle of the picture, pixels per unit, how far we look down (radians), and where that middle stands on the screen
  let views: View[] = [];
  const size = (nw: number, nh: number, at_: number, half: boolean) => {
    W = nw; H = nh; line = at_; tall = W / H <= 0.8; low = half;
    dpr = Math.min(devicePixelRatio, 2, Math.sqrt(5e6 / (W * H))); gl.setPixelRatio(dpr); gl.setSize(W, H, false);
    const fit = (wide: number, up: number) => Math.min((low ? 0.52 : 1) * W / wide, (line - (tall ? 88 : low ? 62 : 104)) / up), x = low ? W * 0.735 : W / 2;
    const [a, b, c] = tall ? [[-1.05, 8], [0, 7.5], [DOOR.x + 0.55, 6.6]] : low ? [[-0.6, 9], [0.3, 10.6], [DOOR.x + 0.6, 9]] : [[0, 17.2], [0, 17.2], [0, 17.2]];
    views = [{ cx: a[0], unit: fit(a[1], 4.9), tilt: 0.326, x }, { cx: b[0], unit: fit(b[1], 5), tilt: 0.326, x }, { cx: c[0], unit: fit(c[1], 4.8), tilt: 0.173, x }];
    if (!low) views.forEach((q) => { q.x = W / 2; });
    const span = tall ? [-2.35, 2.35, 3] : low ? [-2.6, 3.2, 3] : [-3.4, 4, 4.4];
    if (!bridge || span[0] !== X[0]) build(span[0], span[1], span[2]);
    u.uRamp.value.set(low ? -6.4 : -1e4, low ? -4 : -9e3);
  };

  const shown = new THREE.Color(), DIST = 23.4, floor = new THREE.Color('#fffaf4'), warm = new THREE.Color('#f8efe2');
  /** Puts the camera so that the point (cx, 0, 0) stands at (x, y) of a picture of this size. */
  const look = (q: View, y: number, w: number, h: number) => {
    eye.position.set(q.cx, -DIST * Math.cos(q.tilt), DIST * Math.sin(q.tilt)); eye.up.set(0, 0, 1); eye.lookAt(q.cx, 0, 0); eye.updateMatrixWorld();
    aim(2 * q.unit * DIST / w, 2 * q.unit * DIST / h, 2 * q.x / w - 1, 1 - 2 * y / h);
  };
  const aim = (fx: number, fy: number, x: number, y: number) => {
    const n = 0.02, f = 400;
    eye.projectionMatrix.set(fx, 0, -x, 0, 0, fy, -y, 0, 0, 0, -(f + n) / (f - n), -2 * f * n / (f - n), 0, 0, -1, 0); eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
  };
  const casts = [fan.mesh, ribbon.mesh, ball, inner, ...wall.children, ...hinge.children].filter((o): o is THREE.Mesh => o instanceof THREE.Mesh && o !== view);
  const paint = (cx: number, reach: number, w: number, h: number) => {
    const middle = v(cx, 0, 1.6), lit = casts.map((m) => m.material);
    casts.forEach((m) => { m.material = dark; }); if (bridge) bridge.material = darkPop;
    ground.visible = view.visible = false;
    for (const [cam, to, box, matrix] of [[sun, TO_SUN, shade, u.uSunView], [high, v(0, 0, 1), above, u.uAboveView]] as const) {
      cam.left = cam.bottom = -reach; cam.right = cam.top = reach; cam.near = 1; cam.far = 61; cam.position.copy(middle).addScaledVector(to, 30); cam.up.set(0, 1, 0); cam.lookAt(middle); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      matrix.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
      gl.setRenderTarget(box); gl.clear(); gl.render(scene, cam);
    }
    casts.forEach((m, i) => { m.material = lit[i]; }); if (bridge) bridge.material = pop;
    ground.visible = view.visible = true; u.uReach.value = 2 * reach;
    gl.setRenderTarget(null); gl.setClearColor(shown, 1); gl.setViewport(0, 0, w, h); gl.render(scene, eye);
  };

  /** The rising sun of the introduction, open from 0 to 1, painted onto another canvas: its foot stands on the lower edge. */
  const rise = (to: HTMLCanvasElement, open: number) => {
    const w = to.clientWidth, h = to.clientHeight, r = Math.min(w * (tall ? 0.27 : 0.156), h * 0.62);
    if (!bridge || !w || !h || w > W || h > H) return;
    if (to.width !== Math.round(w * dpr) || to.height !== Math.round(h * dpr)) { to.width = Math.round(w * dpr); to.height = Math.round(h * dpr); }
    scene.children.forEach((o) => { o.visible = o === ground || (o === fan.mesh && open > 0); });
    ground.position.y = 0; u.uPage.value.copy(floor); shown.copy(floor).convertLinearToSRGB(); u.uSpill.value.w = 0; u.uTone.value.set(0, SUN); u.uGlow.value.set(0, 0, 0.6, 0.35 * open);
    pleat(0, 0, 0, SUN * mix(0.5, 1, part(open, 0, 0.5)), Math.PI / 2 * open, Math.PI / 2, 0.09);
    look({ cx: 0, unit: r / SUN, tilt: 0.326, x: w * (tall ? 0.66 : 0.7) }, h - 5, w, h);
    paint(0, 6, w, h);
    to.getContext('2d')!.drawImage(canvas, 0, canvas.height - to.height, to.width, to.height, 0, 0, to.width, to.height);
  };

  const cubic = (a: View, b: View, k: number): View => ({ cx: mix(a.cx, b.cx, k), unit: mix(a.unit, b.unit, k), tilt: mix(a.tilt, b.tilt, k), x: mix(a.x, b.x, k) });
  const spot = v(0, 0, 0);
  /** Draws the moment t. Once we move through the door it returns the outline of the opening, for the words that turn white on the photo. */
  const draw = (t: number): string => {
    if (!bridge) return ''; // not measured yet
    const q = t < 134 ? cubic(views[0], views[1], soft(part(t, 78, 122))) : cubic(views[1], views[2], soft(part(t, 150, 192)));
    const half = W / 2 / q.unit, mid = (X[0] + X[1]) / 2, reach = half * 1.2;
    u.uHalf.value = Math.max(half, 6);
    u.uPage.value.lerpColors(floor, warm, soft(tall || low ? part(t, 78, 98) : part(t, 4, 40))); shown.copy(u.uPage.value).convertLinearToSRGB();

    // the bridge stands up, and folds away again
    const stand = part(t, 84, 124) * (1 - part(t, 148, 170)), pops = darkPop.uniforms.uPop; pops.value = stand;
    const fold = (x: number) => soft(clamp((stand * 1.6 - (x / u.uHalf.value + 1) / 2) / 0.6)) * Math.PI / 2;
    const ramp = (x: number) => soft(part(x, u.uRamp.value.x, u.uRamp.value.y));

    // the ribbon
    const loose = part(t, 0, 54), lie = (t - 76) / 40, road = part(t, 80, 90) * (1 - part(t, 164, 170));
    const along = (s: number) => {
      const p = at(s), k = wave(loose, s, 0.55) * (1 - wave(lie, s, 0.4)), x = mix(q.cx + reach * (2 * s - 1), p.x, k), f = fold(x), up = DECK * road * ramp(x);
      return v(x, p.y * k + up * Math.cos(f), 0.03 + p.z * k * ramp(x) + up * Math.sin(f));
    };
    const from = soft(part(t, 160, 184)), to = Math.max(1 - (1 - part(t, 0, 26)) ** 2, 0.001), wide = mix(0.72, SIDE - 0.06, road);
    ribbon.mesh.visible = from < 1 && t > 0;
    if (ribbon.mesh.visible) {
      const line = Array.from({ length: RINGS + 1 }, (_, i) => along(mix(from, to, i / RINGS))), way = v(0, 0, 0);
      line.forEach((p, i) => {
        way.subVectors(line[Math.min(i + 1, RINGS)], line[Math.max(i - 1, 0)]).setY(0).normalize();
        const nx = -way.z, nz = way.x, h = THICK / 2;
        [[-1, 1, 0, 1], [1, 1, 0, 1], [-1, -1, 0, -1], [1, -1, 0, -1], [-1, 1, -1, 0], [-1, -1, -1, 0], [1, 1, 1, 0], [1, -1, 1, 0]].forEach(([side, over, ny, up], j) => {
          ribbon.p.setXYZ(i * 8 + j, p.x + nx * h * over, p.y + side * wide, p.z + nz * h * over); ribbon.n.setXYZ(i * 8 + j, nx * up, ny, nz * up);
        });
      });
      ribbon.p.needsUpdate = ribbon.n.needsUpdate = true;
    }

    // the page folds up into the wall, and the door opens
    const up = soft(part(t, 162, 190)), angle = soft(part(t, 192, 226)) * 1.99, dx = DOOR.x;
    wall.visible = t > 162; wall.position.set(dx, WALL, 0); wall.rotation.x = -(1 - up) * Math.PI / 2; hinge.rotation.z = angle; wall.updateMatrixWorld(true);
    inner.visible = angle > 0.2; ground.position.y = wall.visible ? WALL - 200 : 0;
    u.uCave.value = part(t, 190, 200);
    const spill = soft(part(t, 192, 226)); u.uSpill.value.set(dx, angle > Math.PI / 2 ? 9 : DW / 2 - DW * Math.cos(angle), WALL, 0.75 * spill);
    bridge.visible = stand > 0;

    // the sun: the ball on the ribbon, the pleated sun behind the bridge, the knob of the door
    const rest = mix(0.01, crest - 0.012, 1 - (1 - part(t, 2, 62)) ** 1.6) + part(t, 62, 80) * 0.012, p = along(rest), way = along(rest + 0.004).sub(along(rest - 0.004)).setY(0).normalize();
    const ride = v(p.x - way.z * (BALL + 0.03), p.y, p.z + way.x * (BALL + 0.03)), behind = v(mid, 2.3, 1.95), big = tall ? 1.3 : low ? 1.35 : 1.55;
    const over = soft(part(t, 80, 108)), knob = hinge.localToWorld(KNOB.clone()), off = soft(part(t, 154, 188)), open = soft(part(t, 98, 126)) * (1 - soft(part(t, 144, 155)));
    ball.position.copy(ride).lerp(behind, over); ball.position.z += Math.sin(over * Math.PI) * 1.1;
    ball.position.lerp(knob, off); ball.position.z += Math.sin(off * Math.PI) * 0.8; ball.position.y -= Math.sin(off * Math.PI) * 1.2;
    const r = mix(BALL, 0.1, off) * (1 - soft(part(open, 0.5, 0.65))); ball.visible = r > 0.004 && t > 0; ball.scale.setScalar(Math.max(r, 0.001));
    tone.set(ball.position.z - r, ball.position.z + r);
    fan.mesh.visible = open > 0;
    if (open > 0) { const size = mix(BALL * 0.85, big, soft(part(open, 0.5, 1))); pleat(behind.x, behind.y, behind.z, size, Math.PI * Math.min(open * 2, 1), Math.PI, 0.07); /* it opens unseen behind the ball: half open it looked like a vase */ u.uTone.value.set(behind.z - size, behind.z + size); }
    else u.uTone.value.set(1.6, 1.9); // the inner knob
    u.uGlow.value.set(behind.x, behind.y - 0.4, 0.6, 0.3 * open);

    // where we stand, and then through the door
    look(q, line, W, H);
    let shape = '', share = 0;
    const go = part(t, 240, LAST), k = soft(go), mark = v(dx, WALL, DH * 0.45), screen = (x: number, z: number) => { const s = v(x, WALL, z).project(eye); return [(s.x + 1) / 2 * W, (1 - s.y) / 2 * H]; };
    if (t > 188) {
      const box = () => { const a = hole.map(([x, z]) => screen(dx + x, z)), xs = a.map((c) => c[0]), ys = a.map((c) => c[1]); return { a, l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...ys), b: Math.max(...ys) }; };
      const first = box(), [mx, my] = screen(mark.x, mark.z), way = mark.clone().sub(eye.position), far = way.length(), ahead = eye.getWorldDirection(v(0, 0, 0));
      if (go) {
        let near = far; // how close we have to come before the screen fits inside the opening
        for (; near > 0.05; near *= 0.97) { const a = near * W / 2 / (q.unit * DIST), b = near * H / 2 / (q.unit * DIST), r = DW / 2 - 0.08; if (a < r && DH * 0.45 > b && DH * 0.55 - DW / 2 + Math.sqrt(r * r - a * a) > b + 0.08) break; }
        const d = far ** (1 - k) * near ** k;
        share = (1 - d / far) / (1 - near / far);
        eye.position.copy(mark).addScaledVector(way.normalize().lerp(v(0, 1, 0), share).normalize(), -d);
        eye.up.set(0, 0, 1); eye.lookAt(spot.copy(eye.position).add(ahead.lerp(v(0, 1, 0), share))); eye.updateMatrixWorld();
        const f = 2 * q.unit * DIST; aim(f / W, f / H, 0, 0);
        const [nx, ny] = screen(mark.x, mark.z); aim(f / W, f / H, 2 * (mix(mx, W / 2, share) - nx) / W, -2 * (mix(my, H / 2, share) - ny) / H);
      }
      const now = go ? box() : first, photo = u.uPhoto.value?.image as { width: number; height: number } | undefined, ratio = photo ? photo.width / photo.height : 0.75;
      // the photo grows less than the door does, so it stays far away until we are in
      const e = [Math.max(0, now.l), Math.max(0, now.t), Math.min(W, now.r), Math.min(H, now.b)], start = Math.max((first.b - first.t) * ratio, first.r - first.l) * 1.12, full = Math.max(W, H * ratio), keep = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
      const iw = Math.max(mix(start, full, share), e[2] - e[0], (e[3] - e[1]) * ratio), ih = iw / ratio;
      u.uRect.value.set(keep(mix(first.l + (first.r - first.l - start) * 0.6, (W - full) * (tall ? 0.6 : 0.5), share), e[2] - iw, e[0]), keep(mix(first.t + (first.b - first.t - start / ratio) * 0.6, (H - full / ratio) * 0.62, share), e[3] - ih, e[1]), iw, ih);
      if (go) shape = `M${now.a.map((c) => c.map((n) => n.toFixed(1))).join('L')}`;
    }
    u.uGo.value = go; u.uPixel.value = dpr; u.uTallness.value = H * dpr;
    paint(q.cx, Math.max(half * 1.15 + 1.5, 7), W, H);
    return shape;
  };

  const bad = (e: Event) => { e.preventDefault(); lost(); };
  canvas.addEventListener('webglcontextlost', bad);
  /** Fetches the photo behind the door and prepares the drawing. */
  const load = async () => {
    const res = await fetch('/v5/seacave.webp');
    if (!res.ok) throw new Error('seacave');
    const photo = new THREE.Texture(await createImageBitmap(await res.blob(), { imageOrientation: 'flipY', resizeQuality: 'high', resizeHeight: Math.min(3200, Math.ceil(Math.max(W / 0.75, H) * dpr)) }) as unknown as HTMLImageElement); photo.flipY = false; photo.anisotropy = 4; photo.minFilter = THREE.LinearMipmapLinearFilter; photo.needsUpdate = true;
    u.uPhoto.value = photo; gl.initTexture(photo);
    await gl.compileAsync(scene, eye);
    await gl.compileAsync(new THREE.Scene().add(new THREE.Mesh(ball.geometry, dark), new THREE.Mesh(ball.geometry, darkPop)), sun);
  };
  const stop = () => {
    canvas.removeEventListener('webglcontextlost', bad);
    [u.uPhoto.value, shade, above, shade.depthTexture, above.depthTexture].forEach((x) => x?.dispose());
    scene.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); gl.dispose();
  };
  return { size, draw, rise, load, stop };
}
