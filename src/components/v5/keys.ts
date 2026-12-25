// The key wall of a grand old hotel (three.js): a paper plane lands on the desk, the camera goes up to the rack, and a key that is
// reached for comes off its hook. Every tag carries the logo of a partner, engraved. Keys.tsx has the words and the timing.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { HOLE, PASS } from './steps';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Everything that moves with the scroll, from 0 to 1. */
export type Room = {
  fly: number; // the plane, from the keyhole to the desk
  wall: number; near: number; // the camera goes up to the rack, then to the first key of the second row
  lamp: number; turn: number; // the light travels along the rack; that first key swings by itself
};

const DY = 1.42, R = 0.33, DESK = -2.64, FIRST = 4, LONG = 9.2 * 0.16; // FIRST: the key we end at, in the second row on every screen; LONG: the plane
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, mix = THREE.MathUtils.lerp;
const ease = (k: number) => k * k * (3 - 2 * k);
// where the camera stands, what it looks at and half the width it sees, one step ahead: at the desk, before the rack, at the first key
const VIEWS = {
  wide: [[v(-0.85, 0.7, 11.2), v(-0.85, -0.3, 0), 0.49], [v(-0.98, 0.4, 9.6), v(-0.96, 0.22, 0), 0.458], [v(-1.35, 0.35, 3.1), v(-1.3, -0.02, 0), 0.4286]],
  tall: [[v(-0.39, 0.1, 12), v(-0.39, -1.2, 0), 0.16], [v(-0.39, 1.1, 7), v(-0.39, 0.8, 0), 0.256], [v(-0.44, 1.42, 4), v(-0.44, 1.16, 0), 0.142]],
} as const;

