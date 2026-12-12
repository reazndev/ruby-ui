/*
 * Shaders of Living ASCII. Framework-free.
 *
 * Ported from living-ascii by Yusen (MIT, https://github.com/yusen-dev/living-ascii).
 * The field works in "units": one unit is one glyph pixel (a CSS pixel on most screens), so the
 * strands keep the size they were tuned at whatever the canvas resolution. Every animated term
 * repeats a whole number of times per loop (uT runs 0..1), so the motion loops without a seam.
 */
import { GLYPH_H, GLYPH_W, STROKE_ANGLES } from './living-glyphs';

/** Segments per strand. */
export const SEGMENTS = 7;

/** Glyphs in the atlas: 10 ramp + 8 angles × 4 weights. */
const GLYPHS = 10 + STROKE_ANGLES * 4;

const COMMON = `
uniform sampler2D uImg, uMap;
uniform vec2 uRes;    // field size in units
uniform vec2 uView;   // render target size in pixels
uniform vec4 uCrop;   // object-fit: cover window of the source, in 0..1
uniform vec2 uWind;
uniform vec3 uSheen;
uniform float uT, uLight, uAmp;
const float TAU = 6.28318530718;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
// Value noise that repeats every per cells (whole numbers), so drifting it by whole periods over a
// loop brings it back to the start. Only the drift axis wraps; the other gets a huge period.
float pnoise(vec2 p, vec2 per) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(mod(i, per)), hash(mod(i + vec2(1, 0), per)), u.x),
             mix(hash(mod(i + vec2(0, 1), per)), hash(mod(i + vec2(1, 1), per)), u.x), u.y);
}
float pfbm(vec2 p, vec2 per) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * pnoise(p, per); p *= 2.0; per *= 2.0; a *= 0.5; }
  return s / 0.9375;
}
vec3 toLin(vec3 c) { return pow(max(c, 0.0), vec3(2.2)); }
// Field uv (y up) to source uv (y down, cropped like object-fit: cover), and to the map (y up).
vec2 imgUv(vec2 uv) { return uCrop.xy + vec2(uv.x, 1.0 - uv.y) * uCrop.zw; }
vec4 mapAt(vec2 uv) { vec2 p = imgUv(uv); return texture(uMap, vec2(p.x, 1.0 - p.y)); }
vec2 isoOf(vec2 uv) { return vec2(uv.x * uRes.x / uRes.y, uv.y); }
vec2 windFrame(vec2 q) { return vec2(dot(q, uWind), dot(q, vec2(-uWind.y, uWind.x))); }

// The sun swings around the light already in the picture.
vec3 sunDir() {
  float az = uLight + 0.7 * sin(TAU * uT) + 0.15 * sin(TAU * 2.0 * uT + 1.3);
  float el = 0.8 + 0.25 * sin(TAU * uT + 2.1);
  return normalize(vec3(cos(az), sin(az), el));
}
// Warm light through drifting cloud gaps, cool shade elsewhere.
float sunPool(vec2 rq) { return smoothstep(0.32, 0.72, pfbm(rq * 1.3 + vec2(0.0, 5.1) - vec2(2.0 * uT, 0.0), vec2(2.0, 1000.0))); }
vec3 poolTint(float sun) { return mix(vec3(0.74, 0.84, 0.72), vec3(1.25, 1.2, 0.98), sun); }
// Relights the hills: normals from the ridge and clump heights, against the picture's own light.
float relight(vec2 uv) {
  vec2 px = 5.0 / uRes;
  vec4 l = mapAt(uv - vec2(px.x, 0.0)), r = mapAt(uv + vec2(px.x, 0.0));
  vec4 d = mapAt(uv - vec2(0.0, px.y)), u = mapAt(uv + vec2(0.0, px.y));
  vec3 N = normalize(vec3((l.r - r.r) * 7.0 + (l.g - r.g) * 2.5, (d.r - u.r) * 7.0 + (d.g - u.g) * 2.5, 1.0));
  vec3 L0 = normalize(vec3(cos(uLight), sin(uLight), 0.75));
  return clamp((0.3 + max(dot(N, sunDir()), 0.0)) / (0.3 + max(dot(N, L0), 0.0)), 0.5, 2.0);
}`;

const HEADER = '#version 300 es\nprecision highp float;\n';

/** Attribute locations, fixed so both strand programs share one vertex array. */
export const ATTR = { strand: 0, root: 1, param: 2, depth: 3 } as const;

