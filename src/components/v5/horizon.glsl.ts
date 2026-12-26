// The living picture behind /v5, drawn every frame: sky, sea, the sun that becomes a balloon, the valley it leads to,
// the lagoon that valley gives way to, the northern night after its sunset, the ice
// where the light comes back, the mountain lake that ice came from, the grassland the lake dries into,
// the citadel that stands above its own clouds, and the Earth itself once we have climbed high enough.
// One unit is the screen height, and (0, 0) is the middle of the horizon.
// Horizon.tsx compiles this once for each part of the journey, with whatever is idle there fixed by a #define at //PART,
// so a graphics card only ever has to prepare the scenes in front of it.
export const frag = `#version 300 es
precision highp float;
precision highp int;
out vec4 o;
uniform vec2 uRes;
uniform float uTime, uHorizon, uDay, uHeat, uSky, uLand, uZoom;
uniform float uNoon, uAir, uTide, uGlide; // the lagoon: its palette, its sky opening, its water arriving, and our way across it
uniform float uNorth, uGlow; // the north: mountains rising out of the dark, then the lights above them
uniform float uPolar, uDrift, uDeep; // the south: its long dawn, the iceberg arriving, and the water clearing under it
uniform float uAlps, uTrain; // the Alps coming out of the mist, and where the front of the train is
uniform float uWild, uHerd; // the grass coming up, and how far along the line the herd has walked
uniform float uFog, uInca; // cloud climbing over the grass, then sinking until the citadel stands clear of it
uniform float uSpace; // the climb: the peaks sink, the line bends, the sky goes black
uniform vec3 uStir;  // where the visitor pulls the lights, or shines one under water: x, y, strength
uniform vec3 uSun;   // x, y, radius
uniform sampler2D uValley, uBalloon, uIsland, uMountains, uIce, uPeaks, uWalk, uStep, uTree, uInti, uEarth, uClouds, uNoise;
//PART

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 f = fract(p); f = f * f * (3. - 2. * f);
  // The four corners are looked up, never worked out here: phones round differently, neighbours disagree, and lines appear.
  vec4 c = texelFetch(uNoise, ivec2(floor(p)) & 255, 0);
  return mix(mix(c.r, c.g, f.x), mix(c.b, c.a, f.x), f.y);
}
float fbm(vec2 p, int n) {
  float a = .5, s = 0.;
  for (int i = 0; i < n; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.; a *= .5; }
  return s;
}
vec3 three(vec3 a, vec3 b, vec3 c, float t) { return t < .5 ? mix(a, b, t * 2.) : mix(b, c, t * 2. - 1.); }

// main() ends with a film curve. This undoes it, so a photograph comes out in exactly its own colours, and a colour
// written as P(r, g, b) reaches the screen as those numbers. The numbers were read off the photographs Arun chose.
vec3 photo(vec3 c) {
  vec3 y = pow(clamp(c, 0., .985), vec3(2.2)), a = 2.51 - 2.43 * y, b = .59 * y - .03;
  return (b + sqrt(b * b + 4. * a * .14 * y)) / (2. * a) / .82;
}
vec3 P(float r, float g, float b) { return photo(vec3(r, g, b) / 255.); }
vec3 rich(vec3 c, float s) { return max(mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, s), 0.); } // more colour in one thing, same brightness

// Sky colour in linear light. p.y is the height above the horizon. The sea reflects this same sky.
vec3 air(vec2 p, int detail) {
  float y = max(p.y, 0.);
  vec3 low  = three(P(214., 150., 92.), P(252., 216., 160.), P(245., 240., 236.), uDay);
  vec3 mid  = three(P(112., 116., 122.), P(166., 196., 220.), P(222., 226., 235.), uDay);
  vec3 high = three(P(44., 58., 72.), P(74., 122., 172.), P(150., 181., 220.), uDay);
  // Far from the last sunset the red leaves the line and the night turns a deep, clear blue.
  low = mix(low, P(46., 112., 160.), uNorth); mid = mix(mid, P(2., 72., 128.), uNorth); high = mix(high, P(1., 30., 52.), uNorth);
  // Cold, clean first light.
  float s = .55 + uDay * 1.25;
  low = mix(low, P(236., 208., 190.) * s, uPolar); mid = mix(mid, P(150., 172., 202.) * s, uPolar); high = mix(high, P(62., 98., 150.) * s, uPolar);
  // Alpine morning. Lower the sun and it goes back to first light on the peaks.
  float m = uAlps * smoothstep(.25, .8, uDay);
  low = mix(low, P(140., 206., 246.), m); mid = mix(mid, P(88., 178., 244.), m); high = mix(high, P(48., 138., 226.), m);
  // Pale, hazy and blue over the grassland.
  float w = smoothstep(0., .75, uWild), dusk = .30 + uDay * 1.15;
  low = mix(low, P(228., 232., 238.) * dusk, w); mid = mix(mid, P(214., 224., 240.) * dusk, w); high = mix(high, P(140., 178., 224.) * dusk, w);
  // High in the Andes the air is clear and the blue goes deep.
  float a = smoothstep(.1, .9, uFog), early = .35 + uDay * .95;
  low = mix(low, P(190., 216., 238.) * early, a); mid = mix(mid, P(100., 170., 228.) * early, a); high = mix(high, P(34., 112., 188.) * early, a);
  vec3 c = mix(mix(low, mid, smoothstep(0., .22, y)), high, smoothstep(.12, .75, y));
  vec2 q = p - uSun.xy;
  float near = exp(-length(q * vec2(.55, 1.5)) * 3.4);
  c += mix(vec3(.62, .34, .13), vec3(.42, .39, .34), smoothstep(.2, .8, uDay)) * near * (.3 + uHeat * .7) * (1. - uNorth * (1. - uPolar)) * (1. - .55 * uAlps);
  float dawn = (1. - smoothstep(.26, .70, uDay)) * (1. - smoothstep(.0, .6, uNorth));
  if (dawn > .001) { // a real morning sky, with its bright side kept over our sun
    float wide = max(1.86, uRes.x / uRes.y * 1.05);
    vec2 uv = vec2(.845 + (p.x - .3 * uRes.x / uRes.y + .012 * sin(uTime * .03)) / wide, .975 - y / (wide * .4746));
    uv.x = 1. - abs(1. - uv.x);
    c = mix(c, photo(textureLod(uClouds, uv, detail > 0 ? 0. : 3.).rgb) + vec3(.62, .34, .13) * near * .5, dawn);
  }
  // Long, thin cloud lying in perspective, lit from below near the sun.
  if (detail > 0 && dawn < .999) {
    vec2 k = vec2(p.x, 1.) / (y + .11);
    float d = fbm(k * vec2(.55, 1.5) + vec2(uTime * .006, 3.), detail);
    float cl = smoothstep(.50, .80, d) * smoothstep(.015, .13, y);
    vec3 lit = max(mix(mid, low, .6) * 1.35, mix(c, P(244., 244., 246.), .7 * (1. - uNorth * (1. - uPolar))));
    c = mix(c, lit, cl * .7 * (1. - dawn));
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
  // Its golden hour is brought to clean early daylight: a pale sky, blue on the right, and rock in its own colour.
  vec3 k = photo(c), veil = photo(textureLod(uValley, vec2(clamp(uv.x, .002, .998), min(uv.y, .30)), 8.5).rgb);
  vec3 up = mix(P(246., 236., 228.), mix(P(238., 235., 238.), P(150., 188., 224.), smoothstep(-.7, .9, p.x)), smoothstep(.04, .42, p.y));
  k *= vec3(1.55, 1.56, 2.05); k = mix(mix(vec3(dot(k, vec3(.3, .6, .1))), k, .84), up * mix(min(k / veil, vec3(1.5)), vec3(1.), smoothstep(.34, .60, p.y)), smoothstep(.02, .15, p.y));
  return k * mix(vec3(.20, .085, .10), vec3(1.), day);
}

// Sun and balloon are one body: a white-hot disc that cools until the cloth shows. Returns colour and cover.
vec4 body(vec2 p, float soft) {
  vec2 q = p - uSun.xy;
  float r = uSun.z, d = length(q);
  float disc = 1. - smoothstep(r * (1. - .30 * uHeat) - soft, r * (1. + .10 * uHeat) + soft, d); // too bright to have a hard edge
  vec2 uv = vec2(.494 + q.x / r * .341, .425 - q.y / r * .333);
  vec4 b = vec4(0);
  if (uHeat < .999 && uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1.) b = texture(uBalloon, uv);
  float cool = 1. - uHeat;
  float cover = mix(disc, b.a, smoothstep(.12, .5, cool));
  cover = max(cover, disc * (1. - smoothstep(.3, .75, cool)));
  vec3 cloth = photo(rich(b.rgb, 1.5)) * vec3(1.08, 1.04, 1.0);
  cloth *= .8 + .5 * smoothstep(-r, r, q.x * .8 - q.y * .3);
  // Light still burning inside the envelope, strongest low down and through the pale panels.
  float ember = smoothstep(1.0, .35, cool);
  vec3 inside = vec3(3.4, 1.0, .16) * (cloth + .10) * (1. + 1.4 * smoothstep(.2, -1., q.y / r)) * ember;
  float wide = mix(.25, .7, uNoon);
  float burn = smoothstep(uHeat * 1.5 - wide, uHeat * 1.5 + wide, dot(b.rgb, vec3(.33)) + .28 * (d / r));
  vec3 hot = mix(vec3(5., 3.3, 1.7), vec3(5., 4.5, 3.8), smoothstep(.1, .8, uDay));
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
  vec3 g = photo(c.rgb) * (vec3(.20, .30, .42) + vec3(.04, .16, .12) * uGlow);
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
  return vec4(mix(mix(vec3(.018), rich(c, 1.3) * light, body), min(air(vec2(p.x, .04), 0), vec3(.6)), .06), a);
}

// The mist lifts off the peaks first and off the shore last.
vec3 alps(vec2 p, vec3 c, float soft) {
  float aspect = uRes.x / uRes.y, wide = max(1.75, aspect * 1.05);
  vec2 uv = vec2(.5 + (p.x + .018 * (1. - uAlps)) / wide, 1. - p.y / (wide * .2563));
  float mist = clamp(1.75 - uAlps * 2.05 + (.30 - p.y) * 1.5 + (fbm(vec2(p.x * 2.2 + uTime * .02, p.y * 7.), 3) - .5) * .7 + uWild * 3.2, 0., 1.);
  float day = smoothstep(.25, .8, uDay);
  if (uv.y > 0.) {
    vec4 t = texture(uPeaks, vec2(uv.x, min(uv.y, .995)));
    c = mix(c, P(204., 222., 236.) * (.35 + .65 * day), smoothstep(.14, .0, p.y) * day * .85); // the last mist on the shore is white
    vec3 k = photo(rich(t.rgb, 1.5)), glow = vec3(.98, .52, .40) * (.25 + smoothstep(.02, .42, p.y)); // alpenglow holds to the tops
    k *= mix(glow, vec3(1.), day);
    k = mix(k, min(air(vec2(p.x, .05), 0), vec3(.5, .6, .8)), (.10 + .10 * smoothstep(.12, .0, p.y)) * (1. - .6 * day));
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
    vec3 tint = mix(vec3(.03, .80, .24), vec3(.01, .30, .22), smoothstep(.03, .30, h));
    c += tint * v * (.10 + ray * ray * 1.15) * (.06 + smoothstep(.25, .8, noise(vec2(x * 1.1 - t * .05, k + 40.)) + pull * .4)) * (1. - k * .30) * (1. + pull * 1.1);
  }
  return c * uGlow;
}

// Elephants, filmed walking and cut out picture by picture. walked is in screen heights, so no foot ever slides.
#ifdef OLD_HERD // /v5?elephants=old
vec4 elephant(vec2 p, float at, float tall, float walked, int who) {
  p.y += .021 + tall * .088; // soles on the ground, a little this side of the line
  vec2 q = vec2((p.x - at) / (tall * 1.5) + .5, 1. - p.y / tall);
  if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return vec4(0);
  float f = fract(walked / (tall * .32)) * 24., i = floor(f), lod = log2(267. / (tall * uRes.y));
  q = q * .98 + .01;
  float j = mod(i + 1., 24.);
  vec4 a = textureLod(uWalk, (vec2(mod(i, 6.), floor(i / 6.)) + q) / vec2(6., 4.), lod);
  vec4 b = textureLod(uWalk, (vec2(mod(j, 6.), floor(j / 6.)) + q) / vec2(6., 4.), lod);
  a = mix(a, b, smoothstep(.36, .64, f - i));
  return vec4(rich(a.rgb, 1.7), smoothstep(.18, .82, a.a)); // legs swing over rather than fade over
}
#else
// who: the grown one, the half-grown one, the calf, one stride each, of 32, 24 and 24 pictures. uStep says how far each point of a picture
// travels before the next one, so in between the picture itself moves and nothing jumps.
vec4 elephant(vec2 p, float at, float tall, float walked, int who) {
  p.y += .021 + tall * .10; // soles on the ground, a little this side of the line
  vec2 q = vec2((p.x - at) / (tall * 1.5) + .5, 1. - p.y / tall);
  if (who == 0) q.y -= .03 + .07 * (q.x - .4); // filmed from a little above, so its hind feet stood higher
  if (q.x < .005 || q.x > .995 || q.y < .005 || q.y > .995) return vec4(0);
  float n = who == 0 ? 32. : 24., f = fract(walked / (tall * (who == 0 ? .711 : who == 1 ? .751 : .870))) * n, i = floor(f), j = mod(i + 1., n), row = who == 0 ? 0. : who == 1 ? 4. : 7., lod = log2(272. / (tall * uRes.y));
  const vec2 SHEET = vec2(8., 10.);
  vec2 A = vec2(mod(i, 8.), row + floor(i / 8.)), B = vec2(mod(j, 8.), row + floor(j / 8.)); f -= i;
  vec2 go = (textureLod(uStep, (A + clamp(q, .01, .99)) / SHEET, 0.).rg * 255. - 128.) / 127. * 16. / vec2(408., 272.);
  vec4 a = textureLod(uWalk, (A + clamp(q - go * f, .005, .995)) / SHEET, lod), b = textureLod(uWalk, (B + clamp(q + go * (1. - f), .005, .995)) / SHEET, lod);
  a = mix(a, b, smoothstep(.2, .8, f));
  return vec4(a.rgb, smoothstep(.18, .82, a.a));
}
#endif

vec3 stand(vec3 c, vec4 g, float haze, vec3 dust) {
  vec3 k = photo(g.rgb); k *= mix(vec3(.5, .4, .36), vec3(1.60, 1.46, 1.36) * (.40 + 9. * dot(k, vec3(.33))), smoothstep(.2, .6, uDay)); // daylight on the skin
  return mix(c, mix(k, dust, haze), g.a);
}

vec3 beast(vec3 c, vec4 g, float haze, vec3 dust) {
#ifdef OLD_HERD
  return stand(c, g, haze, dust);
#endif
  vec3 k = photo(rich(g.rgb, .74)); k *= mix(vec3(.30, .25, .23), vec3(.90, .85, .82), smoothstep(.2, .6, uDay)) * (.62 + 1.7 * dot(k, vec3(.33)));
  return mix(c, mix(k, dust, haze), g.a); // filmed in the sun, so it only needs the hour
}

vec3 shade(vec3 c, vec2 p, float at, float tall) { return c * (1. - .5 * smoothstep(1., .2, length((p - vec2(at, -.022)) / vec2(tall * .62, .011)))); }

// Trees a long way off, one nearer, and a family of elephants crossing between them.
vec3 herd(vec2 p, vec3 c) {
  vec3 dust = air(vec2(p.x, .03), 0);
  float up = smoothstep(.55, .95, uWild);
  float ridge = p.y < .06 ? .020 + .030 * fbm(vec2(p.x * 1.6 + 4., 1.), 3) : 0.;
  c = mix(c, mix(P(96., 124., 172.), dust, .35), smoothstep(ridge + .002, ridge - .002, p.y) * step(0., p.y) * up);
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
    vec4 e = elephant(p, at, who[i].y, who[i].z * .2 - uHerd, i == 1 || i == 3 ? 1 : 0);
    c = beast(c, e, .04 + (.235 - who[i].y) * 1.1, dust);
  }
  float at = .17 + uHerd; at += 2.9 * max(0., ceil((-1.3 - at) / 2.9)); // the calf, a step behind the second one
  c = shade(c, p, at, .115);
  return beast(c, elephant(p, at, .115, -uHerd, 2), .05, dust);
}

// Grass in rows, far to near, moved by the wind and lit from behind.
vec3 grass(vec2 p, vec3 c, int from) {
  float t = uTime, y = -p.y, aspect = uRes.x / uRes.y;
  vec3 dust = air(vec2(p.x, .02), 0);
  float ragged = (fbm(vec2(p.x * 3., p.y * 8.) + 5., 3) - .5) * .5;
  float grown = clamp((uWild * 1.75 - .35 - max(y, 0.) * 1.5 + ragged) * 2.6, 0., 1.);
  if (grown <= 0.) return c;
  float sun = exp(-abs(p.x - uSun.x) * 2.2), light = .25 + uDay * 1.15;
  vec3 gold = mix(vec3(.60, .30, .12), P(234., 194., 120.), uDay) * light, root = P(122., 104., 50.) * light;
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
        float q = (x + (noise(vec2(p.x * f * .23, k * 3. + float(j) * 9.)) - .5) * 2.4 * near / f + (float(j) - .5) * v * tall * .32) * f + k * 31.7 + float(j) * 17.3, id = floor(q), r = hash(vec2(id, k + float(j) * 50.));
        float own = (mix(.35, .7, near) + mix(.65, .3, near) * r) * (.55 + .45 * clump) * grown, w = v / own;
        if (w > 1.) continue;
        float a = smoothstep(0., .22, w) * smoothstep(min(.40 * (1. - w * .85) + soft, .499), .40 * (1. - w * .85) - soft * .6, abs(fract(q) - .5 + (hash(vec2(id, k + 23.)) - .5) * .5 * near));
        a *= mix(1., smoothstep(1., .55, w), near) * smoothstep(0., .4, grown); // and has no hard ends
        tip = mix(tip, w * (.55 + .45 * hash(vec2(id, k + 77.))), a / max(a + cover * (1. - a), .001)); cover += a * (1. - cover);
      }
      vec3 blade = mix(root, gold * (.95 + .45 * sun), pow(tip, 1.1)) * mix(1., .62, near) * (.6 + .7 * gust);
      front += mix(blade, dust * .8, .45 * smoothstep(.08, .0, base)) * cover * left;
      left *= 1. - cover;
    }
    base /= 1.207;
  }
  if (y > 0. && from == 0 && left > .02) {
    float d = .16 / max(y, .003);
    float n = fbm(vec2(p.x * d * 3., d * 6.), 3);
    vec3 field = mix(root * 1.5, gold * .9, smoothstep(.25, .75, n)) * (.85 + .3 * sun) * mix(1., .55, smoothstep(.0, .22, y));
    field = mix(field, dust * .85, smoothstep(.05, .0, y) * .55);
    c = mix(c, field, smoothstep(0., .4, grown));
  }
  return front + c * left;
}

// Where the cloud has thinned: over the citadel by itself, and wherever the visitor points.
float aside() { return mix(-.19, .14, smoothstep(.5, 1.6, uRes.x / uRes.y)); } // the citadel stands right of the words, or centred on a phone
float parted(vec2 p) {
  float ragged = (fbm(p * vec2(3.2, 5.) + vec2(uTime * .03, 8.), 4) - .5);
  float d = length((p - vec2(.23 + aside(), -.13)) * vec2(.95, 1.75)) + ragged * .55;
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
    vec3 lit = mix(P(232., 237., 243.), P(246., 245., 242.), sun) * early, belly = P(128., 148., 172.) * early;
    vec3 w = mix(belly, lit, smoothstep(0., 1., crest * .62 + (body - lit_) * 1.7 + (body - .52) * 1.1 + sun * .16));
    c = mix(c, w, cover * (1. - open * (i < 3 ? .93 : 1.)));
  }
  return c;
}

// Machu Picchu. The far ridges, the peak and the ruins keep their own distances, with cloud lying between them.
vec3 citadel(vec2 p, vec3 c) {
  float aspect = uRes.x / uRes.y, wide = max(2.0, aspect * 1.17) * (1.06 - .06 * smoothstep(0., 1., uInca)), tall = wide * .75;
  vec2 uv = vec2(.5 + (p.x - aside()) / wide, (.405 - p.y / tall - .0446) / .75);
  float show = smoothstep(.02, .10, uInca);
  c = banks(p, c, 0, 1);
  vec4 t = uv.y > 0. ? texture(uInti, vec2(uv.x, min(uv.y, .998))) : vec4(0);
  vec3 k = photo(rich(t.rgb, 1.4)), dust = air(vec2(p.x, .04), 0);
  float near = smoothstep(.55, .95, t.a), land = smoothstep(.04, .46, t.a);
  k = max(mix(vec3(dot(k, vec3(.3, .55, .15))), k, 1.22), 0.) * mix(vec3(.45, .52, .60), vec3(1.62, 1.76, 1.08), smoothstep(.2, .7, uDay));
  vec3 far = mix(k, mix(dust, P(18., 70., 112.) * (.35 + uDay * .95), .86), .62 + .2 * smoothstep(.40, .05, p.y));
  c = mix(c, far, land * show);
  c = banks(p, c, 1, 2);
  return mix(c, mix(k, dust, .01 + .03 * smoothstep(-.1, .45, p.y)), near * land * show);
}

// The climb. The Earth is a real sphere of radius 1, and its edge is held on our horizon while we rise.
// uEarth is a picture of the blue hour (Unsplash 1663427929868), laid out along the edge and by depth under it, in screen heights: 1.95 wide, .78 deep.
const float LENS = 1.4;
vec3 orbit(vec2 p, vec3 sky) {
  float rise = smoothstep(.0, 1., uSpace), h = .0006 * pow(476., rise), k = sqrt(h * (2. + h)), high = smoothstep(.35, .85, uSpace);
  vec3 rd = normalize(vec3(p, LENS)), C = vec3(0., -1., k);
  float b = dot(rd, C), hit = b * b - k * k;
  float edge = k * (LENS - sqrt(LENS * LENS + uSun.x * uSun.x)); // where the line is under the sun
  float seen = smoothstep(-uSun.z * .9, uSun.z * 1.2, uSun.y - edge) * high;
  vec2 q = p - uSun.xy; float d = length(q), warm = exp(-d * 3.2) * smoothstep(-.12, .02, uSun.y - edge);
  // The air seen edge on: a thin bright skin, deep blue above it.
  float alt = max((k * k - b * b) / (sqrt(1. + k * k - b * b) + 1.), 0.);
  float lean = exp(-abs(p.x - uSun.x) * 1.7); // bright under the sun, gone round the far side
  vec3 c = vec3(.012, .10, .42) * exp(-alt / .013) * (.12 + lean) + vec3(.50, .95, 1.5) * exp(-alt / .0050) * (.05 + 1.5 * lean);
  c += vec3(.80, .88, 1.) * stars(p + 3.) * smoothstep(.02, .07, alt) * (1. - .75 * seen * exp(-d * 3.));
  c += vec3(.0018, .0014, .0030);
  c = mix(sky * mix(1., .25, smoothstep(.0, .5, uSpace) * smoothstep(-.1, .6, p.y)), c, high);
  c = mix(c, vec3(9., 8.4, 7.4), smoothstep(uSun.z + .001, uSun.z - .001, d) * high);
  if (hit > 0. && b > 0.) {
    vec3 skin = c;
    float t = k * k / (b + sqrt(hit)), face = max(-dot(rd, rd * t - C), 0.);
    vec3 N = rd * t - C, A = vec3(0., k, 1.) / (1. + h);
    // Where this piece of ground will lie once we have stopped, seen from there: the photograph sits on the sphere, so the globe
    // turns under us and shrinks as we climb. K and H are k and h at the top of the climb.
    const float H = .2856, K = .8078;
    float away = 1. - k / K, turnX = .012 * sin(uTime * .05) - .10 * away, turnY = -.10 * away; // any further and the photograph runs out
    vec3 g0 = vec3(N.x, dot(N, vec3(0., 1., -k)) / (1. + h), dot(N, A)); // across, up, ahead
    g0.xy = mat2(cos(turnX), -sin(turnX), sin(turnX), cos(turnX)) * g0.xy;
    g0.yz = mat2(cos(turnY), -sin(turnY), sin(turnY), cos(turnY)) * g0.yz;
    vec3 P0 = g0.x * vec3(1., 0., 0.) + (g0.y * vec3(0., 1., -K) + g0.z * vec3(0., K, 1.)) / (1. + H) + vec3(0., -1., K);
    vec2 p0 = P0.xy / max(P0.z, .02) * LENS;
    float fit = max(1., uRes.x / uRes.y / 1.85), deep = max(K * (LENS - sqrt(LENS * LENS + p0.x * p0.x)) - p0.y, 0.);
    vec2 uv = vec2(.5 + p0.x / (1.95 * fit), deep / (.78 * fit) + .06);
    vec3 far = photo(rich(texture(uEarth, clamp(uv, .002, .998)).rgb, 1.05)) * 1.6;
    if (high < 1.) { // close to, cloud lies heaped under the peaks
      float f = 15. * pow(.12 / h, .65), foot = f * t / (LENS * uRes.y) / max(face, .02), keep = 1. / (1. + foot * 2.5);
      vec2 g = vec2(N.x, dot(N, A)) * f + vec2(uTime * .006, 4.), bend = vec2(noise(g * .7 + 3.), noise(g * .7 + 19.)) * 1.2;
      float n = mix(.5, heaped(g * 1.3 + bend, 5), keep), lift = mix(.5, heaped(g * 1.3 + bend + normalize(vec2(uSun.x, .8)) * .2, 4), keep);
      vec3 near = mix(P(128., 148., 172.), mix(P(232., 237., 243.), P(246., 245., 242.), exp(-abs(q.x) * 1.5)), clamp(.5 + (n - lift) * 3.2 + (n - .5) * .9, 0., 1.)) * (.30 + uDay);
      far = mix(near, far, high);
    }
    // The same air again, looking down through it.
    c = mix(far, mix(min(sky, vec3(1.)), vec3(.03, .10, .22) + vec3(.25, .40, .60) * lean * lean, high), exp(-face / .05) * .7);
    c = mix(skin, c, smoothstep(0., 2.5, hit * LENS / (2. * k) * uRes.y)); // no hard pixels along the line
  }
  // The glare belongs to the lens, so it lies over everything.
  float turn = atan(q.y, q.x);
  float rays = exp(-abs(sin(turn * 3. + 1.)) * d * 75.) * smoothstep(0., .03, d) * exp(-d * 7.) + pow(noise(vec2(turn * 14., 2.)), 4.) * exp(-d * 13.);
  c += (vec3(.55, .62, .70) * exp(-d * 10.) + vec3(2.2, 2.1, 1.9) * exp(-d * 32.) + vec3(1., .95, .88) * rays * .55) * seen;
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
    if (uNoon > .001 && noon > .001 && uNoon > .5 && uNorth < .5) { vec4 g = island(p + vec2(0, uNorth * .25)); c = mix(c, g.rgb, g.a * (1. - smoothstep(.1, .5, uNorth))); }
  }
  if (uSky > .001 && m > .001) {
    vec3 v = valley(p);
    if (uTide > .001) { // mist along the waterline hides the ground the photograph still holds there
      vec3 mist = pow(textureLod(uValley, vec2(.5 + p.x * .5, .44), 7.).rgb, vec3(2.2));
      v = mix(v, mist, smoothstep(.045, .006, p.y) * min(uTide * 3., 1.));
    }
    c = mix(c, v, m);
  }
  vec4 b = body(p, soft); b.a *= 1. - ahead;
  c += mix(vec3(1.5, .82, .34), vec3(.9, .85, .76), smoothstep(.2, .8, uDay)) * uHeat * exp(-max(length(p - uSun.xy) - uSun.z * .8, 0.) * 11.) * .5 * (1. - ahead);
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
  vec3 deep = mix(three(P(48., 42., 36.), P(48., 94., 124.), P(80., 122., 138.), uDay), P(1., 52., 58.), uNorth);
  float n = uNoon * smoothstep(.45, .95, uDay);
  deep = mix(deep, P(74., 178., 184.) * (.25 + uDay * .9), uAlps);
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
  vec3 far = uTide > .001 || uNorth > .999 ? heaven(vec2(p.x, .003), 0, .02) : air(vec2(p.x, .012), 0);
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
    float m = uLand > .001 ? 1. - smoothstep(edge - .05, edge, d) : 0.;
    if (uTide > .001) m *= smoothstep(tide - .17, tide, d); // later the ground sinks away in mist and the water is back
    if (m < .999) c = sea(p);
    if (uLand > .001 && m > .001) {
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
  c = rich(c, 1.25); // 25% more saturation in every scene, as Arun asked
  // The only thing laid over the picture is some shade behind the white words, at the foot and along the top.
  c *= 1. - .50 * smoothstep(.06, -.28, p.y) * (1. - .4 * uSpace) - .16 * smoothstep(uHorizon - .20, uHorizon, p.y);
  c += (hash(gl_FragCoord.xy + fract(uTime) * 91.) - .5) * .022;
  o = vec4(c, 1.);
}`;
