// The living picture behind /v5, drawn every frame: sky, sea, the sun that becomes a balloon, and the valley it leads to.
// One unit is the screen height, and (0, 0) is the middle of the horizon.
export const frag = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes;
uniform float uTime, uHorizon, uDay, uHeat, uSky, uLand, uZoom;
uniform vec3 uSun;   // x, y, radius
uniform vec3 uTouch; // x, y, strength of the ripple under the pointer
uniform sampler2D uValley, uBalloon;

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
  vec3 c = mix(mix(low, mid, smoothstep(0., .22, y)), high, smoothstep(.12, .75, y));
  vec2 q = p - uSun.xy;
  float near = exp(-length(q * vec2(.55, 1.5)) * 3.4);
  c += low * near * (.5 + uHeat * .8);
  // Long, thin cloud lying in perspective, lit from below near the sun.
  if (detail > 0) {
    vec2 k = vec2(p.x, 1.) / (y + .11);
    float d = fbm(k * vec2(.55, 1.5) + vec2(uTime * .006, 3.), detail);
    float cl = smoothstep(.50, .80, d) * smoothstep(.015, .13, y);
    vec3 lit = mix(mid * .75, low * 1.5 + vec3(.12, .03, .0), clamp(near * 1.7 + .15, 0., 1.));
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
  return pow(c, vec3(2.2)) * 1.05;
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
  float burn = smoothstep(uHeat * 1.5 - .25, uHeat * 1.5 + .25, dot(b.rgb, vec3(.33)) + .28 * (d / r));
  vec3 hot = mix(vec3(1.9, .56, .15), vec3(2.6, 1.15, .52), smoothstep(-1., 1., q.y / r)) * mix(1., 1.35, uDay);
  vec3 c = mix(hot, cloth + inside, max(burn * smoothstep(.0, .18, cool), smoothstep(.7, .95, cool)));
  return vec4(c, cover);
}

vec3 heaven(vec2 p, int detail, float soft) {
  vec3 c = air(p, detail);
  // The new sky opens outwards from the sun.
  if (uSky > .001) {
    float d = length((p - uSun.xy) * vec2(.8, 1.)) + (fbm(p * 3.2 + 4., 3) - .5) * .45;
    float m = 1. - smoothstep(uSky * 2.5 - .5, uSky * 2.5, d + .02);
    if (m > .001) c = mix(c, valley(p), m);
  }
  vec4 b = body(p, soft);
  c += vec3(1.3, .55, .2) * uHeat * exp(-max(length(p - uSun.xy) - uSun.z, 0.) * 9.) * .45;
  return mix(c, b.rgb, b.a);
}

vec3 sea(vec2 p) {
  float y = -p.y, dist = .16 / max(y, .0008);
  vec2 w = vec2(p.x * dist * 1.15, dist);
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
  // Rings from the pointer.
  vec2 u = (p - uTouch.xy) * vec2(1., 3.2);
  float ring = length(u);
  g += normalize(u + 1e-4) * sin(ring * 95. - t * 9.) * exp(-ring * 9.) * uTouch.z * 1.4;
  float flat_ = smoothstep(0., .10, y);
  vec2 r = vec2(p.x + g.x * .085 * (.35 + flat_), abs(y * .92 + .012 + g.y * .115 * (.25 + flat_)));
  float slope = clamp(.5 + g.y * .5, 0., 1.);
  vec3 mirror = heaven(r, 0, .02);
  mirror = min(mirror, vec3(7.)) * (.80 + .55 * smoothstep(.1, -.5, g.y) * flat_);
  float fres = mix(.92, .30, smoothstep(0., .42, y)) * mix(.72, 1.12, slope);
  vec3 deep = three(vec3(.004, .008, .016), vec3(.012, .035, .055), vec3(.02, .085, .11), uDay);
  vec3 c = mix(deep, mirror, clamp(fres, 0., 1.));
  // The far edge dissolves into the air.
  return mix(air(vec2(p.x, .012), 0), c, smoothstep(0., .022, y) * .85 + .15);
}

void main() {
  vec2 p = (gl_FragCoord.xy - vec2(uRes.x * .5, uRes.y * (1. - uHorizon))) / uRes.y;
  float px = 1. / uRes.y;
  vec3 c;
  if (p.y > 0.) c = heaven(p, 5, px * 1.5);
  else {
    // The ground follows the sky: daylight runs in from the horizon and the water turns to land under it.
    float d = -p.y + (fbm(vec2(p.x * 2.4, p.y * 7.) + 9., 4) - .5) * .20;
    float edge = uLand * .72 - .10;
    float m = 1. - smoothstep(edge - .05, edge, d);
    if (m < .999) c = sea(p);
    if (m > .001) {
      vec3 v = valley(p);
      c = m < .999 ? mix(c, v, m) : v;
      c += vec3(1.6, .75, .28) * smoothstep(.09, .0, abs(d - edge)) * m * (1. - uLand) * 1.1;
    }
    vec4 b = body(p, px * 1.5); // a low balloon hangs in front of the line; a low sun sinks behind it
    c = mix(c, b.rgb, b.a * smoothstep(.55, .3, uHeat));
  }
  // Film-like response, a little grain, soft corners.
  c *= 1. - .22 * dot(p * vec2(.55, .9), p * vec2(.55, .9));
  c *= .82;
  c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14);
  c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
  c += (hash(gl_FragCoord.xy + fract(uTime) * 91.) - .5) * .022;
  o = vec4(c, 1.);
}`;
