/*
 * The looks of the shader effect. Each mode is one GLSL function,
 * `vec3 effect(vec2 p, float a, vec3 clean)`, compiled after a shared prelude into its own program.
 * `p` is the pixel in device pixels from the top left, `a` how much effect it gets (0..1, from the
 * hover wipe and the scroll position), `clean` the untouched picture there. Framework-free.
 */

export type PixelFxMode =
  | 'glitch'
  | 'chromatic'
  | 'bloom'
  | 'duotone'
  | 'thermal'
  | 'xray'
  | 'hex'
  | 'zoom'
  | 'liquid'
  | 'kaleidoscope';

export interface PixelFxLook {
  readonly glsl: string;
  /** Changes over time by itself, so it keeps drawing frames (it still stands still at Instant). */
  readonly animated?: boolean;
}

export const FX_PRELUDE = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform sampler2D uMask;
uniform vec2 uRes;
uniform vec4 uCrop;
uniform float uSrcScale;
uniform float uCell;
uniform float uUseMask;
uniform float uScroll;
uniform vec2 uView;
uniform vec3 uPointer;
uniform float uReach;
uniform float uTime;
uniform vec3 uInk;
uniform vec3 uPaper;
uniform float uSampled;
in vec2 vUv;
out vec4 outColor;

const float TAU = 6.2831853;

/** The picture at device pixel p, prefiltered to a footprint of px device pixels. */
vec3 tex(vec2 p, float px) {
  vec2 uv = uCrop.xy + clamp(p / uRes, 0.0, 1.0) * uCrop.zw;
  return textureLod(uTex, uv, log2(max(1.0, px * uSrcScale))).rgb;
}
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float w = 0.5;
  for (int i = 0; i < 4; i++) { v += w * noise(p); p = p * 2.03 + 17.0; w *= 0.5; }
  return v;
}
/** Sobel edge strength of the picture, sampled r device pixels apart. */
float edge(vec2 p, float r) {
  float tl = luma(tex(p + vec2(-r, -r), r)), tc = luma(tex(p + vec2(0, -r), r)), tr = luma(tex(p + vec2(r, -r), r));
  float ml = luma(tex(p + vec2(-r, 0), r)), mr = luma(tex(p + vec2(r, 0), r));
  float bl = luma(tex(p + vec2(-r, r), r)), bc = luma(tex(p + vec2(0, r), r)), br = luma(tex(p + vec2(r, r), r));
  float gx = tr + 2.0 * mr + br - tl - 2.0 * ml - bl;
  float gy = bl + 2.0 * bc + br - tl - 2.0 * tc - tr;
  return length(vec2(gx, gy));
}
/** The pointer's pull at p: 1 under it, fading over r device pixels, 0 when it is away. */
float lens(vec2 p, float r) {
  float d = distance(p, uPointer.xy);
  return uPointer.z * exp(-(d * d) / (r * r));
}
/** Where the effect centres: the middle, drawn toward the pointer while it is over the host. */
vec2 focus() { return mix(uRes * 0.5, uPointer.xy, uPointer.z); }
float amount(vec2 p) {
  float a = 1.0;
  if (uUseMask > 0.5) a *= texelFetch(uMask, ivec2(p / uCell), 0).r;
  if (uScroll > 0.5) {
    float y = (uView.x + p.y) / uView.y;
    a *= smoothstep(0.0, 1.0, clamp(max(1.0 - y / 0.42, (y - 0.58) / 0.42), 0.0, 1.0));
  }
  return a;
}
float vignette(vec2 p, float k) { vec2 c = p / uRes - 0.5; return 1.0 - k * dot(c, c); }
`;

export const FX_MAIN = `
void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uRes;
  outColor = vec4(clamp(effect(p, amount(p), tex(p, 1.0)), 0.0, 1.0), 1.0);
}`;

/** Colour-mapping looks let the pointer lens show the real picture through them. */
const REVEAL = 'a *= 1.0 - lens(p, uReach);';

export const FX_LOOKS: Record<PixelFxMode, PixelFxLook> = {
  // Digital corruption: torn rows, RGB split and blocky macroblocks, in bursts.
  glitch: {
    animated: true,
    glsl: `
