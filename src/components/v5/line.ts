// The one line of "The Regent difference", drawn on a 2D canvas. t runs in hundredths of a screen: the horizon loosens into a
// route, lifts into a bridge whose towers close up into a doorway, and then we go through the door. Difference.tsx has the words.

/** The length of the story, and where the page settles in it. */
export const LAST = 290;
export const HALTS = [[56, 74], [128, 146], [226, 238], [LAST, Infinity]];

const INK = '#192229', PAGE = '#fffaf4';
// The route as the control points of a smooth curve, traced from the approved mockups, wide and upright: thousandths of the width, and of the height it may use.
const WIDE = [[-153, -3], [-84, 1], [-12, 0], [58, 1], [129, -1], [199, 11], [271, 7], [337, 82], [395, 281], [398, 563], [323, 708], [249, 636], [254, 303], [312, 139], [385, 119], [454, 211], [499, 425], [526, 670], [568, 890], [658, 893], [671, 609], [622, 329], [728, 167], [734, 462], [772, 749], [819, 512], [806, 118], [881, 340], [913, 579], [930, 130], [978, 17], [1059, -19], [1120, 29], [1219, -111]];
const TALL = [[-221, 4], [-101, -1], [14, 1], [132, -3], [244, 29], [346, 101], [367, 224], [315, 343], [171, 341], [129, 215], [183, 96], [308, 75], [418, 117], [510, 197], [535, 320], [528, 434], [514, 560], [529, 666], [590, 798], [717, 779], [751, 638], [706, 535], [658, 423], [650, 303], [761, 197], [828, 299], [825, 477], [919, 446], [920, 281], [928, 191], [928, 48], [1034, -18], [1159, 19], [1252, -69]];
const APEX = 0.565; // the highest point of the route, as a share of its length

type XY = [number, number];
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const part = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const soft = (k: number) => k * k * (3 - 2 * k);
const wave = (k: number, at: number, width: number) => k <= 0 ? 0 : soft(clamp((k * (1 + width) - at) / width)); // a change that runs along the line instead of happening everywhere at once

const spline = (c: number[][], u: number): XY => {
  const n = c.length - 3, i = Math.min(n - 1, Math.max(0, Math.floor(u * n))), f = u * n - i;
  const w = [(1 - f) ** 3, 3 * f ** 3 - 6 * f * f + 4, -3 * f ** 3 + 3 * f * f + 3 * f + 1, f ** 3];
  return [0, 1].map((k) => w.reduce((sum, v, j) => sum + v * c[i + j][k], 0) / 6000) as XY;
};

