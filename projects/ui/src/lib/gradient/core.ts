import { isNonZero, nonZeroOr } from '../foundations/numeric';
/*
 * An animated sculptural ruby melt gradient: broad, softly lit 3D folds rising from and dissolving
 * back into the ground colour, blended in OKLab with sub-LSB dithering so dark ramps never band.
 * WebGL2 when available, Canvas 2D otherwise. Framework-free.
 */
import { glDraw, type GlProgram, glProgram } from '../pixel/core/gl';
import { luma, resolveColor, type Rgb } from '../pixel/core/palette';
import { PIXEL_PUSH_ATTR, PIXEL_SOURCE_CHANGE, PIXEL_STILL_ATTR } from '../pixel/core/source';
import { type PixelFrame, PixelSurface, type SurfaceOptions } from '../pixel/core/surface';

export interface GradientOptions {
  /** Token names or CSS colors: ground first, then shadow → body → light (2 to 8 stops). */
  colors: readonly string[];
  /** Fine film grain at device-pixel size, 0 to 1. */
  grain: number;
  /** Optional cap on backing pixels per CSS pixel; omit for full device resolution (capped by pixel budget). */
  resolution?: number;
}

export const GRADIENT_DEFAULTS: GradientOptions = {
  colors: ['--page', '--ruby-deep', '--ruby-800', '--ruby-700', '--ruby-bright'],
  grain: 0.16,
};

const MAX_STOPS = 8;
/** Total backing-pixel budget (~2560×1440 device pixels) so 4K/5K HiDPI viewports stay sharp and fast. */
const MAX_PIXELS = 2560 * 1440;
/** Adaptive scale steps used only when animated frame times stay slow. */
const PERF_STEPS = [1, 0.78, 0.6] as const;
const SLOW_FRAME_MS = 42;
const WARMUP_FRAMES = 8;
const SLOW_STREAK = 12;
/**
 * Frame cap while a pixel effect reads this canvas. The folds drift a fraction of a pixel per frame,
 * so 30 fps looks the same and halves both renders and the effect's pixel copy.
 */
const STACKED_FPS = 30;
/** Grid step of the Canvas 2D fallback, in backing pixels; the browser smooths the upscale. */
const FALLBACK_STEP = 4;

const UNIFORMS = ['uRes', 'uTime', 'uStops', 'uCount', 'uGrain', 'uLight'];

type Lab = readonly [l: number, a: number, b: number];

function srgbToLinear(byte: number): number {
  const x = byte / 255;
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
}

function linearToSrgb(x: number): number {
  const c = Math.min(1, Math.max(0, x));
  const s = c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;
  return Math.round(s * 255);
}

