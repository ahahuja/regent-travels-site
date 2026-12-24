// The living picture behind /v5, drawn every frame: sky, sea, the sun that becomes a balloon, the valley it leads to,
// the lagoon that valley gives way to, the northern night after its sunset, the ice
// where the light comes back, the mountain lake that ice came from, the grassland the lake dries into,
// the citadel that stands above its own clouds, and the Earth itself once we have climbed high enough.
// One unit is the screen height, and (0, 0) is the middle of the horizon.
export const frag = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes;
uniform float uTime, uHorizon, uDay, uHeat, uSky, uLand, uZoom;
uniform float uNoon, uAir, uTide, uGlide; // the lagoon: its palette, its sky opening, its water arriving, and our way across it
uniform float uNorth, uGlow; // the north: mountains rising out of the dark, then the lights above them
uniform float uPolar, uDrift, uDeep; // the south: its long dawn, the iceberg arriving, and the water clearing under it
uniform float uAlps, uTrain; // the Alps coming out of the mist, and where the front of the train is
uniform float uWild, uHerd; // the grass coming up, and how far along the line the herd has walked
uniform vec2 uCalf;  // the calf keeps its own pace: where it is, and how far it has walked
uniform float uFog, uInca; // cloud climbing over the grass, then sinking until the citadel stands clear of it
uniform float uSpace; // the climb: the peaks sink, the line bends, the sky goes black
uniform vec3 uStir;  // where the visitor pulls the lights, or shines one under water: x, y, strength
uniform vec3 uSun;   // x, y, radius
uniform sampler2D uValley, uBalloon, uIsland, uMountains, uIce, uPeaks, uWalk, uTree, uInti, uEarth;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p, int n) {
  float a = .5, s = 0.;
  for (int i = 0; i < n; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.; a *= .5; }
  return s;
}
vec3 three(vec3 a, vec3 b, vec3 c, float t) { return t < .5 ? mix(a, b, t * 2.) : mix(b, c, t * 2. - 1.); }

// Sky colour in linear light. p.y is the height above the horizon. The sea reflects this same sky.
vec3 air(vec2 p, int detail) {
  float y = max(p.y, 0.);
  vec3 low  = three(vec3(.30, .075, .035), vec3(.95, .34, .10), vec3(.92, .50, .24), uDay);
  vec3 mid  = three(vec3(.055, .040, .085), vec3(.42, .22, .20), vec3(.50, .36, .32), uDay);
  vec3 high = three(vec3(.006, .012, .035), vec3(.055, .095, .19), vec3(.13, .22, .36), uDay);
  // Midday is the same sky with the milk of the valley morning still in it. Lower the sun and it warms again.
  float n = uNoon * smoothstep(.45, .95, uDay);
  low = mix(low, vec3(.80, .66, .47), n); mid = mix(mid, vec3(.27, .56, .72), n); high = mix(high, vec3(.036, .20, .44), n);
  // Far from the last sunset the red leaves the line and the night turns blue.
  low = mix(low, vec3(.020, .050, .075), uNorth); mid = mix(mid, vec3(.012, .030, .062), uNorth); high = mix(high, vec3(.005, .011, .034), uNorth);
  // Polar dawn: rose on the line under a cold, clean blue.
  float s = .55 + uDay * 1.25;
  low = mix(low, vec3(.92, .47, .36) * s, uPolar); mid = mix(mid, vec3(.27, .25, .39) * s, uPolar); high = mix(high, vec3(.030, .065, .155) * s, uPolar);
  // Alpine morning. Lower the sun and it goes back to first light on the peaks.
  float m = uAlps * smoothstep(.25, .8, uDay);
  low = mix(low, vec3(.80, .66, .50), m); mid = mix(mid, vec3(.36, .53, .66), m); high = mix(high, vec3(.085, .22, .42), m);
  // Dust and gold over the grassland.
  float w = smoothstep(0., .75, uWild), dusk = .30 + uDay * 1.15;
  low = mix(low, vec3(1.05, .50, .17) * dusk, w); mid = mix(mid, mix(vec3(.30, .13, .12), vec3(.66, .43, .24), uDay), w); high = mix(high, mix(vec3(.05, .055, .13), vec3(.24, .29, .33), uDay), w);
  // First light in the Andes: rose and apricot under a clean blue.
  float a = smoothstep(.1, .9, uFog), early = .35 + uDay * .95;
  low = mix(low, vec3(.98, .50, .27) * early, a); mid = mix(mid, vec3(.42, .38, .42) * early, a); high = mix(high, vec3(.075, .155, .30) * early, a);
  vec3 c = mix(mix(low, mid, smoothstep(0., .22, y)), high, smoothstep(.12, .75, y));
  vec2 q = p - uSun.xy;
  float near = exp(-length(q * vec2(.55, 1.5)) * 3.4);
  c += mix(low, vec3(.95, .90, .80), n) * near * (.5 + uHeat * .8);
  // Long, thin cloud lying in perspective, lit from below near the sun.
  if (detail > 0) {
    vec2 k = vec2(p.x, 1.) / (y + .11);
    float d = fbm(k * vec2(.55, 1.5) + vec2(uTime * .006, 3.), detail);
    float cl = smoothstep(.50, .80, d) * smoothstep(.015, .13, y);
    vec3 lit = mix(mid * .75, low * 1.5 + vec3(.12, .03, .0), clamp(near * 1.7 + .15, 0., 1.));
    lit = mix(lit, vec3(1.0, .90, .78), n * .85);
    c = mix(c, lit, cl * .75);
  }
  return c;
}

// The valley photograph, with its horizon laid on ours. Near ground moves faster than far ground as we travel in.
vec3 valley(vec2 p) {
  float near = smoothstep(.0, .42, -p.y);
  p.x /= 1. + uZoom * (.03 + near * .34);
  p.y /= 1. + uZoom * (p.y > 0. ? .03 : .03 + near * .30);
  float aspect = 1.5, tall = max(1.28, uRes.x / uRes.y / aspect * 1.04);
  vec2 uv = vec2(.5 + (p.x + .04) / (tall * aspect), .497 - p.y / tall);
  vec3 c = texture(uValley, clamp(uv, .002, .998)).rgb;
  float day = smoothstep(.15, .95, uDay); // evening comes to it too
  return pow(c, vec3(2.2)) * 1.05 * mix(vec3(.20, .085, .10), vec3(1.), day);
}