export const STRAND_VERT = `${HEADER}${COMMON}
layout(location = ${ATTR.strand}) in vec2 aStrand;  // x: side (-1 | 1), y: segment 0..SEGMENTS
layout(location = ${ATTR.root}) in vec2 aRoot;      // root in field uv
layout(location = ${ATTR.param}) in vec4 aParam;    // length, width (units), own phase, rest curl
layout(location = ${ATTR.depth}) in float aDepth;
uniform vec3 uGust;     // pointer in units, strength 0..1
uniform vec2 uGustDir;  // the pointer's recent motion, length 0..1
out vec2 vRestUv, vDir;
out float vS, vSide, vGust;
const int SEG = ${SEGMENTS};

void main() {
  vec4 m = mapAt(aRoot);
  vec2 q = isoOf(aRoot), rq = windFrame(q);

  // The texture's direction, signed downwind. Where it has none, strands follow the wind with a little scatter.
  vec2 sv = m.ba * 2.0 - 1.0;
  float th = 0.5 * atan(sv.y, sv.x);
  vec2 d = vec2(cos(th), sin(th));
  if (dot(d, uWind) < 0.0) d = -d;
  float windAng = atan(uWind.y, uWind.x);
  float combed = length(sv) > 1e-4 ? atan(d.y, d.x) : windAng;
  float base = mix(windAng + (fract(aParam.z * 0.731) - 0.5) * 0.9, combed, smoothstep(0.04, 0.3, length(sv)));

  // The school: a broad turning wave sweeps downwind, sub-schools drift through it and turn at
  // their own moments, the whole field leans, and each strand adds a little motion of its own.
  float sub = pfbm(rq * 2.2 - vec2(8.0 * uT, 0.0), vec2(4.0, 1000.0)) * 2.0 - 1.0;
  float lean = 0.3 * sin(TAU * uT);
  float gust = smoothstep(0.25, 0.9, (0.5 + 0.5 * sin(TAU * 1.6 * rq.x - TAU * 3.0 * uT))
               * (0.5 + 0.9 * pfbm(rq * 4.0 - vec2(8.0 * uT, 0.0), vec2(8.0, 1000.0))));
  float amp = (1.05 + 0.6 * gust) * uAmp;
  float own = 0.12 * sin(TAU * 6.0 * uT + aParam.z) + 0.06 * sin(TAU * 9.0 * uT + aParam.z * 1.7);
  float L = aParam.x * (0.8 + 0.5 * m.g), W = aParam.y;

  // The pointer brushes through: strands near it lean along its motion, or away from it at rest.
  vec2 rootPx = aRoot * uRes;
  vec2 away = rootPx - uGust.xy;
  float reach = 70.0;
  float touch = uGust.z * exp(-dot(away, away) / (reach * reach));
  vec2 push = normalize(away + 1e-3) * (1.0 - length(uGustDir)) + uGustDir * 1.6;
  float pushAng = atan(push.y, push.x);

  int seg = int(aStrand.y + 0.5);
  float sHere = aStrand.y / float(SEG);
  vec2 pos = rootPx, rest = pos;
  float angHere = base, restHere = base;
  for (int i = 0; i <= SEG; i++) {
    float s = i == seg ? sHere : (float(i) + 0.5) / float(SEG);
    // The tip lags the root, so each turn whips up the strand.
    float wave = sin(TAU * (1.25 * rq.x + 0.3 * rq.y) - TAU * 3.0 * (uT - 0.03 * s) + 2.0 * sub);
    float heading = 0.62 * wave + 0.38 * sub + lean;
    float ra = base + aParam.w * s;
    float brush = clamp(atan(sin(pushAng - ra), cos(pushAng - ra)), -1.3, 1.3) * touch;
    // Capped so a strand never folds back over its own root.
    float bend = clamp(heading * amp + own + brush, -1.45, 1.45) * pow(s, 1.1);
    if (i == seg) { angHere = ra + bend; restHere = ra; break; }
    pos += vec2(cos(ra + bend), sin(ra + bend)) * L / float(SEG);
    rest += vec2(cos(ra), sin(ra)) * L / float(SEG);
  }
  vec2 dir = vec2(cos(angHere), sin(angHere)), rdir = vec2(cos(restHere), sin(restHere));
  float side = 0.5 * W * (1.0 - 0.85 * sHere) * aStrand.x;
  pos += vec2(-dir.y, dir.x) * side;
  rest += vec2(-rdir.y, rdir.x) * side;

  vRestUv = rest / uRes;
  vDir = dir;
  vS = sHere;
  vSide = aStrand.x;
  vGust = max(gust, touch * 0.8);
  // Taller clumps draw over the hollows.
  float z = 0.9 - 0.85 * (0.65 * m.g + 0.35 * aDepth);
  gl_Position = vec4(pos / uRes * 2.0 - 1.0, z, 1.0);
}`;

