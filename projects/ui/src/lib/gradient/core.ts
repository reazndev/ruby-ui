/*
 * An animated melt gradient: bands of colour stacked from the foot up, fused where they meet, their
 * edges rising in soft peaks that drift sideways. WebGL2 when available, Canvas 2D otherwise.
 * Framework-free.
 */
import { GlProgram, glDraw, glProgram } from '../pixel/core/gl';
import { Rgb, resolveColor } from '../pixel/core/palette';
import { PIXEL_SOURCE_CHANGE, PIXEL_STILL_ATTR } from '../pixel/core/source';
import { PixelFrame, PixelSurface } from '../pixel/core/surface';

export interface GradientOptions {
  /** Token names or CSS colors from the foot (bottom) to the ground (top), 2 to 8 of them. */
  colors: readonly string[];
  /** Film grain, 0 to 1. */
  grain: number;
}

export const GRADIENT_DEFAULTS: GradientOptions = {
  colors: ['--ruby-1000', '--ruby-900', '--ruby-bright', '--ruby-700', '--purple-300', '--page'],
  grain: 0.5,
};

const MAX_STOPS = 8;
/** The art is soft, so half a backing pixel per CSS pixel is plenty; effects on top sample it anyway. */
const RESOLUTION = 0.5;
/** Grid step of the Canvas 2D fallback, in backing pixels; the browser smooths the upscale. */
const FALLBACK_STEP = 6;

const UNIFORMS = ['uRes', 'uTime', 'uStops', 'uCount', 'uGrain'];

// One formula in GLSL and JS, so both renderers draw the same picture.
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uStops[${MAX_STOPS}];
uniform int uCount;
uniform float uGrain;
in vec2 vUv;
out vec4 outColor;

float level(vec2 uv, float t) {
  float x = (uv.x - 0.5) * uRes.x / uRes.y;
  float peak = 0.55 * sin(x * 2.3 + t * 0.31) + 0.3 * sin(x * 4.1 - t * 0.23 + 1.7) + 0.15 * sin(x * 7.3 + t * 0.47 + 4.2);
  float warp = 0.035 * sin(x * 1.7 + uv.y * 3.1 - t * 0.19);
  return uv.y * 1.3 - 0.16 - 0.2 * peak * (1.0 - 0.5 * uv.y) + warp;
}

void main() {
  float p = clamp(level(vUv, uTime), 0.0, 1.0) * float(uCount - 1);
  int i = int(floor(p));
  vec3 col = mix(uStops[i], uStops[min(i + 1, uCount - 1)], smoothstep(0.0, 1.0, fract(p)));
  float n = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
  outColor = vec4(col + (n - 0.5) * uGrain * 0.14, 1.0);
}`;

function level(u: number, v: number, aspect: number, t: number): number {
  const x = (u - 0.5) * aspect;
  const peak = 0.55 * Math.sin(x * 2.3 + t * 0.31) + 0.3 * Math.sin(x * 4.1 - t * 0.23 + 1.7) + 0.15 * Math.sin(x * 7.3 + t * 0.47 + 4.2);
  const warp = 0.035 * Math.sin(x * 1.7 + v * 3.1 - t * 0.19);
  return v * 1.3 - 0.16 - 0.2 * peak * (1 - 0.5 * v) + warp;
}

/** Draws the gradient into a canvas element, which other pixel effects can read as their source. */
export class MeltGradient {
  private readonly surface: PixelSurface;
  private options = GRADIENT_DEFAULTS;
  private gl: GlProgram | null = null;
  private ctx2d: CanvasRenderingContext2D | null = null;
  private small: HTMLCanvasElement | null = null;
  private stops: Rgb[] = [];
  private theme = -1;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    speed: () => number,
  ) {
    this.surface = new PixelSurface(canvas, 'gradient', { speed, draw: (f) => this.draw(f), resolution: RESOLUTION });
    // Kept, so effects reading this canvas from their own frame never see a cleared buffer.
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
    this.gl = gl ? glProgram(gl, FRAG, UNIFORMS, 'ruGradient') : null;
    if (!gl) this.ctx2d = canvas.getContext('2d');
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => {
      this.gl = gl ? glProgram(gl, FRAG, UNIFORMS, 'ruGradient') : null;
      this.surface.invalidate();
    });
  }

  /** True when drawing with WebGL2, false on the Canvas 2D fallback. */
  get accelerated(): boolean {
    return this.gl !== null;
  }

  set(options: Partial<GradientOptions>): void {
    this.options = { ...this.options, ...options };
    this.theme = -1;
    this.surface.invalidate();
  }

  destroy(): void {
    this.gl?.gl.getExtension('WEBGL_lose_context')?.loseContext();
    this.surface.destroy();
  }

  private draw(f: PixelFrame): boolean {
    if (!f.width || !f.height) return false;
    if (f.theme !== this.theme) {
      const scope = this.canvas.parentElement ?? this.canvas;
      this.stops = this.options.colors.slice(0, MAX_STOPS).map((c) => resolveColor(scope, c));
      this.theme = f.theme;
    }
    if (this.stops.length < 2) return false;
    if (this.gl) this.drawGl(this.gl, f);
    else if (this.ctx2d) this.draw2d(this.ctx2d, f);
    const moving = f.speed > 0;
    this.canvas.toggleAttribute(PIXEL_STILL_ATTR, !moving);
    this.canvas.dispatchEvent(new Event(PIXEL_SOURCE_CHANGE));
    return moving;
  }

  private drawGl(prog: GlProgram, f: PixelFrame): void {
    const { gl, program, loc } = prog;
    gl.viewport(0, 0, f.width, f.height);
    gl.useProgram(program);
    const flat = new Float32Array(MAX_STOPS * 3);
    this.stops.forEach((c, i) => flat.set([c[0] / 255, c[1] / 255, c[2] / 255], i * 3));
    gl.uniform2f(loc['uRes'], f.width, f.height);
    gl.uniform1f(loc['uTime'], f.time);
    gl.uniform3fv(loc['uStops'], flat);
    gl.uniform1i(loc['uCount'], this.stops.length);
    gl.uniform1f(loc['uGrain'], this.options.grain);
    glDraw(prog);
  }

  /** Fallback: the same picture on a coarse grid, upscaled with smoothing, without the grain. */
  private draw2d(ctx: CanvasRenderingContext2D, f: PixelFrame): void {
    const cols = Math.ceil(f.width / FALLBACK_STEP);
    const rows = Math.ceil(f.height / FALLBACK_STEP);
    const small = (this.small ??= document.createElement('canvas'));
    if (small.width !== cols || small.height !== rows) Object.assign(small, { width: cols, height: rows });
    const img = new ImageData(cols, rows);
    const top = this.stops.length - 1;
    const aspect = f.width / f.height;
    for (let y = 0, o = 0; y < rows; y++) {
      const v = 1 - (y + 0.5) / rows;
      for (let x = 0; x < cols; x++, o += 4) {
        const p = Math.min(1, Math.max(0, level((x + 0.5) / cols, v, aspect, f.time))) * top;
        const i = Math.floor(p);
        const a = this.stops[i];
        const b = this.stops[Math.min(i + 1, top)];
        const t = p - i;
        const s = t * t * (3 - 2 * t);
        img.data.set([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s, 255], o);
      }
    }
    small.getContext('2d')!.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(small, 0, 0, f.width, f.height);
  }
}