// Sun and balloon are one body: a white-hot disc that cools until the cloth shows. Returns colour and cover.
vec4 body(vec2 p, float soft) {
  vec2 q = p - uSun.xy;
  float r = uSun.z, d = length(q);
  float disc = 1. - smoothstep(r - soft, r + soft, d);
  vec2 uv = vec2(.494 + q.x / r * .341, .425 - q.y / r * .333);
  vec4 b = vec4(0);
  if (uHeat < .999 && uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1.) b = texture(uBalloon, uv);
  float cool = 1. - uHeat;
  float cover = mix(disc, b.a, smoothstep(.12, .5, cool));
  cover = max(cover, disc * (1. - smoothstep(.3, .75, cool)));
  vec3 cloth = pow(max(b.rgb, 0.), vec3(2.2)) * vec3(1.5, 1.22, 1.0);
  cloth *= .8 + .5 * smoothstep(-r, r, q.x * .8 - q.y * .3);
  // Light still burning inside the envelope, strongest low down and through the pale panels.
  float ember = smoothstep(1.0, .35, cool);
  vec3 inside = vec3(3.4, 1.0, .16) * (cloth + .10) * (1. + 1.4 * smoothstep(.2, -1., q.y / r)) * ember;
  float wide = mix(.25, .7, uNoon);
  float burn = smoothstep(uHeat * 1.5 - wide, uHeat * 1.5 + wide, dot(b.rgb, vec3(.33)) + .28 * (d / r));
  vec3 hot = mix(vec3(1.9, .56, .15), vec3(2.6, 1.15, .52), smoothstep(-1., 1., q.y / r)) * mix(1., 1.35, uDay);
  hot = mix(hot, vec3(3.6, 2.7, 1.75), uNoon * smoothstep(.45, .95, uDay));
  hot = mix(hot, vec3(3., 1.9, 1.15), uPolar);
  vec3 c = mix(hot, cloth + inside, max(burn * smoothstep(.0, .18, cool), smoothstep(.7, .95, cool)));
  return vec4(c, cover);
}

// A low island standing on the line, softened by the air in front of it.
vec4 island(vec2 p) {
  float wide = .60 + uGlide * .22;
  vec2 uv = vec2(.5 + (p.x + .36) / wide, 1. - p.y / (wide * .1661));
  if (uv.x < 0. || uv.x > 1. || uv.y < 0.) return vec4(0);
  vec4 c = texture(uIsland, vec2(uv.x, min(uv.y, .995)));
  vec3 g = pow(c.rgb, vec3(2.2)) * mix(vec3(.9, .42, .26), vec3(1.05), smoothstep(.5, .95, uDay));
  g = mix(g, mix(vec3(.50, .24, .13), vec3(.95, .84, .66), smoothstep(.5, .95, uDay)), smoothstep(.955, .985, uv.y) * smoothstep(.05, .30, uv.x) * smoothstep(.97, .55, uv.x) * .85); // sand
  return vec4(mix(g, air(vec2(p.x, .02), 0), .16), c.a);
}

// Lofoten stands up out of the sea, lit by the snow and by whatever the sky is doing.
vec4 mountains(vec2 p) {
  float wide = max(1.7, uRes.x / uRes.y * 1.06), tall = wide * .1158;
  vec2 uv = vec2(.5 + p.x / wide, 1. - p.y / tall - (1. - smoothstep(.25, 1., uNorth)));
  if (uv.x < 0. || uv.x > 1. || uv.y < 0.) return vec4(0);
  vec4 c = texture(uMountains, vec2(uv.x, min(uv.y, .995)));
  vec3 g = pow(c.rgb, vec3(2.2)) * (vec3(.10, .15, .25) + vec3(.07, .19, .13) * uGlow);
  float haze = smoothstep(.0, .6, uPolar); // they stay behind in the morning haze
  return vec4(mix(g, air(vec2(p.x, .02), 0), .22 + .35 * smoothstep(.55, 1., uv.y)), c.a * (1. - haze));
}

// One iceberg for the whole scene. at is its middle on the line; a negative width turns it round.
vec4 berg(vec2 p, float at, float wide) {
  vec2 uv = vec2(.5 + (p.x - at) / wide, 1. - p.y / (abs(wide) * .37));
  if (uv.x < 0. || uv.x > 1. || uv.y < 0.) return vec4(0);
  vec4 c = texture(uIce, vec2(uv.x, min(uv.y, .995)));
  return vec4(pow(c.rgb, vec3(2.2)), c.a);
}
float berth() { return uRes.x / uRes.y * .20 + (1. - uDrift) * 1.5; }

vec3 ice(vec2 p, vec3 c) {
  vec3 fog = air(vec2(p.x, .03), 0);
  // Two more, far off, already half sky.
  vec4 a = berg(p, -.52 + (1. - uDrift) * .5, -.34), b = berg(p, -.80 + (1. - uDrift) * .4, .12);
  float show = smoothstep(.35, .9, uPolar);
  c = mix(c, mix(a.rgb * .55, fog, .62), a.a * show); c = mix(c, mix(b.rgb * .5, fog, .78), b.a * show);
  vec4 g = berg(p, berth(), .86);
  // Low sun catches the side that faces it and leaves the rest blue.
  float lum = dot(g.rgb, vec3(.3, .5, .2)), side = smoothstep(.32, .62, lum) * smoothstep(.55, -.25, p.x - berth());
  vec3 lit = g.rgb * mix(vec3(.50, .60, .86), vec3(1.55, 1.06, .86), side) * (.55 + uDay * 1.0);
  return mix(c, mix(lit, fog, .10 + .16 * smoothstep(.06, .0, p.y)), g.a);
}