vec3 effect(vec2 p, float a, vec3 clean) {
  float tick = floor(uTime * 14.0);
  float burst = 0.35 + 0.65 * step(0.55, hash(vec2(floor(uTime * 2.5), 3.0)));
  float boost = lens(p, uReach * 1.4);
  float row = floor(p.y / (uCell * 3.0));
  float torn = step(1.0 - 0.22 * burst - 0.5 * boost, hash(vec2(row, tick)));
  vec2 q = p + vec2((hash(vec2(row, tick + 7.0)) - 0.5) * uRes.x * 0.14 * torn, 0.0);
  float split = uCell * (0.5 + 2.5 * torn * burst + 3.0 * boost);
  vec3 c = vec3(tex(q + vec2(split, 0.0), 1.0).r, tex(q, 1.0).g, tex(q - vec2(split, 0.0), 1.0).b);
  float blockSize = uCell * 6.0;
  vec2 block = floor(p / blockSize);
  float corrupt = step(0.985 - 0.04 * burst, hash(block + tick));
  vec3 smear = tex((block + vec2(0.5, hash(block) * 3.0)) * blockSize, blockSize);
  c = mix(c, smear, corrupt);
  c += (hash(vec2(floor(p.y / 2.0), tick)) - 0.5) * 0.07;
  return mix(clean, c, a);
}`,
  },

  // Lens fringing: colour channels pull apart toward the edges and around the pointer.
  chromatic: {
    glsl: `
vec3 effect(vec2 p, float a, vec3 clean) {
  vec2 d = (p - focus()) / uRes.y;
  float k = uCell * (length(d) * 3.0 + 2.0 * lens(p, uReach)) * a;
  vec2 dir = normalize(d + 1e-5) * k;
  float r = (tex(p + dir, 1.0).r + tex(p + dir * 0.6, 1.0).r) * 0.5;
  float b = (tex(p - dir, 1.0).b + tex(p - dir * 0.6, 1.0).b) * 0.5;
  return vec3(r, clean.g, b);
}`,
  },

  // Highlights glow outward, summed from wider and wider mip levels.
  bloom: {
    glsl: `
vec3 effect(vec2 p, float a, vec3 clean) {
  vec3 glow = vec3(0.0);
  float w = 1.0;
  for (int i = 0; i < 5; i++) {
    vec3 c = tex(p, uCell * exp2(float(i)));
    glow += c * smoothstep(0.62, 1.0, luma(c)) * w;
    w *= 0.8;
  }
  return clean + glow * (0.35 + 0.6 * lens(p, uReach)) * a;
}`,
  },

  // Two tones: the darker of ink and paper takes the shadows, the lighter the highlights.
  duotone: {
    glsl: `
vec3 effect(vec2 p, float a, vec3 clean) {
  ${REVEAL}
  vec3 ink = uSampled > 0.5 ? clean / max(0.05, max(clean.r, max(clean.g, clean.b))) : uInk;
  bool inkDark = luma(ink) < luma(uPaper);
  vec3 lo = inkDark ? ink : uPaper;
  vec3 hi = inkDark ? uPaper : ink;
  float t = smoothstep(0.04, 0.96, luma(tex(p, max(1.0, uCell * 0.25))));
  return mix(clean, mix(lo, hi, t), a);
}`,
  },

  // Heat camera: brightness through a black, violet, red, orange, white ramp, at sensor resolution.
  thermal: {
    glsl: `
vec3 heat(float t) {
  vec3 c = mix(vec3(0.02, 0.0, 0.12), vec3(0.32, 0.0, 0.62), smoothstep(0.0, 0.25, t));
  c = mix(c, vec3(0.9, 0.05, 0.3), smoothstep(0.2, 0.5, t));
  c = mix(c, vec3(1.0, 0.55, 0.0), smoothstep(0.45, 0.75, t));
  return mix(c, vec3(1.0, 1.0, 0.78), smoothstep(0.75, 1.0, t));
}
vec3 effect(vec2 p, float a, vec3 clean) {
  ${REVEAL}
  float t = luma(tex(p, uCell));
  return mix(clean, heat(smoothstep(0.03, 0.97, t)), a);
}`,
  },

  // X-ray: inverted brightness with the outlines lit, in a cold blue.
  xray: {
    glsl: `