export function rack(canvas: HTMLCanvasElement, logos: string[], upright: boolean, ready: () => void, lost: () => void) {
  // upright screens get three columns that fill their width
  const [COLS, ROWS, SHELF, X0] = upright ? [3, 4, 3.65, -1.51] : [4, 3, 2.23, -0.95], DX = 1.12, Y0 = SHELF - 0.26;
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); // throws where there is no graphics card
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), eye = new THREE.PerspectiveCamera(40, 1, 0.3, 40);
  const bin: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(it: T) => { bin.push(it); return it; };
  const paint = (r: number, g: number, b: number) => new THREE.Color().setRGB(r, g, b);

  // What the brass sees: a dim room with two warm lamps, their glow on the ceiling and the last blue of the evening in a window.
  {
    const room = new THREE.Scene(), glow = (w: number, h: number, at: THREE.Vector3, c: THREE.Color, much: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c.multiplyScalar(much), side: THREE.DoubleSide })); m.position.copy(at); m.lookAt(0, 0, 0); room.add(m);
    };
    room.add(new THREE.Mesh(new THREE.BoxGeometry(20, 14, 20), new THREE.MeshBasicMaterial({ color: paint(0.05, 0.026, 0.014), side: THREE.BackSide })));
    glow(3, 2.2, v(-4, 5, 5), paint(1, 0.66, 0.34), 16); glow(2.4, 2, v(6, 4, 4), paint(1, 0.62, 0.3), 13); glow(12, 5, v(0, 6.5, 2), paint(1, 0.6, 0.3), 0.8); glow(2.4, 5, v(-8.5, 0.5, 5), paint(0.42, 0.6, 1), 2.2); glow(9, 1.4, v(0, -5, 7), paint(1, 0.55, 0.26), 0.9); glow(9, 5, v(1.5, 1.6, 9), paint(1, 0.7, 0.42), 0.75);
    const pmrem = new THREE.PMREMGenerator(gl); scene.environment = keep(pmrem.fromScene(room, 0.02)).texture; pmrem.dispose();
    room.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose(); } });
  }
  scene.environmentIntensity = 0.75;

  // Wood. The grain runs along x or y, and the back of each pigeonhole is darker towards its corners.
  const grain = keep(new THREE.Texture()); grain.colorSpace = THREE.SRGBColorSpace; grain.wrapS = grain.wrapT = THREE.MirroredRepeatWrapping; grain.anisotropy = 8;
  const wood = keep(new THREE.MeshStandardMaterial({ map: grain, roughness: 0.4, color: paint(0.8, 0.74, 0.72) }));
  const back = keep(wood.clone()); back.map = grain;
  back.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vWall;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWall = position.xy;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vWall;').replace('#include <map_fragment>', `#include <map_fragment>
      vec2 cell = vec2(vWall.x - ${X0 - DX / 2}, ${SHELF} - vWall.y) / vec2(${DX}, ${DY}), f = fract(cell), side = min(f, 1.0 - f) * vec2(${DX}, ${DY});
      float hole = step(0.0, cell.x) * step(cell.x, ${COLS}.0) * step(0.0, cell.y) * step(cell.y, ${ROWS}.0);
      diffuseColor.rgb *= mix(1.0, mix(0.4, 1.0, smoothstep(-0.03, 0.3, side.x)) * mix(0.34, 1.0, smoothstep(-0.03, f.y < 0.5 ? 0.42 : 0.2, side.y)), hole);`);
  };
  const board = (x: number, y: number, z: number, w: number, h: number, d: number, along: 'x' | 'y', round = 0.014) => {
    const g = round ? new RoundedBoxGeometry(w, h, d, 2, round) : new THREE.BoxGeometry(w, h, d); g.translate(x, y, z);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const [a, b, c] = [p.getX(i), p.getY(i), p.getZ(i)]; uv.setXY(i, (along === 'x' ? b * 1.7 + c + x * 0.37 + y : a + c * 0.8) / 6 + 0.1, (along === 'x' ? a : b) / 4 + 0.3 + (along === 'x' ? y * 0.31 : x * 0.27)); }
    return g;
  };
  const solid = (parts: THREE.BufferGeometry[], m: THREE.Material, cast = true) => {
    const mesh = new THREE.Mesh(keep(mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)))!), m); parts.forEach((g) => g.dispose());
    mesh.castShadow = cast; mesh.receiveShadow = true;
    return mesh;
  };
  const wide = COLS * DX, tall0 = ROWS * DY, mid = X0 - DX / 2 + wide / 2;
  scene.add(
    solid([board(2, 0, -0.05, 30, 16, 0.1, 'y', 0)], back, false),
    solid([
      ...Array.from({ length: ROWS + 1 }, (_, j) => board(mid, SHELF - j * DY, 0.12, wide + 0.16, 0.075, 0.27, 'x')),
      ...Array.from({ length: COLS + 1 }, (_, i) => board(X0 - DX / 2 + i * DX, SHELF - tall0 / 2, 0.105, 0.07, tall0, 0.23, 'y')),
      board(mid, SHELF + 0.09, 0.14, wide + 0.26, 0.11, 0.34, 'x', 0.03), board(mid, SHELF - tall0 - 0.07, 0.13, wide + 0.22, 0.07, 0.31, 'x', 0.025),
      board(2, DESK - 0.08, 1.9, 24, 0.16, 2.6, 'x', 0.04), board(2, DESK - 3, 3, 24, 5.8, 0.1, 'y', 0),
    ], wood),
  );

  // Brass: a hook for every pigeonhole, a ring, an old key and a tag with two sides, and the bell on the desk.
  const brass = keep(new THREE.MeshStandardMaterial({ color: paint(0.9, 0.58, 0.2), metalness: 1, roughness: 0.24 }));
  const ring = (r: number, t: number, at: THREE.Vector3, squash = 1) => new THREE.TorusGeometry(r, t, 12, 40).scale(1, squash, 1).translate(at.x, at.y, at.z);
  const lathe = (points: number[][], n = 40) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), n);
  const spots = Array.from({ length: COLS * ROWS }, (_, n) => v(X0 + (n % COLS) * DX, Y0 - Math.floor(n / COLS) * DY, 0.16));
  scene.add(solid(spots.flatMap((p) => [
    lathe([[0, 0], [0.058, 0], [0.058, 0.012], [0.04, 0.026], [0.02, 0.032], [0.017, 0.2], [0.027, 0.205], [0.027, 0.225], [0, 0.235]], 28).rotateX(Math.PI / 2).translate(p.x, p.y + 0.012, 0),
  ]), brass));
  const keyShape = keep(mergeGeometries([
    ring(0.088, 0.019, v(0, -0.085, 0), 0.86), ring(0.046, 0.015, v(-0.092, -0.165, 0)), ring(0.046, 0.015, v(0.092, -0.165, 0)),
    lathe([[0, -0.19], [0.026, -0.19], [0.026, -0.205], [0.04, -0.215], [0.04, -0.235], [0.026, -0.245], [0.026, -0.262], [0.036, -0.27], [0.036, -0.285], [0.02, -0.3], [0.02, -0.7], [0.028, -0.71], [0.028, -0.735], [0.02, -0.745], [0.02, -0.9], [0.027, -0.905], [0.027, -0.925], [0, -0.935]].reverse(), 24),
    new RoundedBoxGeometry(0.135, 0.05, 0.026, 1, 0.005).translate(0.075, -0.79, 0), new RoundedBoxGeometry(0.1, 0.05, 0.026, 1, 0.005).translate(0.058, -0.865, 0), new RoundedBoxGeometry(0.03, 0.12, 0.02, 1, 0.005).translate(0.03, -0.828, 0),
  ].map((g) => (g.index ? g.toNonIndexed() : g)))!);
  const tagShape = keep(mergeGeometries([
    lathe([[0, -0.017], [R - 0.022, -0.017], [R - 0.02, -0.022], [R - 0.006, -0.022], [R, -0.014], [R, 0.014], [R - 0.006, 0.022], [R - 0.02, 0.022], [R - 0.022, 0.017], [0, 0.017]], 72).rotateX(Math.PI / 2).translate(0, -0.36, 0), ring(0.04, 0.012, v(0, -0.055, 0)),
  ].map((g) => (g.index ? g.toNonIndexed() : g)))!);
  const ringShape = keep(ring(0.1, 0.011, v(0, -0.1, 0)).rotateY(0.3));

  // The engraving of all the tags, on one sheet.
  const CELL = 640, sheet = Object.assign(document.createElement('canvas'), { width: CELL * COLS, height: CELL * ROWS }), pen = sheet.getContext('2d')!;
  const engraved = keep(new THREE.CanvasTexture(sheet)); engraved.colorSpace = THREE.SRGBColorSpace; engraved.anisotropy = 8;
  const plate = keep(new THREE.MeshStandardMaterial({ map: engraved, bumpMap: engraved, bumpScale: 1.1, color: paint(0.93, 0.62, 0.25), metalness: 1, roughness: 0.34 }));
  const engrave = (marks: HTMLImageElement[]) => {
    pen.fillStyle = '#fff'; pen.fillRect(0, 0, sheet.width, sheet.height);
    marks.forEach((mark, i) => {
      const cx = (i % COLS + 0.5) * CELL, cy = (Math.floor(i / COLS) + 0.5) * CELL, k = CELL * 0.72 / Math.hypot(mark.width, mark.height * 0.8), mw = mark.width * k, mh = mark.height * k; // room all around the logo
      for (let r = 8; r < CELL / 2; r += 2) { pen.strokeStyle = `rgb(90 60 20 / ${0.035 * Math.abs(Math.sin(r * 12.9898 + i))})`; pen.beginPath(); pen.arc(cx, cy, r, 0, 7); pen.stroke(); } // turned on a lathe
      pen.strokeStyle = '#1d1005'; pen.lineWidth = 8; pen.beginPath(); pen.arc(cx, cy, CELL * 0.43, 0, 7); pen.stroke();
      pen.drawImage(mark, cx - mw / 2, cy - mh / 2, mw, mh);
    });
    engraved.needsUpdate = true;
  };
  const face = (i: number) => {
    const g = new THREE.CircleGeometry(R - 0.021, 56), uv = g.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, (i % COLS + 0.5 + (uv.getX(k) - 0.5) * 0.93) / COLS, 1 - (Math.floor(i / COLS) + 0.5 - (uv.getY(k) - 0.5) * 0.93) / ROWS);
    return g.translate(0, -0.36, 0.0185);
  };
  let seed = 5; const dice = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const keys = logos.map((_, n) => {
    const all = new THREE.Group(), tag = new THREE.Group(), key = new THREE.Mesh(keyShape, brass), faces = new THREE.Mesh(keep(face(n)), plate);
    key.position.set(0.05, -0.2, -0.03); tag.position.set(-0.05, -0.2, 0.05);
    tag.add(new THREE.Mesh(tagShape, brass), faces); all.add(new THREE.Mesh(ringShape, brass), key, tag); scene.add(all);
    all.traverse((o) => { o.castShadow = o !== faces; o.receiveShadow = true; });
    return { all, tag, key, home: spots[n], lean: (dice() - 0.5) * 0.1, beat: 1.1 + dice() * 0.5, late: dice() * 6, held: 0 };
  });
  const bell = solid([lathe([[0, -0.02], [0.25, -0.02], [0.26, 0], [0.24, 0.03], [0.21, 0.035], [0.205, 0.05], [0.2, 0.09], [0.17, 0.15], [0.11, 0.195], [0.03, 0.212], [0.03, 0.235], [0.05, 0.24], [0.052, 0.262], [0.03, 0.275], [0, 0.277]], 56)], brass);
  bell.position.set(1.9, DESK + 0.02, 1.35); scene.add(bell);

  // The plane that flew off over the coast.
  const plane = (() => {
    // half of the sheet of how.ts, folded the same way (sheet.bin put through its FOLD), nose along z
    const half = [
      [[0, 0.013, 0.608], [0, 0.013, -0.864], [0.021, -0.133, -0.864]],
      [[0, 0.013, 0.608], [0.021, -0.133, -0.864], [0.362, -0.071, -0.9]],
      [[0, 0.013, 0.608], [0.362, -0.071, -0.9], [0.385, -0.039, -0.628]],
      [[0, 0.013, 0.608], [0.385, -0.039, -0.628], [0.009, -0.048, -0.173]],
      [[0, 0.013, 0.608], [0.027, -0.063, -0.171], [0.019, 0.015, -0.093]],
      [[0, 0.013, 0.608], [0.019, 0.015, -0.093], [0.019, -0.049, -0.03]],
      [[0, 0.013, 0.608], [0.007, -0.04, -0.031], [0.161, -0.019, 0.097]],
      [[0, 0.013, 0.608], [0.157, 0.002, 0.095], [0.004, -0.02, 0.111]],
      [[0, 0.013, 0.608], [0.023, -0.034, 0.112], [0.018, 0.015, 0.112]],
    ], g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([half, half.map((side) => side.map(([x, y, z]) => [-x, y, z]))].flat(3), 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(keep(g), keep(new THREE.MeshStandardMaterial({ color: paint(0.96, 0.93, 0.87), emissive: paint(0.2, 0.165, 0.125), roughness: 0.95, side: THREE.DoubleSide, envMapIntensity: 2.2 }))); m.castShadow = true; m.receiveShadow = true;
    scene.add(m);
    return m;
  })();
  const routes = {
    wide: { path: new THREE.CatmullRomCurve3([v(-0.85, 0.45, 6.5), v(-1.5, 0.1, 5.2), v(-2.2, -1.1, 3.6), v(-1.9, -2.1, 2.1), v(-0.7, DESK + 0.15, 1.25)]), to: v(1, 0, -0.5) },
    tall: { path: new THREE.CatmullRomCurve3([v(-0.39, 0, 7), v(-0.7, -0.2, 5.4), v(-0.9, -1.2, 3.6), v(-0.4, -2.1, 2.1), v(0.62, DESK + 0.13, 0.85)]), to: v(1, 0, -0.55) },
  };

  const lamp = new THREE.SpotLight(paint(1, 0.7, 0.4), 4.4, 0, 0.5, 1, 0), fill = new THREE.DirectionalLight(paint(1, 0.74, 0.48), 0.42), dusk = new THREE.DirectionalLight(paint(0.42, 0.56, 1), 0.28);
  lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.camera.near = 1; lamp.shadow.camera.far = 14; lamp.shadow.bias = -0.0006; lamp.shadow.normalBias = 0.012; lamp.shadow.radius = 3.5;
  fill.position.set(3, 3, 8); dusk.position.set(-8, 1, 5); scene.add(lamp, lamp.target, fill, dusk);

  const nose = v(PASS.nose[0], PASS.nose[1], PASS.nose[2]).normalize(), wing = v(PASS.roof[0], PASS.roof[1], PASS.roof[2]).cross(nose).normalize(), first = v(0, 0, 0), turned = new THREE.Quaternion();
  const passing = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(wing, nose.clone().cross(wing), nose));
  let w = 1, h = 1, gone = false, held = -1, before = 0, swing = 0, room: Room | undefined;
  const at = v(0, 0, 0), look = v(0, 0, 0), spot = v(0, 0, 0), up = v(0, 1, 0), aim = new THREE.Object3D();
  const draw = (now: Room, time: number, pace: number) => {
    room = now;
    const step = clamp(time - before, 0, 0.1), views = upright ? VIEWS.tall : VIEWS.wide; before = time;
    const [a, b, k] = now.near > 0 ? [views[1], views[2], now.near] : [views[0], views[1], now.wall];
    at.lerpVectors(a[0], b[0], k); look.lerpVectors(a[1], b[1], k); const aspect = w / h, roomy = upright ? mix(Math.max(aspect / 0.462, 1), 1, now.wall) : 1; // a stouter upright screen sees more of the desk
    const half = mix(a[2], b[2], k) * roomy, tan = half / (upright ? aspect : Math.min(aspect, 16 / 9));
    const raise = (upright ? Math.max(2.95 - 0.78 * tan * at.z, 0) : Math.max(tan * at.z - 2.5, 0)) * now.wall * (1 - now.near); at.y += raise; look.y += raise; // the top row clear of the bar, the desk out of sight
    eye.position.copy(at); eye.lookAt(look); eye.fov = 2 * Math.atan(tan) * 180 / Math.PI; eye.aspect = aspect; eye.updateProjectionMatrix(); eye.updateMatrixWorld();

    // the lamp goes along the rack from right to left and stops over the first key
    const x = mix(upright ? 1.6 : 2.6, spots[FIRST].x, ease(now.lamp)), closer = now.near, lift = upright ? mix(1.41 * now.wall, 1.42, closer) : 0;
    lamp.position.set(x + 0.9, 4.7 - closer * 0.6 + lift, 4.4); lamp.target.position.set(x - 0.15, mix(-0.35, 0, closer) + lift, 0.3); lamp.angle = mix(0.5, 0.36, Math.min(now.wall, 1)); lamp.intensity = 4.4 + 0.12 * Math.sin(time * 1.3) + 0.08 * Math.sin(time * 3.1);

    swing = Math.max(swing * Math.exp(-step * 1.1), Math.min(pace * 0.05, 0.1)); // the scroll sets the keys swinging, and they settle by themselves
    keys.forEach((it, n) => {
      const goal = n === held ? 1 : 0; it.held += (goal - it.held) * (1 - Math.exp(-step * (goal ? 8 : 10))); if (Math.abs(goal - it.held) < 0.0005) it.held = goal;
      const calm = 1 - it.held, sway = (0.006 + swing) * calm, turn = Math.max(it.held, n === FIRST ? now.turn : 0);
      it.all.rotation.z = it.lean * (1 - turn) + sway * Math.sin(time * it.beat * 2.4 + it.late);
      it.key.rotation.z = 0.23 + sway * 0.7 * Math.sin(time * it.beat * 2.4 + it.late - 0.7); it.tag.rotation.z = -0.12 * (1 - turn) + sway * 0.9 * Math.sin(time * it.beat * 2.4 + it.late - 0.5);
      it.tag.rotation.y = 0.75 * Math.sin(2 * Math.PI * turn) * (1 - turn); it.tag.position.z = 0.05 + 0.2 * Math.sin(Math.PI * turn); // a swing through the light, back to its logo
      it.all.position.copy(it.home);
      if (it.held > 0) { // into the hand: near enough to read, and clear of the bar, the words and the edges
        spot.set(it.home.x - 0.05, it.home.y - 0.56, it.home.z + 0.05).applyMatrix4(eye.matrixWorldInverse);
        const wish = upright ? Math.min(w * 0.6, 260) : Math.min(h * 0.33, w * 0.2, 320), away = Math.min(2 * R * h / (2 * tan * wish), -spot.z - 0.35), r = wish / 2 + 20;
        const sx = clamp((spot.x / -spot.z / tan / aspect + 1) / 2 * w, upright ? r : Math.max(r, w * 0.36), w - r - wish * 0.26), sy = clamp((1 - spot.y / -spot.z / tan) / 2 * h, r + 100, upright ? h * 0.56 - r : h - r - 40);
        spot.set((sx / w * 2 - 1) * tan * aspect * away, (1 - sy / h * 2) * tan * away, -away).applyMatrix4(eye.matrixWorld);
        it.all.position.lerp(spot.sub(aim.position.set(-0.05, -0.56, 0.05)), it.held);
      }
    });

    const { path, to } = routes[upright ? 'tall' : 'wide'], t = 1 - (1 - now.fly) ** 1.7;
    path.getPointAt(t, plane.position); path.getTangentAt(t, spot).lerp(to, ease(clamp(t * 2.2 - 1.2, 0, 1)));
    aim.position.copy(plane.position); aim.up.copy(up); aim.lookAt(spot.add(plane.position)); plane.quaternion.copy(aim.quaternion);
    plane.rotateZ(mix(0.5 * Math.sin(t * Math.PI * 1.7), 0.36, ease(clamp(t * 4 - 3, 0, 1)))); bell.visible = !upright; plane.visible = now.fly > 0;
    // it starts exactly where the plane over the coast went into the keyhole, just as large and in the same daylight
    const far = eye.position.z - path.points[0].z, long = PASS.long[upright ? 'tall' : 'wide'], small = long * 2 * tan * far / LONG, near = ease(clamp(t * 2.5, 0, 1));
    first.set(((HOLE.x * 2 - 1) * aspect - 0.26 * long) * tan * far, (1 - HOLE.y * 2) * tan * far, -far).applyMatrix4(eye.matrixWorld);
    plane.position.addScaledVector(first.sub(path.points[0]), (1 - t) ** 2);
    plane.quaternion.copy(turned.copy(eye.quaternion).multiply(passing).slerp(plane.quaternion, near)); plane.scale.setScalar(mix(small, upright ? 0.8 : 1, t));
    plane.material.emissive.setRGB(mix(0.62, 0.2, near), mix(0.6, 0.165, near), mix(0.57, 0.125, near));
    gl.render(scene, eye);
  };

  /** The key under a point of the canvas, or -1. The one that is held keeps both its place on the rack and the place it came to. */
  const under = (x: number, y: number) => {
    const far = (at0: THREE.Vector3) => { // in radiuses of a tag
      spot.set(-0.05, -0.56, 0.05).add(at0).applyMatrix4(eye.matrixWorldInverse); const tan = Math.tan(eye.fov * Math.PI / 360), px = h / 2 / tan / -spot.z;
      return spot.z > -0.3 ? 9 : Math.hypot(w / 2 + spot.x * px - x, h / 2 - spot.y * px - y) / (R * px);
    };
    if (held >= 0 && Math.min(far(keys[held].all.position), far(keys[held].home)) < 1.15) return held;
    return keys.reduce((best, it, n) => { const d = far(it.home); return d < best.d ? { d, n } : best; }, { d: 1.15, n: -1 }).n;
  };
  const hold = (n: number) => { held = n; };
  const size = (nw: number, nh: number) => {
    w = nw; h = nh;
    gl.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(4.2e6 / (w * h)))); gl.setSize(w, h, false);
    if (room) draw(room, before, 0);
  };
  const bad = (e: Event) => { e.preventDefault(); lost(); };
  canvas.addEventListener('webglcontextlost', bad);
  (async () => {
    const marks = logos.map((name) => Object.assign(new Image(), { src: `/v5/keys/logos/${name}.svg` })), [res] = await Promise.all([fetch('/v5/keys/wood.webp'), ...marks.map((m) => m.decode())]);
    if (!res.ok) throw new Error('wood');
    grain.image = await createImageBitmap(await res.blob()); grain.needsUpdate = true;
    engrave(marks);
    await gl.compileAsync(scene, eye);
    if (!gone) ready();
  })().catch(() => { if (!gone) lost(); });
  const stop = () => { gone = true; canvas.removeEventListener('webglcontextlost', bad); bin.forEach((it) => it.dispose()); lamp.dispose(); gl.dispose(); };
  return { draw, size, stop, under, hold };
}