// A red train on the lake shore. Four coaches, drawn from the front backwards.
vec4 train(vec2 p, float soft) {
  float back = uTrain - p.x, k = floor(back / .152), x = back - k * .152;
  if (k < 0. || k > 3. || p.y < 0. || p.y > .045) return vec4(0);
  float nose = k < .5 ? max(0., p.y - .012) * .55 : 0., tail = k > 2.5 ? max(0., p.y - .012) * .55 : 0.;
  float cover = smoothstep(.0015 - soft, .0015 + soft, x - nose) * smoothstep(.1505 + soft, .1505 - soft, x + tail);
  float body = cover * smoothstep(.0055 - soft, .0055 + soft, p.y) * smoothstep(.0345 + soft, .0345 - soft, p.y);
  float light = .45 + uDay * .65;
  vec3 red = vec3(.47, .028, .026) * (.72 + .5 * smoothstep(.006, .03, p.y));
  vec3 c = mix(red, vec3(.62, .60, .56), smoothstep(.0305 - soft, .0305 + soft, p.y)); // pale roof
  c = mix(c, vec3(.80, .74, .64), smoothstep(.0009 + soft, .0009, abs(p.y - .0125)) * .8);
  // Tall windows holding a piece of the sky, with two doors to a coach.
  float w = fract((x - .008) / .0152), n = floor((x - .008) / .0152), pane = soft / .0152;
  float glass = smoothstep(.10 - pane, .10 + pane, w) * smoothstep(.90 + pane, .90 - pane, w) * smoothstep(.0165 - soft, .0165 + soft, p.y) * smoothstep(.0275 + soft, .0275 - soft, p.y);
  if (n < 0. || n > 8.) glass = 0.;
  c = mix(c, mix(vec3(.03, .045, .06), vec3(.42, .56, .66), smoothstep(.2, .95, w * .5 + (p.y - .0165) * 45.)) , glass);
  c = mix(c, vec3(1.8, 1.05, .45), glass * smoothstep(.6, .25, uDay) * .8); // lamps on, early
  if (n == 2. || n == 6.) c = mix(c, vec3(.70, .66, .60), smoothstep(.06 + pane, .06, min(w, 1. - w)) * smoothstep(.007, .008, p.y) * smoothstep(.030, .029, p.y));
  // Bogies, and the dark gap between coaches.
  float wheel = min(abs(x - .024), abs(x - .128));
  float under = cover * smoothstep(.0062 + soft, .0062 - soft, p.y) * max(.8, smoothstep(.0135 + soft, .0135 - soft, wheel));
  float gap = (k < 2.5 || x < .075) && (k > .5 || x > .075) ? smoothstep(.029 + soft, .029 - soft, p.y) * smoothstep(.006, .008, p.y) : 0.;
  float a = max(max(body, under), gap * step(min(x, .152 - x), .004));
  return vec4(mix(mix(vec3(.018), c * light, body), air(vec2(p.x, .04), 0), .10), a);
}

// The mist lifts off the peaks first and off the shore last.
vec3 alps(vec2 p, vec3 c, float soft) {
  float aspect = uRes.x / uRes.y, wide = max(1.75, aspect * 1.05);
  vec2 uv = vec2(.5 + (p.x + .018 * (1. - uAlps)) / wide, 1. - p.y / (wide * .2563));
  float mist = clamp(1.75 - uAlps * 2.05 + (.30 - p.y) * 1.5 + (fbm(vec2(p.x * 2.2 + uTime * .02, p.y * 7.), 3) - .5) * .7 + uWild * 3.2, 0., 1.);
  float day = smoothstep(.25, .8, uDay);
  if (uv.y > 0.) {
    vec4 t = texture(uPeaks, vec2(uv.x, min(uv.y, .995)));
    vec3 k = pow(t.rgb, vec3(2.2)), glow = vec3(.98, .42, .32) * (.25 + smoothstep(.02, .42, p.y)); // alpenglow holds to the tops
    k = k * mix(glow, vec3(1.0, .97, .92), day) + vec3(.012, .016, .024) * day;
    k = mix(k, air(vec2(p.x, .05), 0), .10 + .10 * smoothstep(.12, .0, p.y));
    c = mix(c, k, t.a * (1. - mist));
  }
  float bank = smoothstep(.0058 + soft, .0058 - soft, p.y);
  c = mix(c, vec3(.17, .155, .14) * (.6 + .6 * noise(vec2(p.x * 420., p.y * 300.))) * (.35 + .65 * day), bank * (1. - mist));
  vec4 r = train(p - vec2(0., .0045), soft);
  return mix(c, r.rgb, r.a * (1. - mist));
}

float stars(vec2 p) {
  vec2 g = p * 62., i = floor(g);
  float h = hash(i + 3.);
  if (h < .86) return 0.;
  vec2 at = .25 + .5 * vec2(hash(i + 17.), hash(i + 41.));
  float big = pow((h - .86) / .14, 5.);
  return smoothstep(.10 + big * .07, .0, length(g - i - at)) * (.22 + big * 1.6) * (.75 + .25 * sin(uTime * (1. + h * 2.) + h * 90.)) * smoothstep(.02, .3, p.y);
}

// The lights: folded curtains with a sharp lower hem, green at the foot and rose where they thin out.
vec3 aurora(vec2 p, int n) {
  vec3 c = vec3(0);
  float t = uTime, pull = uStir.z * exp(-pow((p.x - uStir.x) * 3.2, 2.));
  for (int i = 0; i < n; i++) {
    float k = float(i), x = p.x * (1.15 + k * .35) + k * 5.3 + p.y * (.22 - k * .16);
    float fold = noise(vec2(x * 1.25 + t * .035, k * 7. + t * .045)), crease = noise(vec2(x * 4.2 - t * .06, k * 3. + 20.));
    float hem = .15 + k * .105 + (fold - .5) * .36 + (crease - .5) * .07;
    hem = mix(hem, uStir.y - .05 + k * .05, pull * .55);
    float h = p.y - hem;
    float ray = n < 3 ? .45 : .72 * noise(vec2(x * 11. + fold * 9., t * .2 + k)) + .28 * noise(vec2(x * 38. + crease * 7., t * .45 + k)); // water only needs the glow
    float reach = .05 + .17 * ray * (.5 + fold);
    float v = smoothstep(-.022 - k * .06, .016, h) * exp(-max(h, 0.) / reach);
    vec3 tint = mix(vec3(.20, .74, .40), vec3(.50, .20, .42), smoothstep(.03, .30, h));
    c += tint * v * (.10 + ray * ray * 1.15) * (.06 + smoothstep(.25, .8, noise(vec2(x * 1.1 - t * .05, k + 40.)) + pull * .4)) * (1. - k * .30) * (1. + pull * 1.1);
  }
  return c * uGlow;
}