/** The light on the ground goes on a canvas of its own, so that the words can stand between it and everything else. */
export function artist(canvas: HTMLCanvasElement, photo: HTMLImageElement, ground = canvas) {
  const g = canvas.getContext('2d')!, low = ground.getContext('2d')!;
  let W = 1, H = 1, h = 1, A = 1, L = 0, tall = false, X = (v: number) => v;
  let route: XY[] = [];
  let span = { a: 0, b: 1, top: 1, deck: 0, thick: 1, side: 1, step: 1 }; // the bridge: its two towers, heights above the line, half a tower, how far the outer cables reach, between two hangers
  let door = { x: 0, w: 1, top: 0, r: 1, high: 1 }, far = 1;

  /** The width and height of the drawing, where its line stands, and whether it has to share the width with the words. */
  const size = (width: number, height: number, line: number, half: boolean) => {
    const dpr = Math.min(devicePixelRatio, 2);
    W = width; H = height; h = line; tall = W / H <= 0.8; L = half ? W * 0.47 : 0;
    for (const c of [g, low]) { c.canvas.width = W * dpr; c.canvas.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); }
    A = h - (tall ? 92 : half ? 84 : Math.max(112, H * 0.138)); // clear of the bar
    X = (v) => L + v * (W - L);
    route = Array.from({ length: 701 }, (_, i) => { const [x, y] = spline(tall ? TALL : WIDE, i / 700); return [X(x), Math.min(h, h - y * A)]; });

    const w = Math.min(A * (tall ? 0.487 : 0.707), (W - L) * 0.48), high = A * (tall ? 0.885 : 1), out = w * 0.4 + w / 2 + 24;
    const mid = Math.min(X(tall ? 0.505 : 0.678), W - out);
    door = { x: mid - w / 2, w, top: h - high, r: w / 2, high };
    // how much larger the door has to be before the screen fits inside it
    for (far = 1; ; far *= 1.04) {
      const a = W / 2 / far, b = H / 2 / far;
      if (a < door.r && 0.45 * high > b && high * 0.55 - door.r + Math.sqrt(door.r ** 2 - a * a) > b) break;
    }

    const a = X(tall ? 0.246 : 0.299), b = X(tall ? 0.754 : 0.757);
    span = { a, b, top: A * (tall ? 0.68 : 0.92), deck: A * (tall ? 0.115 : 0.204), thick: Math.min(A * 0.0445, (b - a) * 0.045), side: (b - a) * 0.52, step: (W - L) * (tall || L ? 0.028 : 0.0153) };
  };

  const trace = (p: XY[], more = false) => { if (!more) g.beginPath(); p.forEach(([x, y], i) => (i || more ? g.lineTo(x, y) : g.moveTo(x, y))); };
  const stroke = (width: number, ...p: XY[]) => { g.lineWidth = width; trace(p); g.stroke(); };
  const arch = (p: { moveTo(x: number, y: number): void; lineTo(x: number, y: number): void }) => {
    const { x, w, top, r } = door;
    p.moveTo(x, h);
    for (let i = 0; i <= 90; i++) p.lineTo(x + r - r * Math.cos(Math.PI * i / 90), top + r - r * Math.sin(Math.PI * i / 90));
    p.lineTo(x + w, h);
  };
  // A point of the door leaf, f of its width from the hinge on the right, y down from the top, the door open by that angle.
  const leaf = (f: number, y: number, angle: number): XY => {
    const near = 1 + 0.12 * f * Math.sin(angle), eye = door.top + door.high * 0.25;
    return [door.x + door.w - f * door.w * Math.cos(angle), eye + (door.top + y - eye) * near];
  };

  const ball = (x: number, y: number, r: number) => {
    if (r < 0.1) return;
    const fill = g.createLinearGradient(0, y - r, 0, y + r);
    fill.addColorStop(0, '#ffb04d'); fill.addColorStop(1, '#e2572b');
    g.fillStyle = fill;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  };

  /** Draws the moment t. Once we move through the door it returns the outline of the photo, for the words that turn white on it. */
  const draw = (t: number): string => {
    if (!route.length) return ''; // not measured yet
    g.clearRect(0, 0, W, H); low.clearRect(0, 0, W, H);
    g.lineJoin = 'round'; g.lineCap = 'round';
    const unit = Math.min(A, W * 1.2), thick = tall || L ? 2 : 2.6;

    // the line at u, a share of the route's length
    const loose = part(t, 0, 54), lie = (t - 76) / 40;
    const along = (u: number): XY => {
      const [rx, ry] = route[Math.round(u * 700)], k = wave(loose, u, 0.55) * (1 - wave(lie, u, 0.4));
      return [mix(X(mix(-0.084, 1.12, u)), rx, k), mix(h, ry, k)];
    };

    const angle = soft(part(t, 192, 226)) * 1.982; // to 113 degrees
    const spot = (): [number, number, number] => {
      const u = mix(0.01, APEX, 1 - (1 - part(t, 2, 62)) ** 1.6) + part(t, 62, 80) * 0.012;
      const i = u * 700, [p, q] = [along(Math.floor(i) / 700), along(Math.ceil(i) / 700)], f = i % 1;
      const rides: XY = [mix(p[0], q[0], f), mix(p[1], q[1], f)], held = route[Math.round((APEX + 0.012) * 700)];
      const small = unit * (tall ? 0.028 : 0.045) * soft(part(t, 0, 10));
      if (t < 78) return [...rides, small];
      const behind: XY = tall ? [X(0.5), h - A * 0.2] : [X(0.528), h - A * 0.36], big = unit * (tall ? 0.162 : 0.309); // going down behind the bridge
      const up = soft(part(t, 78, 120));
      if (t < 148) return [mix(held[0], behind[0], up), mix(held[1], behind[1], up) - Math.sin(up * Math.PI) * A * 0.05, mix(small, big, up)];
      const knob = leaf(0.82, door.high * 0.58, angle), on = soft(part(t, 148, 186));
      return [mix(behind[0], knob[0], on), mix(behind[1], knob[1], on), mix(big, unit * (tall ? 0.0135 : 0.021), 1 - (1 - on) ** 2)];
    };
    const sun = spot(), front = t < 90 || t > 172;

    // through the door
    const go = part(t, 240, LAST), near = far ** (go * go * (3 - 2 * go)), k = far > 1 ? (1 - 1 / near) / (1 - 1 / far) : 0;
    const from: XY = [door.x + door.r, h - door.high * 0.45], to: XY = [mix(from[0], W / 2, k), mix(from[1], H / 2, k)];
    const zoomed = ([x, y]: XY): XY => [to[0] + (x - from[0]) * near, to[1] + (y - from[1]) * near];
    for (const c of new Set([g, low])) { c.save(); c.translate(...to); c.scale(near, near); c.translate(-from[0], -from[1]); }
    g.lineWidth = mix(2, thick, part(t, 0, 20)) / near * Math.min(near, 2);
    g.strokeStyle = INK;

    let shape = '';
    if (t < 190) {
      const free = -0.084 + 1.204 * (1.4 * (t - 76) / 40 - 0.4), shut = soft(part(t, 148, 188));
      // Everything about the bridge is a height above the line, and it only rises where the route has already lain down.
      const grown = (x: number) => t < 148 ? soft(clamp((free - x / W) / 0.5)) : 1;
      const { a, b, top, deck, thick: half, side, step } = span, line = g.lineWidth, leg = door.high - door.r;
      // beside the words on a sideways phone the road climbs from the ground after them, never through them
      const ramp = (x: number) => L ? soft(clamp((x - L + W * 0.075) / (W * 0.105))) : 1;
      const road = (x: number, k = 1) => h - deck * k * (1 - shut) * grown(x) * ramp(x), foot = [mix(a, door.x, shut), mix(b, door.x + door.w, shut)];
      if (!front) ball(...sun); // whole, behind the bridge
      if (free > 0) {
        const tip = mix(top, leg, shut), gap = A * 0.037;
        // the cable between the towers hangs, and swings up into the arch of the door
        const hang = (v: number): XY => {
          const x = mix(a, b, v), up = deck + gap + (top - deck - gap) * (2 * v - 1) ** 2;
          return [mix(x, door.x + door.r - door.r * Math.cos(Math.PI * v), shut), h - mix(up * grown(x), leg + door.r * Math.sin(Math.PI * v), shut)];
        };
        const fall = (i: number, u: number): XY => { // the outer cables, from the top of a tower down to the road
          const x = foot[i] + (i ? 1 : -1) * side * u * (1 - shut);
          return [x, mix(road(x), h - tip * grown(foot[i]), (1 - u) ** 1.7)];
        };
        const seen = ([x]: XY) => x > -9 && x < Math.min(W, t < 148 ? free * W : W) + 9;
        const many = Array.from({ length: 81 }, (_, i) => i / 80), lift = soft(clamp(shut * 2)); // the hangers draw up into their cable
        const ropes = [...Array.from({ length: Math.round((b - a) / step) - 1 }, (_, i) => hang((i + 1) / Math.round((b - a) / step))), ...[0, 1].flatMap((i) => Array.from({ length: Math.floor(side / step) }, (_, n) => fall(i, (n + 1) * step / side)))];
        for (const p of ropes) if (seen(p) && lift < 1 && road(p[0]) - p[1] > 3) stroke(line * 0.36, p, [p[0], mix(road(p[0]), p[1], lift)]);
        for (const p of [many.map(hang), many.map((u) => fall(0, u)), many.map((u) => fall(1, u))]) stroke(line, ...p.filter(seen));
        const way = many.map((u) => u * W).filter((x) => seen([x, 0]));
        if (shut < 1) {
          const over = way.map((x): XY => [x, road(x)]), under = way.map((x): XY => [x, road(x, 0.885)]);
          trace([...over, ...[...under].reverse()]); g.fillStyle = PAGE; g.fill(); // solid, so the sun stays behind it
          stroke(line, ...over); stroke(line * 0.5, ...under);
        }
        foot.forEach((x) => { // the towers grow thin and become the two sides of the door
          const w = half * (1 - shut), up = tip * grown(x) + 8 * (1 - shut) * grown(x), i = w * 0.52;
          if (up < 1) return;
          trace([[x - w, h], [x - w, h - up], [x + w, h - up], [x + w, h]]);
          g.fillStyle = PAGE; g.fill(); g.lineWidth = line; g.stroke();
          if (i < 1.5) return;
          g.lineWidth = line * 0.55;
          for (const [from, to] of [[0.24, 0.4], [0.46, 0.67], [0.73, 0.94]]) {
            if ((to - from) * up < i * 1.2) continue;
            g.beginPath(); g.moveTo(x - i, h - up * from); g.lineTo(x - i, h - up * to + i); g.arc(x, h - up * to + i, i, Math.PI, 0); g.lineTo(x + i, h - up * from); g.closePath(); g.stroke();
          }
        });
        g.lineWidth = line;
      }
      g.beginPath(); g.moveTo(-9, h);
      if (t < 148) trace(route.map((_, i) => along(i / 700)), true);
      g.lineTo(W + 9, h); g.stroke();
      if (front) ball(...sun);
    } else {
      const { x, w, top, high } = door, open = soft(part(t, 192, 226)), gap = Math.min(x + w, leaf(1, high, angle)[0]), inside = new Path2D();
      const deep = Math.min((H - h) * (tall ? 0.34 : 0.63), high * 0.55), glow = low.createLinearGradient(0, h, 0, h + deep);
      glow.addColorStop(0, `rgb(66 150 132 / ${0.8 * open})`); glow.addColorStop(1, 'rgb(66 150 132 / 0)'); // the color of the water in the photo
      low.fillStyle = glow;
      low.beginPath(); low.moveTo(x, h); low.lineTo(gap, h); low.lineTo(gap + w * 0.22 * open, h + deep); low.lineTo(x - w * 0.18 * open, h + deep); low.fill();
      arch(inside);
      if (photo.naturalWidth) { // it grows less than the door does, so it stays far away until we are in
        g.save(); g.clip(inside); g.translate(...from); g.scale(1 / near, 1 / near); g.translate(-to[0], -to[1]);
        const [ax, ay] = zoomed([x, top]), [bx, by] = zoomed([x + w, h]), box = [Math.max(0, ax), Math.max(0, ay), Math.min(W, bx), Math.min(H, by)];
        const ratio = photo.naturalWidth / photo.naturalHeight, full = Math.max(W, H * ratio), first = Math.max(high * ratio, w) * 1.12;
        const iw = Math.max(mix(first, full, k), box[2] - box[0], (box[3] - box[1]) * ratio), ih = iw / ratio;
        const keep = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
        g.drawImage(photo, keep(mix(x + (w - first) * 0.6, (W - full) * (tall ? 0.6 : 0.5), k), box[2] - iw, box[0]), keep(mix(top + (high - first / ratio) * 0.6, (H - full / ratio) * 0.62, k), box[3] - ih, box[1]), iw, ih);
        if (go) { // the shade the white words and the bar stand on
          const shade = g.createLinearGradient(0, 0, 0, H);
          for (const [at, a] of [[0, 0.45], [0.22, 0], [0.45, 0], [0.9, 0.75], [1, 0.75]]) shade.addColorStop(at, `rgb(2 26 26 / ${a * go})`);
          g.fillStyle = shade; g.fillRect(0, 0, W, H);
        }
        g.restore();
      }
      g.globalAlpha = 1 - part(t, 240, 252); // the line would run through the words as it comes closer
      g.beginPath(); g.moveTo(-W, h); g.lineTo(x, h); g.moveTo(x + w, h); g.lineTo(W * 2, h); g.stroke();
      g.globalAlpha = 1;
      g.beginPath(); arch(g); g.stroke();
      const edge = Array.from({ length: 61 }, (_, i): XY => leaf(1 - (1 - Math.cos(Math.PI * i / 60)) / 2, door.r * (1 - Math.sin(Math.PI * i / 60)), angle));
      trace([leaf(0, high, angle), leaf(1, high, angle), ...edge]); g.closePath();
      g.fillStyle = PAGE; g.fill();
      trace([leaf(1, high, angle), ...edge, leaf(0, high, angle), leaf(1, high, angle)]); g.stroke();
      ball(...sun);
      if (go) arch({ moveTo: (a, b) => { shape += `M${zoomed([a, b])}`; }, lineTo: (a, b) => { shape += `L${zoomed([a, b])}`; } });
    }
    for (const c of new Set([g, low])) c.restore();
    return shape;
  };

  return { size, draw };
}