vec3 effect(vec2 p, float a, vec3 clean) {
  ${REVEAL}
  float r = max(1.0, uCell * 0.3);
  float l = pow(1.0 - luma(tex(p, r)), 1.5) + edge(p, r) * 1.4;
  vec3 c = mix(vec3(0.0, 0.02, 0.07), vec3(0.72, 0.9, 1.0), clamp(l, 0.0, 1.0));
  return mix(clean, c * vignette(p, 0.9), a);
}`,
  },

  // Hexagon mosaic; the pointer clears a lens of the clean picture.
  hex: {
    glsl: `
vec3 effect(vec2 p, float a, vec3 clean) {
  if (a < 0.001) return clean;
  float s = mix(1.0, uCell, a * (1.0 - lens(p, uReach)));
  const vec2 r = vec2(1.0, 1.7320508);
  vec2 q = p / s;
  vec2 g1 = mod(q, r) - r * 0.5;
  vec2 g2 = mod(q - r * 0.5, r) - r * 0.5;
  vec2 g = dot(g1, g1) < dot(g2, g2) ? g1 : g2;
  vec3 c = tex((q - g) * s, s);
  float rim = smoothstep(0.38, 0.5, max(abs(g.x), dot(abs(g), vec2(0.5, 0.8660254))));
  return c * (1.0 - 0.12 * rim * a);
}`,
  },

  // Zoom blur: everything streaks toward the centre, or toward the pointer while it is over.
  zoom: {
    glsl: `
vec3 effect(vec2 p, float a, vec3 clean) {
  vec2 d = focus() - p;
  float k = a * uCell * 0.022;
  float jitter = hash(p);
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 16; i++) {
    float t = (float(i) + jitter) / 16.0 * k;
    acc += tex(p + d * t, 1.0 + length(d) * k / 16.0);
  }
  return acc / 16.0;
}`,
  },

  // Liquid glass: the picture flows on slow noise, and the pointer drops ripples into it.
  liquid: {
    animated: true,
    glsl: `
vec3 effect(vec2 p, float a, vec3 clean) {
  vec2 uv = p / uRes.y;
  float t = uTime * 0.22;
  vec2 flow = vec2(fbm(uv * 2.6 + vec2(t, 0.0)), fbm(uv * 2.6 + vec2(0.0, t) + 5.2)) - 0.5;
  vec2 off = flow * uCell * 7.0 * a;
  float d = distance(p, uPointer.xy);
  float ripple = sin(d / (uCell * 1.6) - uTime * 6.0) * exp(-d / uReach) * uPointer.z;
  off += (p - uPointer.xy) / max(d, 1.0) * ripple * uCell * 1.4;
  vec3 c = tex(p + off, 1.0);
  return c + pow(max(0.0, flow.x + flow.y + 0.25), 3.0) * 0.35 * a;
}`,
  },

  // Kaleidoscope: the picture mirrored into `cell` slices that turn slowly around the centre.
  kaleidoscope: {
    animated: true,
    glsl: `
vec3 effect(vec2 p, float a, vec3 clean) {
  if (a < 0.001) return clean;
  vec2 d = p - focus();
  float slice = TAU / max(2.0, floor(uCell));
  float ang = mod(atan(d.y, d.x) + uTime * 0.12, slice);
  ang = abs(ang - slice * 0.5);
  vec2 q = uRes * 0.5 + vec2(cos(ang), sin(ang)) * length(d);
  return mix(clean, tex(q, 1.0), a);
}`,
  },
};

/** Every look, in the order the docs list them. */
export const PIXEL_FX_MODES = Object.keys(FX_LOOKS) as readonly PixelFxMode[];

/** The full fragment shader of one look. */
export const fxSource = (mode: PixelFxMode): string => FX_PRELUDE + FX_LOOKS[mode].glsl + FX_MAIN;