// One elephant, filmed walking and cut out frame by frame. walked is in screen heights, so no foot ever slides.
vec4 elephant(vec2 p, float at, float tall, float walked) {
  p.y += .021 + tall * .088; // soles on the ground, a little this side of the line
  vec2 q = vec2((p.x - at) / (tall * 1.5) + .5, 1. - p.y / tall);
  if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return vec4(0);
  float f = fract(walked / (tall * .32)) * 24., i = floor(f), lod = log2(267. / (tall * uRes.y));
  q = q * .98 + .01;
  float j = mod(i + 1., 24.);
  vec4 a = textureLod(uWalk, (vec2(mod(i, 6.), floor(i / 6.)) + q) / vec2(6., 4.), lod);
  vec4 b = textureLod(uWalk, (vec2(mod(j, 6.), floor(j / 6.)) + q) / vec2(6., 4.), lod);
  a = mix(a, b, smoothstep(.36, .64, f - i));
  return vec4(a.rgb, smoothstep(.18, .82, a.a)); // legs swing over rather than fade over
}

vec3 stand(vec3 c, vec4 g, float haze, vec3 dust) { // the low sun is behind them, so they are nearly dark
  vec3 k = pow(g.rgb, vec3(2.2)) * mix(vec3(.26, .14, .10), vec3(.46, .33, .24), uDay);
  return mix(c, mix(k, dust, haze), g.a);
}

vec3 shade(vec3 c, vec2 p, float at, float tall) { return c * (1. - .5 * smoothstep(1., .2, length((p - vec2(at, -.022)) / vec2(tall * .62, .011)))); }

// Trees a long way off, one nearer, and a family of elephants crossing between them.
vec3 herd(vec2 p, vec3 c) {
  vec3 dust = air(vec2(p.x, .03), 0);
  float up = smoothstep(.55, .95, uWild);
  float ridge = p.y < .06 ? .020 + .030 * fbm(vec2(p.x * 1.6 + 4., 1.), 3) : 0.;
  c = mix(c, mix(vec3(.16, .10, .09), dust, .80), smoothstep(ridge + .002, ridge - .002, p.y) * step(0., p.y) * up);
  for (int i = 0; i < 4; i++) {
    float k = float(i), tall = i == 3 ? .40 : .050 + .022 * hash(vec2(k, 3.)), at = i == 3 ? uRes.x / uRes.y * .39 : -.74 + k * .42 + .1 * hash(vec2(k, 8.));
    vec2 q = vec2((p.x - at) / (tall * 1.135) + .5, 1. - (p.y + (i == 3 ? .012 : .0)) / tall);
    if (i == 1) q.x = 1. - q.x;
    if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { vec4 t = texture(uTree, q); t.a *= up; c = stand(c, t, i == 3 ? .07 : .50, dust); }
  }
  if (uHerd > 1.69) return c;
  vec3 who[5] = vec3[5](vec3(-.44, .235, .0), vec3(-.10, .195, .37), vec3(.40, .215, .61), vec3(.78, .180, .2), vec3(1.32, .22, .8));
  for (int i = 4; i >= 0; i--) {
    float at = who[i].x + uHerd; at += 2.9 * max(0., ceil((-1.3 - at) / 2.9)); // those who leave on the left come round again
    c = shade(c, p, at, who[i].y);
    vec4 e = elephant(p, at, who[i].y, who[i].z * .2 - uHerd);
    c = stand(c, e, .04 + (.235 - who[i].y) * 1.1, dust);
  }
  c = shade(c, p, uCalf.x, .115);
  return stand(c, elephant(p, uCalf.x, .115, uCalf.y), .05, dust);
}

// Grass in rows, far to near, moved by the wind and lit from behind.
vec3 grass(vec2 p, vec3 c, int from) {
  float t = uTime, y = -p.y, aspect = uRes.x / uRes.y;
  vec3 dust = air(vec2(p.x, .02), 0);
  float ragged = (fbm(vec2(p.x * 3., p.y * 8.) + 5., 3) - .5) * .5;
  float grown = clamp((uWild * 1.75 - .35 - max(y, 0.) * 1.5 + ragged) * 2.6, 0., 1.);
  if (grown <= 0.) return c;
  float sun = exp(-abs(p.x - uSun.x) * 2.2), light = .25 + uDay * 1.15;
  vec3 gold = mix(vec3(.60, .23, .06), vec3(.86, .52, .17), uDay) * light, root = vec3(.085, .042, .016) * light;
  // Nearest row first, so whatever it hides is never drawn.
  vec3 front = vec3(0); float left = 1.;
  float base = .444;
  for (int i = 18; i >= from && left > .02; i--) {
    float k = float(i), tall = base * .72 + .012;
    float h = p.y + base + (noise(vec2(p.x * 1.4 / tall * .25, k * 5.)) - .5) * tall * .5; // no straight rows
    if (h > 0. && h < tall) {
      float v = h / tall, f = 26. / tall, near = smoothstep(.05, .42, base);
      float gust = noise(vec2(p.x * 1.6 - t * .42, k * .22 + t * .1)), clump = noise(vec2(p.x * 1.1 / tall, k * 9.));
      float x = p.x - ((gust - .3) * .75 + (clump - .5) * .9) * v * v * tall;
      float cover = 0., tip = 0., soft = max(f / uRes.y, near * .4); // the nearest grass is out of focus
      for (int j = 0; j < 2; j++) {
        float q = (x + (float(j) - .5) * v * tall * .32) * f + k * 31.7 + float(j) * 17.3, id = floor(q), r = hash(vec2(id, k + float(j) * 50.));
        float own = (mix(.35, .7, near) + mix(.65, .3, near) * r) * (.55 + .45 * clump) * grown, w = v / own;
        if (w > 1.) continue;
        float a = smoothstep(0., .22, w) * smoothstep(min(.40 * (1. - w * .85) + soft, .499), .40 * (1. - w * .85) - soft * .6, abs(fract(q) - .5));
        a *= mix(1., smoothstep(1., .55, w), near) * smoothstep(0., .4, grown); // and has no hard ends
        tip = mix(tip, w * (.55 + .45 * hash(vec2(id, k + 77.))), a / max(a + cover * (1. - a), .001)); cover += a * (1. - cover);
      }
      vec3 blade = mix(root, gold * (.55 + 1.5 * sun), pow(tip, 1.3)) * mix(1., .24, near) * (.6 + .7 * gust);
      front += mix(blade, dust * .8, .45 * smoothstep(.08, .0, base)) * cover * left;
      left *= 1. - cover;
    }
    base /= 1.207;
  }
  if (y > 0. && from == 0 && left > .02) {
    float d = .16 / max(y, .003);
    float n = fbm(vec2(p.x * d * 3., d * 6.), 3);
    vec3 field = mix(root * 2.2, gold * .7, smoothstep(.25, .75, n)) * (.55 + .6 * sun) * mix(1., .30, smoothstep(.0, .22, y));
    field = mix(field, dust * .85, smoothstep(.05, .0, y) * .55);
    c = mix(c, field, smoothstep(0., .4, grown));
  }
  return front + c * left;
}