function rgbToOklab([r, g, b]: Rgb): Lab {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabToRgb([L, a, b]: Lab): Rgb {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  return [
    linearToSrgb(+4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    linearToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    linearToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

// One formula in GLSL and JS, so both renderers draw the same composed sculpture.
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uStops[${MAX_STOPS}];
uniform int uCount;
uniform float uGrain;
uniform float uLight;
in vec2 vUv;
out vec4 outColor;

vec3 oklabToLinear(vec3 c) {
  float l_ = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m_ = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s_ = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  float l = l_ * l_ * l_;
  float m = m_ * m_ * m_;
  float s = s_ * s_ * s_;
  return vec3(
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
}

vec3 linearToSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  vec3 lo = c * 12.92;
  vec3 hi = 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055;
  return mix(lo, hi, step(vec3(0.0031308), c));
}

// Interleaved gradient noise (Jimenez): blue-noise-like spatial spectrum, zero clumping.
float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

// Returns vec2(coverage, shade):
// - coverage: smooth silk-fold silhouette melting into ground at both foot (uv.y=0) and crown (uv.y=1)
// - shade: lowkey-3D overhead lighting across the curved folds (0 = deep shadow, 0.67 = brand ruby, 1 = specular crest)
vec2 sculptField(vec2 uv, float t, float lightMode) {
  float aspect = uRes.x / max(1.0, uRes.y);
  // Dampen ultra-wide aspect so 2560px keeps one grand sweeping sculpture instead of repeating waves.
  float x = (uv.x - 0.5) * mix(1.0, min(aspect, 2.3), 0.62);

  // Broad, serene 2D domain warp for natural silk drape.
  float wx = 0.30 * sin(uv.y * 2.2 - t * 0.11 + 0.7) + 0.16 * cos(x * 1.15 + t * 0.08 + 0.25);
  float wy = 0.075 * sin(x * 1.4 + t * 0.13 + 0.45) + 0.042 * cos(x * 2.25 - t * 0.09 + 2.1);
  float qx = x + wx;
  float qy = uv.y + wy;

  // Two counter-sweeping sculpted silk folds with gently varying ribbon breadth.
  float shift = lightMode * -0.08;
  float spine1 = 0.36 + shift + 0.195 * sin(qx * 1.55 - 0.45 + t * 0.14) + 0.065 * cos(qx * 2.6 + 1.25 - t * 0.10);
  float w1 = 1.0 + 0.28 * sin(qx * 1.1 - 0.6 + t * 0.09);
  float d1 = (qy - spine1) / w1;
  float lobe1 = exp(-d1 * d1 * (d1 > 0.0 ? 19.0 : 26.0));

  float spine2 = 0.27 + shift + 0.17 * sin(qx * 1.25 + 1.9 - t * 0.11) + 0.055 * sin(qx * 2.15 - 0.8 + t * 0.15);
  float w2 = 1.0 + 0.24 * cos(qx * 0.95 + 0.8 - t * 0.08);
  float d2 = (qy - spine2) / w2;
  float lobe2 = exp(-d2 * d2 * 22.0);

  // Soft underlying velvet swell so valleys breathe naturally.
  float spine3 = 0.32 + shift + 0.12 * cos(qx * 0.95 - 0.3 + t * 0.08);
  float d3 = qy - spine3;
  float veil = 0.34 * exp(-d3 * d3 * 9.0);

  float rawCover = clamp(max(lobe1, lobe2 * 0.88) + 0.20 * lobe1 * lobe2 + veil * 0.30, 0.0, 1.0);
  float foot = smoothstep(0.0, 0.22, uv.y);
  float crown = smoothstep(1.0, lightMode > 0.5 ? 0.57 : 0.73, uv.y);
  // In light mode, preserve a calm porcelain sanctuary behind the dark headline on every frame.
  float headClear = lightMode > 0.5
    ? 1.0 - smoothstep(0.45, 0.60, uv.y) * exp(-x * x * 1.15)
    : 1.0;
  float coverage = smoothstep(0.03, 0.96, rawCover) * foot * crown * headClear;

  // Overhead directional lighting: brand ruby (--ruby-700, ~0.65) as the body, deep shadows in the
  // fold troughs, and a focused --ruby-bright specular ribbon catching the upper inflection.
  float beam1 = 0.45 + 0.55 * cos(qx * 1.5 - 0.45 - t * 0.16);
  float rim1 = exp(-pow((d1 - 0.022) * 11.5, 2.0)) * beam1;

  float beam2 = 0.42 + 0.58 * sin(qx * 1.3 + 1.05 + t * 0.13);
  float rim2 = exp(-pow((d2 - 0.020) * 12.5, 2.0)) * beam2 * 0.58;

  // Fold-over-fold occlusion carves deep ruby shadows beneath the lit crest.
  float bodyTone = 0.22 + 0.32 * smoothstep(-0.16, 0.06, d1) + 0.16 * lobe1 - 0.26 * lobe2 * (1.0 - lobe1);
  float shade = clamp(bodyTone + rim1 * 0.46 + rim2 * 0.26, 0.0, 1.0);

  // On a light ground, keep the outer feather in vibrant brand/bright ruby so it never turns dusty brown.
  float lightEdge = lightMode * smoothstep(0.92, 0.12, coverage);
  shade = mix(shade, max(shade, 0.84), lightEdge);
  return vec2(coverage, shade);
}

vec3 sampleBody(float s) {
  int bodyCount = uCount - 1;
  if (bodyCount <= 1) return uStops[1];
  float p = clamp(s, 0.0, 1.0) * float(bodyCount - 1);
  int i = int(floor(p));
  int j = min(i + 1, bodyCount - 1);
  return mix(uStops[1 + i], uStops[1 + j], fract(p));
}

void main() {
  vec2 f = sculptField(vUv, uTime, uLight);
  vec3 lab = uCount <= 2
    ? mix(uStops[0], uStops[1], f.x * (0.45 + 0.55 * f.y))
    : mix(uStops[0], sampleBody(f.y), f.x);
  vec3 col = linearToSrgb(oklabToLinear(lab));

  // Triangular-PDF sub-LSB dithering eliminates 8-bit banding in dark ramps; optional device-pixel grain.
  float n1 = ign(gl_FragCoord.xy);
  float n2 = ign(gl_FragCoord.xy + vec2(17.0, 59.0));
  float tpdf = n1 - n2;
  float amp = (1.0 / 255.0) + uGrain * 0.022;
  outColor = vec4(clamp(col + tpdf * amp, 0.0, 1.0), 1.0);
}`;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function sculptField(
  u: number,
  v: number,
  aspect: number,
  t: number,
  lightMode: number,
): readonly [number, number] {
  const x = (u - 0.5) * (1 + (Math.min(aspect, 2.3) - 1) * 0.62);
  const wx = 0.3 * Math.sin(v * 2.2 - t * 0.11 + 0.7) + 0.16 * Math.cos(x * 1.15 + t * 0.08 + 0.25);
  const wy =
    0.075 * Math.sin(x * 1.4 + t * 0.13 + 0.45) + 0.042 * Math.cos(x * 2.25 - t * 0.09 + 2.1);
  const qx = x + wx;
  const qy = v + wy;

  const shift = lightMode * -0.08;
  const spine1 =
    0.36 +
    shift +
    0.195 * Math.sin(qx * 1.55 - 0.45 + t * 0.14) +
    0.065 * Math.cos(qx * 2.6 + 1.25 - t * 0.1);
  const w1 = 1.0 + 0.28 * Math.sin(qx * 1.1 - 0.6 + t * 0.09);
  const d1 = (qy - spine1) / w1;
  const lobe1 = Math.exp(-d1 * d1 * (d1 > 0 ? 19.0 : 26.0));

  const spine2 =
    0.27 +
    shift +
    0.17 * Math.sin(qx * 1.25 + 1.9 - t * 0.11) +
    0.055 * Math.sin(qx * 2.15 - 0.8 + t * 0.15);
  const w2 = 1.0 + 0.24 * Math.cos(qx * 0.95 + 0.8 - t * 0.08);
  const d2 = (qy - spine2) / w2;
  const lobe2 = Math.exp(-d2 * d2 * 22.0);

  const spine3 = 0.32 + shift + 0.12 * Math.cos(qx * 0.95 - 0.3 + t * 0.08);
  const d3 = qy - spine3;
  const veil = 0.34 * Math.exp(-d3 * d3 * 9.0);

  const rawCover = Math.min(
    1,
    Math.max(0, Math.max(lobe1, lobe2 * 0.88) + 0.2 * lobe1 * lobe2 + veil * 0.3),
  );
  const foot = smoothstep(0.0, 0.22, v);
  const crown = smoothstep(1.0, lightMode > 0.5 ? 0.57 : 0.73, v);
  const headClear =
    lightMode > 0.5 ? 1.0 - smoothstep(0.45, 0.6, v) * Math.exp(-x * x * 1.15) : 1.0;
  const coverage = smoothstep(0.03, 0.96, rawCover) * foot * crown * headClear;

  const beam1 = 0.45 + 0.55 * Math.cos(qx * 1.5 - 0.45 - t * 0.16);
  const rim1 = Math.exp(-(((d1 - 0.022) * 11.5) ** 2)) * beam1;

  const beam2 = 0.42 + 0.58 * Math.sin(qx * 1.3 + 1.05 + t * 0.13);
  const rim2 = Math.exp(-(((d2 - 0.02) * 12.5) ** 2)) * beam2 * 0.58;

  const bodyTone =
    0.22 + 0.32 * smoothstep(-0.16, 0.06, d1) + 0.16 * lobe1 - 0.26 * lobe2 * (1.0 - lobe1);
  let shade = Math.min(1, Math.max(0, bodyTone + rim1 * 0.46 + rim2 * 0.26));
  const lightEdge = lightMode * smoothstep(0.92, 0.12, coverage);
  shade = shade + (Math.max(shade, 0.84) - shade) * lightEdge;
  return [coverage, shade];
}

/** Draws the gradient into a canvas element, which other pixel effects can read as their source. */
export class MeltGradient {
  private readonly surface: PixelSurface;
  private readonly surfaceOptions: SurfaceOptions;
  private options: GradientOptions = GRADIENT_DEFAULTS;
  private gl: GlProgram | null = null;
  private readonly ctx2d: CanvasRenderingContext2D | null = null;
  private small: HTMLCanvasElement | null = null;
  private stopsLab: Lab[] = [];
  private readonly stopsFlat = new Float32Array(MAX_STOPS * 3);
  private lightMode = false;
  private theme = -1;
  private perfIndex = 0;
  private animFrames = 0;
  private slowStreak = 0;
  private avgDt = 16.7;

  /** The canvas's own listeners, dropped in destroy(). */
  private readonly listeners = new AbortController();

  constructor(
    private readonly canvas: HTMLCanvasElement,
    speed: () => number,
  ) {
    this.surfaceOptions = { speed, draw: (f) => this.draw(f) };
    this.updateResolutionCap();
    this.surface = new PixelSurface(canvas, 'gradient', this.surfaceOptions);
    canvas.setAttribute(PIXEL_PUSH_ATTR, '');
    // Kept, so effects reading this canvas from their own frame never see a cleared buffer.
    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      preserveDrawingBuffer: true,
    });
    this.gl = gl ? glProgram(gl, FRAG, UNIFORMS, 'rubyGradient') : null;
    if (!gl) {
      this.ctx2d = canvas.getContext('2d');
    }
    const { signal } = this.listeners;
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault(), { signal });
    canvas.addEventListener(
      'webglcontextrestored',
      () => {
        this.gl = gl ? glProgram(gl, FRAG, UNIFORMS, 'rubyGradient') : null;
        this.surface.invalidate();
      },
      { signal },
    );
  }

  /** True when drawing with WebGL2, false on the Canvas 2D fallback. */
  get accelerated(): boolean {
    return this.gl !== null;
  }

  set(options: Partial<GradientOptions>): void {
    this.options = { ...this.options, ...options };
    this.theme = -1;
    this.perfIndex = 0;
    this.animFrames = 0;
    this.slowStreak = 0;
    this.updateResolutionCap();
    this.surface.invalidate();
  }

  destroy(): void {
    this.gl?.gl.getExtension('WEBGL_lose_context')?.loseContext();
    this.surface.destroy();
    this.listeners.abort();
  }

  private targetScale(): number | undefined {
    const userCap =
      this.options.resolution !== undefined &&
      Boolean(this.options.resolution) &&
      this.options.resolution > 0
        ? this.options.resolution
        : Infinity;
    const cw = this.canvas.clientWidth;
    const ch = this.canvas.clientHeight;
    if (!isNonZero(cw) || !isNonZero(ch)) {
      return Number.isFinite(userCap) ? userCap : undefined;
    }
    const budgetCap = Math.sqrt(MAX_PIXELS / (cw * ch));
    const perfScale = Number.isFinite(userCap) ? 1 : PERF_STEPS[this.perfIndex];
    const cap = Math.min(userCap, budgetCap * perfScale);
    return Number.isFinite(cap) ? Math.max(0.25, cap) : undefined;
  }

  private updateResolutionCap(): void {
    this.surfaceOptions.resolution = this.targetScale();
  }

  private syncBackingSize(f: PixelFrame): { width: number; height: number } {
    this.updateResolutionCap();
    const dpr = Math.min(
      nonZeroOr(devicePixelRatio, 1),
      this.surfaceOptions.resolution ?? Infinity,
    );
    const w = Math.round(this.canvas.clientWidth * dpr);
    const h = Math.round(this.canvas.clientHeight * dpr);
    if (w > 0 && h > 0 && (w !== this.canvas.width || h !== this.canvas.height)) {
      this.canvas.width = w;
      this.canvas.height = h;
      return { width: w, height: h };
    }
    return { width: f.width, height: f.height };
  }

  private adaptPerformance(f: PixelFrame): void {
    if (
      f.speed <= 0 ||
      f.dt <= 0 ||
      (this.options.resolution !== undefined && Boolean(this.options.resolution))
    ) {
      return;
    }
    this.animFrames++;
    if (this.animFrames <= WARMUP_FRAMES) {
      return;
    }
    this.avgDt = this.avgDt * 0.8 + f.dt * 0.2;
    if (this.avgDt > SLOW_FRAME_MS && this.perfIndex < PERF_STEPS.length - 1) {
      this.slowStreak++;
      if (this.slowStreak >= SLOW_STREAK) {
        this.perfIndex++;
        this.slowStreak = 0;
        this.avgDt = 16.7;
        this.updateResolutionCap();
      }
    } else {
      this.slowStreak = 0;
    }
  }

  private loadStops(theme: number): void {
    const scope = this.canvas.parentElement ?? this.canvas;
    const raw = this.options.colors.slice(0, MAX_STOPS).map((c) => resolveColor(scope, c));
    this.lightMode = raw.length > 0 && luma(raw[0]) > 0.5;
    this.stopsLab = raw.map(rgbToOklab);
    this.stopsFlat.fill(0);
    this.stopsLab.forEach((lab, i) => this.stopsFlat.set(lab, i * 3));
    this.theme = theme;
  }

  private draw(f: PixelFrame): boolean {
    if (!isNonZero(f.width) || !isNonZero(f.height)) {
      return false;
    }
    this.surfaceOptions.maxFps = this.canvas.parentElement?.querySelector(
      ':scope > .ruby-pixel-canvas',
    )
      ? STACKED_FPS
      : undefined;
    this.adaptPerformance(f);
    const size = this.syncBackingSize(f);
    if (!isNonZero(size.width) || !isNonZero(size.height)) {
      return false;
    }
    if (f.theme !== this.theme) {
      this.loadStops(f.theme);
    }
    if (this.stopsLab.length < 2) {
      return false;
    }
    if (this.gl) {
      this.drawGl(this.gl, f, size.width, size.height);
    } else if (this.ctx2d) {
      this.draw2d(this.ctx2d, f, size.width, size.height);
    }
    const moving = f.speed > 0;
    this.canvas.toggleAttribute(PIXEL_STILL_ATTR, !moving);
    this.canvas.dispatchEvent(new Event(PIXEL_SOURCE_CHANGE));
    return moving;
  }

  private drawGl(prog: GlProgram, f: PixelFrame, width: number, height: number): void {
    const { gl, program, loc } = prog;
    gl.viewport(0, 0, width, height);
    gl.useProgram(program);
    gl.uniform2f(loc['uRes'], width, height);
    gl.uniform1f(loc['uTime'], f.time);
    gl.uniform3fv(loc['uStops'], this.stopsFlat);
    gl.uniform1i(loc['uCount'], this.stopsLab.length);
    gl.uniform1f(loc['uGrain'], this.options.grain);
    gl.uniform1f(loc['uLight'], this.lightMode ? 1 : 0);
    glDraw(prog);
  }

  /** Fallback: the same OKLab sculpture on a smoothed grid. */
  private draw2d(
    ctx: CanvasRenderingContext2D,
    f: PixelFrame,
    width: number,
    height: number,
  ): void {
    const cols = Math.max(2, Math.ceil(width / FALLBACK_STEP));
    const rows = Math.max(2, Math.ceil(height / FALLBACK_STEP));
    const small = (this.small ??= document.createElement('canvas'));
    if (small.width !== cols || small.height !== rows) {
      Object.assign(small, { width: cols, height: rows });
    }
    const img = new ImageData(cols, rows);
    const count = this.stopsLab.length;
    const bodyTop = count - 2;
    const ground = this.stopsLab[0];
    const aspect = width / Math.max(1, height);
    const light = this.lightMode ? 1 : 0;
    const data = img.data;
    for (let y = 0, o = 0; y < rows; y++) {
      const v = 1 - (y + 0.5) / rows;
      for (let x = 0; x < cols; x++, o += 4) {
        const [cov, shade] = sculptField((x + 0.5) / cols, v, aspect, f.time, light);
        let body: Lab;
        let mixT = cov;
        if (count <= 2) {
          body = this.stopsLab[1];
          mixT = cov * (0.45 + 0.55 * shade);
        } else {
          const p = shade * bodyTop;
          const i = Math.floor(p);
          const a = this.stopsLab[1 + i];
          const b = this.stopsLab[1 + Math.min(i + 1, bodyTop)];
          const s = p - i;
          body = [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s];
        }
        const [r, g, bl] = oklabToRgb([
          ground[0] + (body[0] - ground[0]) * mixT,
          ground[1] + (body[1] - ground[1]) * mixT,
          ground[2] + (body[2] - ground[2]) * mixT,
        ]);
        data[o] = r;
        data[o + 1] = g;
        data[o + 2] = bl;
        data[o + 3] = 255;
      }
    }
    small.getContext('2d')!.putImageData(img, 0, 0);
    Object.assign(ctx, { imageSmoothingEnabled: true, imageSmoothingQuality: 'high' });
    ctx.drawImage(small, 0, 0, width, height);
  }
}