/** The strand's color: the picture it covered at rest, relit, with glints as it turns across the sun. */
export const STRAND_FRAG = `${HEADER}${COMMON}
in vec2 vRestUv, vDir;
in float vS, vSide, vGust;
out vec4 outColor;
void main() {
  float s = clamp(vS, 0.0, 1.0);
  vec3 c = toLin(texture(uImg, imgUv(vRestUv)).rgb);
  c *= mix(0.72, 1.18, pow(s, 0.6)) * (1.0 - 0.22 * vSide * vSide);  // darker roots, rounded edges
  float sun = sunPool(windFrame(isoOf(gl_FragCoord.xy / uView)));
  c *= mix(1.0, relight(vRestUv), 0.7) * poolTint(sun);
  // Anisotropic glint: a strand flashes as it turns across the sun, so regions flash together.
  vec3 T = normalize(vec3(vDir, 0.55));
  vec3 H = normalize(sunDir() + vec3(0.0, 0.0, 1.0));
  float th = dot(T, H);
  float glint = pow(sqrt(max(0.0, 1.0 - th * th)), 70.0) * smoothstep(0.2, 1.0, s);
  vec3 lightCol = vec3(1.0, 0.94, 0.7) * (0.35 + 0.65 * sun);
  c += lightCol * glint * (0.25 + 0.6 * vGust) * (0.3 + dot(c, vec3(2.0)));
  c += uSheen * vGust * sun * s * 0.6;
  outColor = vec4(c, 1.0);
}`;

/**
 * The strand's heading as a doubled-angle vector (opposite headings agree), weighted toward the
 * tip where the sway is largest. Packed into 0..1 so it fits an 8-bit target.
 */
export const DIR_FRAG = `${HEADER}
in vec2 vDir;
in float vS;
out vec4 outColor;
void main() {
  float w = 0.4 + clamp(vS, 0.0, 1.0);
  outColor = vec4(vec2(vDir.x * vDir.x - vDir.y * vDir.y, 2.0 * vDir.x * vDir.y) * 0.5 + 0.5, w / 1.4, 1.0);
}`;

/** The darker undergrowth that shows between the strands. */
export const GROUND_FRAG = `${HEADER}${COMMON}
in vec2 vUv;
out vec4 outColor;
void main() {
  vec3 c = toLin(textureLod(uImg, imgUv(vUv), 1.5).rgb) * 0.62;
  outColor = vec4(c * poolTint(sunPool(windFrame(isoOf(vUv)))), 1.0);
}`;

const VIGNETTE = `float vignette(vec2 uv) { vec2 v = (uv - 0.5) * vec2(1.15, 0.85); return 1.0 - 0.22 * pow(clamp(dot(v, v) * 2.4, 0.0, 1.0), 1.6); }
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }`;