// Where the cloud has thinned: over the citadel by itself, and wherever the visitor points.
float parted(vec2 p) {
  float ragged = (fbm(p * vec2(3.2, 5.) + vec2(uTime * .03, 8.), 4) - .5);
  float d = length((p - vec2(.37, -.13)) * vec2(.95, 1.75)) + ragged * .55;
  float own = smoothstep(.62, .32, d) * smoothstep(.62, 1., uInca);
  vec2 q = p - uStir.xy;
  return max(own, uStir.z * smoothstep(.34, .06, length(q * vec2(1., 1.35)) + ragged * .22) * smoothstep(.9, 1., uInca)
    * max(smoothstep(-.03, .05, p.y), smoothstep(-.24, .0, p.x))); // never from behind the words
}

// Heaped cloud: round tops with sharp valleys between them.
float heaped(vec2 p, int n) {
  float a = .5, s = 0.;
  for (int i = 0; i < n; i++) { float v = abs(noise(p) * 2. - 1.); s += a * (1. - v * v); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.; a *= .48; }
  return s;
}

// Banks of cloud, far to near, each with a lit crest and a blue belly. behind picks the ones the mountains stand in front of.
vec3 banks(vec2 p, vec3 c, int from, int to) {
  float t = uTime, early = .30 + uDay * 1.0;
  float open = to > 3 && uInca > .5 ? parted(p) : 0.;
  for (int i = from; i < to; i++) {
    float k = float(i), size = .55 + k * .34; // nearer banks are bigger and drift faster
    float rest = .165 - k * .072 - k * k * .010;
    float top = rest + (1. - smoothstep(0., 1., uInca)) * (.62 + k * .10) - (1. - uFog) * (1.25 + k * .06);
    vec2 q = vec2(p.x / size * 2.1 + k * 7.3 + t * (.010 + k * .006), p.y / size * 3.4 + k * 3.);
    vec2 bend = vec2(noise(q * .8 + 3.), noise(q * .8 + 17. - t * .02)) * .9;
    float body = heaped(q + bend, 5), swell = noise(vec2(q.x * .55, k * 5. + t * .015));
    float h = top + (swell - .5) * .20 * size + (body - .62) * .26 * size - p.y;
    float cover = smoothstep(-.004, .055 * size, h);
    if (cover <= 0.) continue;
    float lit_ = heaped(q + bend + vec2(clamp((uSun.x - p.x) * .3, -.14, .14), .20), 4); // the same heap a little nearer the sun
    float crest = exp(-max(h, 0.) / (.13 * size)), sun = exp(-length((p - uSun.xy) * vec2(.8, 1.)) * 1.5);
    vec3 lit = mix(vec3(.62, .52, .50), vec3(1.18, .74, .47), sun) * early, belly = vec3(.21, .225, .31) * early;
    vec3 w = mix(belly, lit, smoothstep(0., 1., crest * .62 + (body - lit_) * 1.7 + (body - .52) * 1.1 + sun * .16));
    c = mix(c, w, cover * (1. - open * (i < 3 ? .93 : 1.)));
  }
  return c;
}

// Machu Picchu. The far ridges, the peak and the ruins keep their own distances, with cloud lying between them.
vec3 citadel(vec2 p, vec3 c) {
  float aspect = uRes.x / uRes.y, wide = max(2.0, aspect * 1.17) * (1.06 - .06 * smoothstep(0., 1., uInca)), tall = wide * .75;
  vec2 uv = vec2(.5 + (p.x - .14) / wide, (.405 - p.y / tall - .0446) / .75); // kept to the right, so the words have the open cloud
  float show = smoothstep(.02, .10, uInca);
  c = banks(p, c, 0, 1);
  vec4 t = uv.y > 0. ? texture(uInti, vec2(uv.x, min(uv.y, .998))) : vec4(0);
  vec3 k = pow(t.rgb, vec3(2.2)), dust = air(vec2(p.x, .04), 0);
  float near = smoothstep(.55, .95, t.a), land = smoothstep(.04, .46, t.a);
  // Take the postcard green down and let the low sun warm what faces it.
  float l = dot(k, vec3(.3, .55, .15));
  k = mix(vec3(l), k, .66) * mix(vec3(.62, .50, .60), mix(vec3(.80, .84, 1.0), vec3(1.55, 1.12, .82), smoothstep(.03, .30, l)), smoothstep(.2, .7, uDay)) * (.40 + uDay * .85);
  k += dust * .012;
  vec3 far = mix(k * vec3(1.1, 1.05, 1.2), mix(dust, vec3(.13, .20, .31) * (.35 + uDay * .95), .70), .46 + .2 * smoothstep(.40, .05, p.y));
  c = mix(c, far, land * show);
  c = banks(p, c, 1, 2);
  return mix(c, mix(k, dust, .03 + .07 * smoothstep(-.1, .45, p.y)), near * land * show);
}

// The climb. The Earth is a real sphere of radius 1, and its edge is held on our horizon while we rise.
// uEarth is laid out by compass bearing and by angle under the edge: by day in the top half, its city lights below.
const float LENS = 1.4;
vec3 orbit(vec2 p, vec3 sky) {
  float rise = smoothstep(.0, .85, uSpace), h = .0006 * pow(200., rise), k = sqrt(h * (2. + h)), high = smoothstep(.35, .85, uSpace);
  vec3 rd = normalize(vec3(p, LENS)), C = vec3(0., -1., k), S = normalize(vec3(uSun.xy, LENS));
  float b = dot(rd, C), hit = b * b - k * k;
  float edge = k * (LENS - sqrt(LENS * LENS + uSun.x * uSun.x)); // where the line is under the sun
  float seen = smoothstep(-uSun.z * .9, uSun.z * 1.2, uSun.y - edge) * high;
  vec2 q = p - uSun.xy; float d = length(q);
  // The air seen edge on: a thin bright skin, blue above, burning where the sun is close.
  float alt = max((k * k - b * b) / (sqrt(1. + k * k - b * b) + 1.), 0.);
  float rim = dot(normalize(rd * b - C), S), lit = smoothstep(-.20, .10, rim), burn = exp(-d * 3.2) * smoothstep(-.22, .0, rim);
  vec3 c = vec3(.035, .14, .42) * exp(-alt / .024) * (lit * .9 + burn * .8) + vec3(.34, .60, .82) * exp(-alt / .0075) * (lit * .8 + burn);
  c += vec3(1.5, .52, .14) * exp(-alt / .0042) * burn * 1.5 + vec3(.010, .030, .062) * exp(-alt / .012);
  c += vec3(.80, .88, 1.) * stars(p + 3.) * smoothstep(.01, .05, alt) * (1. - .75 * seen * max(exp(-d * 3.), smoothstep(.1, .4, uSun.y)));
  c += vec3(.0015, .004, .013) * (1. + 2. * exp(-alt / .09)); // never quite black
  c = mix(sky * mix(1., .25, smoothstep(.0, .5, uSpace) * smoothstep(-.1, .6, p.y)), c, high);
  c = mix(c, vec3(9., 7.4, 5.6), smoothstep(uSun.z + .001, uSun.z - .001, d) * high);
  if (hit > 0. && b > 0.) {
    vec3 skin = c;
    float t = k * k / (b + sqrt(hit)), face = max(-dot(rd, rd * t - C), 0.);
    vec3 N = rd * t - C, U = vec3(0., 1., -k) / (1. + h), A = vec3(0., k, 1.) / (1. + h);
    float sun = dot(N, S), day = smoothstep(-.05, .16, sun), dusk = smoothstep(-.16, .0, sun) * smoothstep(.20, .0, sun);
    // The ground, from the height we end at. Until then cloud covers it.
    float cs = dot(N, U), sn = sqrt(max(1. - cs * cs, 0.));
    vec2 uv = vec2(.5 + (atan(N.x, dot(N, A)) + (1. - uSpace) * .5) / radians(100.), clamp((atan(1.12 - cs, sn) - .46732) / radians(19.), .004, .996) * .5);
    vec3 map = pow(textureLod(uEarth, uv, 0.).rgb, vec3(2.2)), lamps = pow(textureLod(uEarth, uv + vec2(0., .5), 0.).rrr, vec3(1.25, 1.7, 2.6));
    float water = smoothstep(.0, .10, map.b - map.r);
    vec3 warm = mix(vec3(1.30, .70, .42), vec3(1.02, 1.04, 1.06), smoothstep(.0, .17, sun));
    map = mix(vec3(dot(map, vec3(.3, .6, .1))), map, .72); // the same milky film as every place before it
    vec3 land = map * (warm * day * 1.25 + vec3(.010, .017, .036));
    land += warm * water * pow(max(dot(reflect(rd, N), S), 0.), 42.) * day * 1.6; // the sea holds the sun
    land += lamps * vec3(1.9, 1.15, .62) * 1.7 * (1. - smoothstep(-.10, .06, sun));
    // Cloud: a closed floor under the peaks, open weather by the time we see it all.
    float f = 15. * pow(.12 / h, .65), foot = f * t / (LENS * uRes.y) / max(face, .02);
    vec2 g = vec2(N.x, dot(N, A)) * f + vec2(uTime * .006, 4.);
    vec2 bend = vec2(noise(g * .7 + 3.), noise(g * .7 + 19.)) * 1.2;
    float keep = 1. / (1. + foot * 2.5), n = mix(.5, fbm(g + bend, 6), keep), lift = mix(.5, fbm(g + bend + normalize(vec2(uSun.x, .8)) * .16, 4), keep);
    if (high < 1.) { // close to, it is heaped
      float heap = (1. - high) * keep;
      n = mix(n, heaped(g * 1.3 + bend, 5), heap); lift = mix(lift, heaped(g * 1.3 + bend + normalize(vec2(uSun.x, .8)) * .2, 4), heap);
    }
    float open = smoothstep(.45, .92, uSpace), th = mix(-.2, .47, open);
    float cover = smoothstep(th, th + mix(.35, .26, open), n) * mix(1., .9, open);
    float body = clamp(.5 + (n - lift) * 3.2 + (n - .5) * .9, 0., 1.), early = .30 + uDay;
    vec3 near = mix(vec3(.21, .225, .31), mix(vec3(.62, .52, .50), vec3(1.18, .74, .47), exp(-abs(q.x) * 1.5)), body) * early;
    vec3 far = mix(vec3(.50, .56, .70), vec3(1.05), body) * warm * day + mix(vec3(.007, .011, .022), vec3(.020, .028, .046), body) + vec3(.8, .24, .09) * dusk * body * .35;
    c = mix(land, mix(near, far, high), cover);
    // The same air again, looking down through it.
    float haze = exp(-face / .085), low = exp(-d * 3.2) * smoothstep(-.30, .0, sun);
    vec3 veil = vec3(.20, .42, .68) * smoothstep(-.14, .12, sun) + vec3(1.1, .40, .13) * low * .8 + vec3(.010, .028, .058);
    c = mix(c, mix(sky, veil, high), clamp(haze * mix(.8, .85, high) + high * .10 * day, 0., 1.));
    c = mix(skin, c, smoothstep(0., 2.5, hit * LENS / (2. * k) * uRes.y)); // no hard pixels along the line
  }
  // The glare belongs to the lens, so it lies over everything.
  float turn = atan(q.y, q.x);
  float rays = exp(-abs(sin(turn * 3. + 1.)) * d * 75.) * smoothstep(0., .03, d) * exp(-d * 7.) + pow(noise(vec2(turn * 14., 2.)), 4.) * exp(-d * 13.);
  c += (vec3(.95, .62, .36) * exp(-d * 10.) + vec3(2.4, 1.9, 1.45) * exp(-d * 32.) + vec3(1., .82, .66) * rays * .55 + vec3(.8, .55, .36) * exp(-abs(q.y) * 220.) * exp(-abs(q.x) * 4.) * .6) * seen;
  return c;
}