/** Strands mode: grades the linear field onto the canvas (gamma, saturation, vignette, grain). */
export const GRADE_FRAG = `${HEADER}${VIGNETTE}
uniform sampler2D uField;
uniform float uFrame;
in vec2 vUv;
out vec4 outColor;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  vec3 c = pow(max(texture(uField, vUv).rgb, 0.0), vec3(1.0 / 2.2));
  c = mix(vec3(luma(c)), c, 1.2) * 1.06 * vignette(vUv);
  c += (hash(gl_FragCoord.xy + uFrame * 17.31) - 0.5) * 0.02;
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

/**
 * One texel per glyph cell: the cell's color (leaning toward its brightest pixel, to keep glints)
 * and, in alpha, the strands' heading bin plus how much they agree, packed as (bin + 0.9 × agree) / 8.
 */
export const REDUCE_FRAG = `${HEADER}
uniform sampler2D uField, uDir;
out vec4 outColor;
void main() {
  ivec2 cell = ivec2(gl_FragCoord.xy);
  ivec2 last = textureSize(uField, 0) - 1;
  vec3 sum = vec3(0.0), mx = vec3(0.0), dir = vec3(0.0);
  for (int y = 0; y < ${GLYPH_H}; y++)
    for (int x = 0; x < ${GLYPH_W}; x++) {
      ivec2 p = min(cell * ivec2(${GLYPH_W}, ${GLYPH_H}) + ivec2(x, y), last);
      vec3 c = clamp(texelFetch(uField, p, 0).rgb, 0.0, 16.0);
      sum += c;
      mx = max(mx, c);
      vec4 d = texelFetch(uDir, p, 0);
      float w = d.b * 1.4 * d.a;
      dir += vec3((d.rg * 2.0 - 1.0) * w, w);
    }
  const float N = ${GLYPH_W * GLYPH_H}.0;
  // The mean doubled-angle vector: half its angle is the heading, its length over the weight the agreement.
  float agree = dir.z > 1e-4 ? length(dir.xy) / dir.z : 0.0;
  float cover = dir.z / N;
  float theta = dir.z > 1e-4 ? mod(0.5 * atan(dir.y, dir.x), 3.14159265) : 0.0;
  float bin = mod(floor(theta / (3.14159265 / ${STROKE_ANGLES}.0) + 0.5), ${STROKE_ANGLES}.0);
  float conf = clamp(agree * smoothstep(0.15, 0.6, cover), 0.0, 1.0);
  outColor = vec4(mix(sum / N, mx, 0.3), (bin + 0.9 * conf) / ${STROKE_ANGLES}.0);
}`;

/**
 * Draws the glyphs. Each cell picks a stroke turned to its strands, or a ramp glyph where they
 * disagree, then solves its colors so the cell averages back to the strands' render: strokes take
 * the cell's own hue a step brighter, and the glow behind them makes up the rest.
 */
export const GLYPH_FRAG = `${HEADER}${VIGNETTE}
uniform sampler2D uCells, uAtlas;
uniform vec2 uRes;      // field size in units
uniform float uScale;   // device pixels per unit
uniform float uCover[${GLYPHS}];
out vec4 outColor;
const float RAMP = 10.0;
void main() {
  vec2 fc = floor(gl_FragCoord.xy / uScale);
  ivec2 cell = ivec2(fc) / ivec2(${GLYPH_W}, ${GLYPH_H});
  ivec2 local = ivec2(fc) - cell * ivec2(${GLYPH_W}, ${GLYPH_H});
  vec4 texel = texelFetch(uCells, cell, 0);
  vec3 c = pow(max(texel.rgb, 0.0), vec3(1.0 / 2.2));
  c = clamp(mix(vec3(luma(c)), c, 1.2) * 1.06, 0.0, 1.0);
  c = mix(vec3(luma(c)), c, 0.97);
  float l = luma(c);
  float packed = texel.a * ${STROKE_ANGLES}.0 + 0.001;
  float bin = floor(packed);
  float conf = fract(packed) / 0.9;
  // Shadows keep visible strokes; only the deepest gaps thin out to dots.
  float v = smoothstep(0.0, 0.8, l);
  float idx;
  if (conf > 0.3 && v > 0.03) {
    float weight = v < 0.12 ? 0.0 : v < 0.35 ? 1.0 : v < 0.65 ? 2.0 : 3.0;
    idx = RAMP + weight * ${STROKE_ANGLES}.0 + bin;
  } else {
    idx = clamp(floor(pow(v, 1.3) * RAMP), 0.0, RAMP - 1.0);
  }
  float m = texelFetch(uAtlas, ivec2(int(idx) * ${GLYPH_W} + local.x, local.y), 0).r;
  float f = uCover[int(idx + 0.5)];

  // What the cell should average to; shadows end a little deeper than the strands.
  float target = l * (0.82 + 0.17 * smoothstep(0.15, 0.7, l));
  // Strokes: the cell's hue, brightened a lot in shadow so they read, a little in highlights.
  float mx = max(c.r, max(c.g, c.b));
  vec3 hue = c / max(mx, 1e-4);
  float boost = mix(2.0, 1.3, smoothstep(0.2, 0.7, l));
  float gv = min(min(1.0, mx * boost), target / max(f * max(luma(hue), 1e-4), 1e-4));
  vec3 ink = hue * gv;
  // Near full brightness the stroke eases toward warm cream, as sunlit tips do, instead of going neon.
  ink = mix(ink, vec3(luma(ink)) * vec3(1.04, 1.0, 0.82), 0.35 * smoothstep(0.75, 1.0, gv));
  // The glow behind the strokes makes up the rest of the cell's brightness.
  float b = f < 0.999 ? clamp((target - f * luma(ink)) / ((1.0 - f) * max(l, 1e-4)), 0.0, 1.0 / max(mx, 1e-4)) : 0.0;
  vec3 col = m > 0.5 ? ink : c * b;
  outColor = vec4(col * vignette(fc / uRes), 1.0);
}`;