// How far a new sky has opened outwards from the sun.
float opened(vec2 p, float amount) {
  float d = length((p - uSun.xy) * vec2(.8, 1.)) + (fbm(p * 3.2 + 4., 3) - .5) * .45;
  return 1. - smoothstep(amount * 2.5 - .5, amount * 2.5, d + .02);
}

vec3 heaven(vec2 p, int detail, float soft) {
  float noon = uAir > .001 ? opened(p, uAir) : 0.;
  float m = uSky > .001 ? opened(p, uSky) * (1. - noon) : 0.;
  vec3 c = vec3(0);
  float ahead = 0.; // how much of a peak stands between us and the setting sun
  if (m < .999) {
    c = air(p, detail);
    if (uNorth > .001) {
      if (detail > 0 && uPolar < .5) c += vec3(.80, .88, 1.) * stars(p) * smoothstep(.0, .5, uNorth) * smoothstep(.22, .0, uDay) * (1. - uPolar * 2.);
      if (uGlow > .001) c += aurora(p, detail > 0 ? 3 : 2) * (detail > 0 ? 1. : .7);
      if (uPolar < .6) { vec4 g = mountains(p); c = mix(c, g.rgb, g.a); ahead = g.a * smoothstep(.7, 1., uHeat); }
    }
    if (noon > .001 && uNoon > .5 && uNorth < .5) { vec4 g = island(p + vec2(0, uNorth * .25)); c = mix(c, g.rgb, g.a * (1. - smoothstep(.1, .5, uNorth))); }
  }
  if (m > .001) {
    vec3 v = valley(p);
    if (uTide > .001) { // mist along the waterline hides the ground the photograph still holds there
      vec3 mist = pow(textureLod(uValley, vec2(.5 + p.x * .5, .44), 7.).rgb, vec3(2.2));
      v = mix(v, mist, smoothstep(.045, .006, p.y) * min(uTide * 3., 1.));
    }
    c = mix(c, v, m);
  }
  vec4 b = body(p, soft); b.a *= 1. - ahead;
  c += vec3(1.3, .55, .2) * uHeat * exp(-max(length(p - uSun.xy) - uSun.z, 0.) * 9.) * .45;
  c = mix(c, b.rgb, b.a);
  if (uDrift > .001 && uAlps < .5) c = mix(ice(p, c), c, smoothstep(.0, .5, uAlps)); // the ice goes back into the mist
  return uAlps > .001 && uWild < .7 ? alps(p, c, max(soft * .7, .0007)) : c;
}

// Under the line, once the water clears: the body of the iceberg, far larger than what stands above it.
vec3 under(vec2 p, vec2 g) {
  float y = -p.y;
  vec3 water = mix(vec3(.026, .125, .185), vec3(.003, .016, .042), smoothstep(-.04, .36, y));
  float shaft = noise(vec2((p.x + y * .55) * 9. + uTime * .05, uTime * .12)) * noise(vec2((p.x + y * .5) * 23. - uTime * .07, 4.));
  water += vec3(.12, .24, .28) * shaft * exp(-y * 7.);
  vec2 q = p + g * .006 * (1. + y * 3.);
  float at = berth(), wide = .86 * (1. + .04 * sin(min(y / .40, 1.) * 2.6));
  vec2 uv = vec2(.5 - (q.x - at) / wide, 1. + q.y / .50); // the same ice turned half round, so both halves meet on the line
  if (uv.x > 0. && uv.x < 1. && uv.y > 0.) {
    vec4 c = texture(uIce, uv);
    vec3 k = pow(c.rgb, vec3(2.2));
    float l = dot(k, vec3(.33));
    float lamp = uStir.z * exp(-dot(p - uStir.xy, p - uStir.xy) * 34.);
    vec3 body = mix(vec3(.008, .055, .11), vec3(.20, .50, .58), smoothstep(.12, .85, l)) * (.16 + .80 * exp(-y * 5.5));
    body += vec3(.42, .78, .76) * l * l * lamp * 2.;
    body += vec3(.10, .32, .32) * l * pow(noise(q * 34. + g * .5 + uTime * .25), 3.) * exp(-y * 9.) * 2.; // light moving over it
    water = mix(water, mix(body, water, smoothstep(.0, .55, y) * .62 * (1. - lamp)), c.a);
  }
  return water;
}

vec3 sea(vec2 p) {
  float y = -p.y, dist = .16 / max(y, .0008);
  vec2 w = vec2(p.x * dist * 1.15, dist + uGlide * 1.6);
  float foot = dist * dist / uRes.y * 5.5; // how much water one pixel covers, so far waves melt instead of flickering
  vec2 g = vec2(0); float f = 2.0, a = .62, t = uTime;
  mat2 m = mat2(.80, .60, -.60, .80);
  vec2 q = w + (fbm(w * .5 + t * .05, 2) - .5) * .8;
  for (int i = 0; i < 7; i++) {
    float keep = 1. / (1. + foot * f * .55);
    vec2 s = q * f * vec2(.62, 1.) + vec2(t * (.18 + .05 * float(i)), t * (.55 + .16 * float(i))) ;
    float n0 = noise(s), nx = noise(s + vec2(.12, 0)), ny = noise(s + vec2(0, .12));
    g += m * vec2(nx - n0, ny - n0) / .12 * a * keep;
    q = m * q; m = m * mat2(.80, .60, -.60, .80); f *= 1.9; a *= .80;
  }
  g *= 1. - .55 * uPolar - .15 * uAlps; // cold water lies still
  float flat_ = smoothstep(0., .10, y);
  vec2 r = vec2(p.x + g.x * .085 * (.35 + flat_), abs(y * .92 + .012 + g.y * .115 * (.25 + flat_)));
  float slope = clamp(.5 + g.y * .5, 0., 1.);
  vec3 mirror = heaven(r, 0, .02);
  mirror = min(mirror, vec3(7.)) * (.80 + .55 * smoothstep(.1, -.5, g.y) * flat_);
  float fres = mix(.92, .30, smoothstep(0., .42, y)) * mix(.72, 1.12, slope);
  vec3 deep = three(vec3(.004, .008, .016), vec3(.012, .035, .055), vec3(.02, .085, .11), uDay);
  float n = uNoon * smoothstep(.45, .95, uDay);
  deep = mix(deep, vec3(.008, .040, .052) * (.3 + uDay), uAlps);
  fres *= 1. - uAlps * .68 * smoothstep(.05, .22, y); // a dark lake, once we look down into it
  if (n > .001) {
    // Clear, shallow water: pale sand shows through near us, deepening to blue towards the line.
    vec2 s = w * vec2(.55, .8) + g * .10;
    float sand = smoothstep(.36, .62, fbm(s + 11., 3)), shallow = smoothstep(.0, .20, y);
    vec3 bed = mix(vec3(.012, .20, .24), vec3(.17, .66, .58), sand * .8 + .1) * (.86 + .7 * max(g.y, 0.) * flat_);
    deep = mix(deep, mix(vec3(.010, .13, .20), bed, shallow), n);
    fres = mix(fres, fres * mix(.80, .42, shallow), n);
  }
  vec3 c = mix(deep, mirror, clamp(fres, 0., 1.));
  if (uDeep > .001) {
    // The surface clears in soft patches, spreading out from the ice.
    float d = length((p - vec2(berth(), -.05)) * vec2(.8, 1.6)) + (fbm(p * vec2(3., 7.) + 21., 3) - .5) * .5;
    float clear = smoothstep(0., .45, uDeep * 1.95 - d);
    vec3 below = under(p, g);
    below += mirror * .05 * slope; // a trace of surface, so it still reads as water
    c = mix(c, below, clear);
    float lip = smoothstep(.007, .0, abs(y - .003 - g.y * .0016)) * clear;
    return c + vec3(.45, .62, .62) * lip * .5;
  }
  // The far edge dissolves into the air.
  vec3 far = uTide > .001 ? heaven(vec2(p.x, .003), 0, .02) : air(vec2(p.x, .012), 0);
  return mix(far, c, smoothstep(0., .022, y) * .85 + .15);
}

void main() {
  vec2 p = (gl_FragCoord.xy - vec2(uRes.x * .5, uRes.y * (1. - uHorizon))) / uRes.y;
  float px = 1. / uRes.y;
  vec3 c;
  if (p.y > 0. || uSpace > .0) c = uSpace > .85 ? vec3(0) : heaven(vec2(p.x, max(p.y, .002)), 5, px * 1.5);
  else if (uWild > .93 || uInca > .0) c = vec3(0); // all grass by now
  else {
    // The ground follows the sky: daylight runs in from the horizon and the water turns to land under it.
    float d = -p.y + (fbm(vec2(p.x * 2.4, p.y * 7.) + 9., 4) - .5) * .20;
    float edge = uLand * .72 - .10, tide = uTide * .84 - .10;
    float m = 1. - smoothstep(edge - .05, edge, d);
    if (uTide > .001) m *= smoothstep(tide - .17, tide, d); // later the ground sinks away in mist and the water is back
    if (m < .999) c = sea(p);
    if (m > .001) {
      vec3 v = valley(p);
      c = m < .999 ? mix(c, v, m) : v;
      c += vec3(1.6, .75, .28) * smoothstep(.09, .0, abs(d - edge)) * m * (1. - uLand) * 1.1;
    }
    vec4 b = body(p, px * 1.5); // a low balloon hangs in front of the line; a low sun sinks behind it
    c = mix(c, b.rgb, b.a * smoothstep(.55, .3, uHeat));
  }
  if (uWild > .001 && uInca <= .0) {
    if (p.y < .01) c = grass(p, c, 0); // the field first, so the feet stand in it
    if (p.y > -.04 && p.y < .40) c = herd(p, c);
    if (p.y > -.04 && p.y < .02) c = grass(p, c, 3);
  }
  if (uFog > .001) {
    if (uSpace > .0) c = orbit(p, c);
    vec2 q = p + vec2(0., 1.5 * uSpace + 3. * uSpace * uSpace); // everything we stood on falls away under us
    if (uSpace < .45) {
      if (uInca > .0) c = citadel(q, c);
      c = banks(q, c, uInca > .0 ? 2 : 0, 6);
    }
  }
  // Film-like response, a little grain, soft corners.
  c *= 1. - .22 * dot(p * vec2(.55, .9), p * vec2(.55, .9));
  c *= .82;
  c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14);
  c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
  // One grade for every place, after Arun's reference: dusk light, blue-black shadows, colour kept for what deserves it.
  float l = dot(c, vec3(.2126, .7152, .0722)), loud = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
  float push = .55 + .75 * uAlps * (1. - uWild) + .55 * uInca * (1. - uSpace); // snow and cloud need more help than gold grass
  c = max(mix(vec3(l), c, 1. + push * (1. - smoothstep(.05, .75, loud))), 0.);
  c.g *= 1. - .17 * smoothstep(.0, .5, min(c.r, c.g) - c.b); // yellow burns down to orange
  float bright = smoothstep(.12, .7, uDay) * (1. - uSpace); // daylight places come down furthest
  c = mix(pow(c, vec3(mix(1.12, 1.75, bright))) * mix(vec3(1.), vec3(.90, .89, .95), bright), c, smoothstep(.86, .97, l) * .8); // the sun itself stays lit
  c *= mix(vec3(1.), vec3(.80, .70, 1.06), smoothstep(.12, .62, p.y) * bright * .75); // violet overhead
  vec3 base = vec3(.098, .133, .161); // #192229
  c += base * (1. - c) * (1. - smoothstep(.0, .45, l)) * .75;
  c = mix(c, base * .9, .82 * smoothstep(-.02, -.42, p.y) + .30 * smoothstep(.25, .66, p.y) * bright);
  c += (hash(gl_FragCoord.xy + fract(uTime) * 91.) - .5) * .022;
  o = vec4(c, 1.);
}`;
