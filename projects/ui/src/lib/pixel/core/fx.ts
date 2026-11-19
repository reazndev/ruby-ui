/*
 * Image shaders for pixel art: pixelate, halftone and CRT over an image, video or canvas.
 * WebGL2 when available, Canvas 2D otherwise. Framework-free.
 */
import { RU_DURATION } from '../../foundations/motion/motion';
import { edgeAmount } from './dither';
import { blueNoise } from './noise';
import { Rgb, luma, resolveColor } from './palette';
import { RevealMask } from './reveal';
import { PixelSource, Sampler, coverCrop, findSource, onSourceChange, sourceLive, sourceReady, sourceSize } from './source';
import { PixelFrame, PixelSurface, PointerEventInfo } from './surface';

export type PixelFxMode = 'pixelate' | 'halftone' | 'crt';

export interface PixelFxOptions {
  mode: PixelFxMode;
  /** Pixel, dot or scanline size in CSS pixels. */
  cell: number;
  /** Halftone ink: a token, a CSS color, or `sampled` for the picture's own colors. */
  color: string;
  /** Pixelate clears a lens around the pointer, halftone dots swell, CRT bulges. */
  pointer: boolean;
  /**
   * `none`: always on. `hover`: the pointer wipes the effect away from where it enters and back from
   * where it leaves. `scroll`: clean in the middle of the viewport, effect toward its edges.
   */
  trigger: 'none' | 'hover' | 'scroll';
}

export const PIXEL_FX_DEFAULTS: PixelFxOptions = { mode: 'pixelate', cell: 8, color: '--fg', pointer: false, trigger: 'none' };

const MODES: Record<PixelFxMode, number> = { pixelate: 0, halftone: 1, crt: 2 };

const VERT = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform sampler2D uMask;
uniform vec2 uRes;
uniform vec4 uCrop;
uniform float uSrcScale;
uniform float uCell;
uniform int uMode;
uniform float uUseMask;
uniform float uScroll;
uniform vec2 uView;
uniform vec3 uPointer;
uniform float uReach;
uniform float uTime;
uniform vec3 uInk;
uniform vec3 uPaper;
uniform float uSampled;
uniform float uPaperLight;
in vec2 vUv;
out vec4 outColor;

vec3 tex(vec2 p, float px) {
  vec2 uv = uCrop.xy + clamp(p / uRes, 0.0, 1.0) * uCrop.zw;
  return textureLod(uTex, uv, log2(max(1.0, px * uSrcScale))).rgb;
}
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float lens(vec2 p, float r) {
  float d = distance(p, uPointer.xy);
  return uPointer.z * exp(-(d * d) / (r * r));
}
float amount(vec2 p) {
  float a = 1.0;
  if (uUseMask > 0.5) a *= texelFetch(uMask, ivec2(p / uCell), 0).r;
  if (uScroll > 0.5) {
    float y = (uView.x + p.y) / uView.y;
    a *= smoothstep(0.0, 1.0, clamp(max(1.0 - y / 0.42, (y - 0.58) / 0.42), 0.0, 1.0));
  }
  return a;
}

vec3 pixelate(vec2 p, float a) {
  float s = a * (1.0 - lens(p, uReach));
  float c = mix(1.0, uCell, s);
  return tex((floor(p / c) + 0.5) * c, c);
}

vec3 halftone(vec2 p, float a, vec3 clean) {
  const float ang = 0.4636;
  mat2 rot = mat2(cos(ang), sin(ang), -sin(ang), cos(ang));
  vec2 rp = rot * p;
  vec2 centre = (floor(rp / uCell) + 0.5) * uCell;
  vec3 sc = tex(transpose(rot) * centre, uCell);
  float cover = smoothstep(0.1, 0.92, uPaperLight > 0.5 ? 1.0 - luma(sc) : luma(sc));
  float r = sqrt(cover) * uCell * 0.6 * (1.0 + 0.9 * lens(p, uReach));
  float dotMask = 1.0 - smoothstep(r - 0.8, r + 0.8, length(rp - centre));
  vec3 ink = uSampled > 0.5 ? sc : uInk;
  return mix(clean, mix(uPaper, ink, dotMask), a);
}

vec3 crt(vec2 p, float a, vec3 clean) {
  vec2 uv = p / uRes;
  vec2 cc = uv - 0.5;
  float l = lens(p, uReach * 1.3) * a;
  vec2 warped = uv + cc * dot(cc, cc) * 0.12 * a - (p - uPointer.xy) / uRes * l * 0.2;
  if (warped.x < 0.0 || warped.y < 0.0 || warped.x > 1.0 || warped.y > 1.0) return mix(clean, vec3(0.015), a);
  vec2 wp = warped * uRes;
  float row = floor(wp.y / uCell);
  vec2 sp = vec2(wp.x, (row + 0.5) * uCell);
  float ab = (1.0 + 4.0 * l) * a * uCell / 6.0;
  vec3 c3 = vec3(tex(sp + vec2(ab, 0.0), 2.0).r, tex(sp, 2.0).g, tex(sp - vec2(ab, 0.0), 2.0).b);
  float scan = 0.42 + 0.58 * sin(fract(wp.y / uCell) * 3.14159);
  float sub = mod(floor(wp.x / max(1.0, uCell / 3.0)), 3.0);
  vec3 grille = vec3(sub == 0.0, sub == 1.0, sub == 2.0) * 0.5 + 0.62;
  float band = 1.0 + 0.09 * smoothstep(0.06, 0.0, abs(fract(warped.y - uTime * 0.11) - 0.5));
  float flicker = 1.0 + 0.012 * sin(uTime * 61.0);
  float vignette = 1.0 - 0.9 * dot(cc, cc);
  vec3 tube = c3 * scan * grille * 1.32 * band * flicker * vignette;
  return mix(clean, tube, a);
}

void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uRes;
  float a = amount(p);
  vec3 clean = tex(p, 1.0);
  vec3 col = uMode == 0 ? mix(clean, pixelate(p, a), step(0.001, a)) : uMode == 1 ? halftone(p, a, clean) : crt(p, a, clean);
  outColor = vec4(col, 1.0);
}`;

interface GlState {
  gl: WebGL2RenderingContext;
  program: WebGLProgram;
  tex: WebGLTexture;
  mask: WebGLTexture;
  vao: WebGLVertexArrayObject;
  loc: Record<string, WebGLUniformLocation | null>;
}

function compile(gl: WebGL2RenderingContext): GlState | null {
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('[ruPixelFx]', gl.getShaderInfoLog(s));
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  const names = ['uTex', 'uMask', 'uRes', 'uCrop', 'uSrcScale', 'uCell', 'uMode', 'uUseMask', 'uScroll', 'uView', 'uPointer', 'uReach', 'uTime', 'uInk', 'uPaper', 'uSampled', 'uPaperLight'];
  const loc = Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(program, n)]));
  const texture = (filter: number) => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === gl.NEAREST ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  return {
    gl,
    program,
    tex: texture(gl.LINEAR_MIPMAP_LINEAR),
    mask: texture(gl.NEAREST),
    vao: gl.createVertexArray()!,
    loc,
  };
}

/** Draws a shader effect over the host's media child. */
export class PixelFx {
  private readonly surface: PixelSurface;
  private options = PIXEL_FX_DEFAULTS;
  private gl: GlState | null = null;
  private ctx2d: CanvasRenderingContext2D | null = null;
  private readonly sampler = new Sampler();
  private small = document.createElement('canvas');
  private src: PixelSource | null = null;
  private unlisten = () => {};
  private dirty = true;
  private mask: RevealMask | null = null;
  private maskBytes = new Uint8Array(0);
  private cell = 0;
  private ink: Rgb = [0, 0, 0];
  private paper: Rgb = [255, 255, 255];
  private theme = -1;
  private lensStrength = 0;
  private aim = { x: 0, y: 0, on: false };

  constructor(
    host: HTMLElement,
    private readonly speed: () => number,
  ) {
    this.surface = new PixelSurface(host, 'fx', {
      speed,
      draw: (f) => this.draw(f),
      pointer: (e) => this.onPointer(e),
      scroll: true,
    });
    const canvas = this.surface.canvas;
    const gl = canvas.getContext('webgl2', { antialias: false });
    this.gl = gl ? compile(gl) : null;
    if (!this.gl) this.ctx2d = canvas.getContext('2d');
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => {
      this.gl = gl ? compile(gl) : null;
      this.dirty = true;
      this.surface.invalidate();
    });
  }

  /** True when drawing with WebGL2, false on the Canvas 2D fallback. */
  get accelerated(): boolean {
    return this.gl !== null;
  }

  set(options: Partial<PixelFxOptions>): void {
    const next = { ...this.options, ...options };
    if (next.trigger !== this.options.trigger) this.mask = null;
    this.options = next;
    this.theme = -1;
    this.surface.invalidate();
  }

  destroy(): void {
    this.unlisten();
    this.gl?.gl.getExtension('WEBGL_lose_context')?.loseContext();
    this.surface.destroy();
  }

  private onPointer(e: PointerEventInfo): void {
    this.aim = { x: e.x, y: e.y, on: e.type !== 'leave' };
    if (this.options.trigger !== 'hover' || !this.mask || e.type === 'move') return;
    this.mask.go(e.type === 'enter' ? 0 : 1, [e.x / this.cell, e.y / this.cell], this.speed() * RU_DURATION.morph);
  }

  private draw(f: PixelFrame): boolean {
    const src = this.source();
    if (!src || !sourceReady(src) || !f.width) return false;
    const { mode, cell: cellCss, color, trigger, pointer } = this.options;
    const cell = Math.max(2, Math.round(cellCss * f.dpr));
    const cols = Math.ceil(f.width / cell);
    const rows = Math.ceil(f.height / cell);
    if (cell !== this.cell || this.mask?.cols !== cols || this.mask?.rows !== rows) {
      this.cell = cell;
      this.mask = null;
    }
    const mask = (this.mask ??= new RevealMask(cols, rows, blueNoise(), 1));
    if (trigger === 'scroll' && !this.gl) mask.scrub(edgeAmount(f), null);
    else mask.step(f.dt);

    if (f.theme !== this.theme) {
      const host = this.surface.host;
      this.paper = resolveColor(host, '--page');
      this.ink = color === 'sampled' ? this.paper : resolveColor(host, color);
      this.theme = f.theme;
    }

    const span = f.speed * RU_DURATION.enter;
    const target = pointer && this.aim.on ? 1 : 0;
    this.lensStrength = span > 0 ? this.lensStrength + (target - this.lensStrength) * Math.min(1, f.dt / span) : target;

    const live = sourceLive(src);
    if (this.gl) this.drawGl(this.gl, f, src, live, cell, mask);
    else this.draw2d(this.ctx2d!, f, src, cell, mask);
    this.dirty = false;
    const easing = Math.abs(target - this.lensStrength) > 0.002;
    return live || mask.busy || easing || (mode === 'crt' && f.speed > 0);
  }

  private drawGl({ gl, program, tex, mask: maskTex, vao, loc }: GlState, f: PixelFrame, src: PixelSource, live: boolean, cell: number, mask: RevealMask): void {
    const { mode, color, trigger } = this.options;
    gl.viewport(0, 0, f.width, f.height);
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (this.dirty || live) {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, maskTex);
    if (trigger === 'hover') {
      if (this.maskBytes.length !== mask.state.length) this.maskBytes = new Uint8Array(mask.state.length);
      for (let i = 0; i < mask.state.length; i++) this.maskBytes[i] = mask.state[i] * 255;
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, mask.cols, mask.rows, 0, gl.RED, gl.UNSIGNED_BYTE, this.maskBytes);
    }
    const [sw, sh] = sourceSize(src);
    const [sx, sy, cw, ch] = coverCrop(sw, sh, f.width, f.height);
    const norm = (c: Rgb) => [c[0] / 255, c[1] / 255, c[2] / 255] as const;
    gl.uniform1i(loc['uTex'], 0);
    gl.uniform1i(loc['uMask'], 1);
    gl.uniform2f(loc['uRes'], f.width, f.height);
    gl.uniform4f(loc['uCrop'], sx / sw, sy / sh, cw / sw, ch / sh);
    gl.uniform1f(loc['uSrcScale'], cw / f.width);
    gl.uniform1f(loc['uCell'], cell);
    gl.uniform1i(loc['uMode'], MODES[mode]);
    gl.uniform1f(loc['uUseMask'], trigger === 'hover' ? 1 : 0);
    gl.uniform1f(loc['uScroll'], trigger === 'scroll' ? 1 : 0);
    gl.uniform2f(loc['uView'], f.viewTop, f.viewHeight);
    gl.uniform3f(loc['uPointer'], this.aim.x, this.aim.y, this.lensStrength);
    gl.uniform1f(loc['uReach'], 96 * f.dpr);
    gl.uniform1f(loc['uTime'], f.time);
    gl.uniform3f(loc['uInk'], ...norm(this.ink));
    gl.uniform3f(loc['uPaper'], ...norm(this.paper));
    gl.uniform1f(loc['uSampled'], color === 'sampled' ? 1 : 0);
    gl.uniform1f(loc['uPaperLight'], luma(this.paper) > 0.5 ? 1 : 0);
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** Fallback: the same looks per cell, without the pointer lens and the barrel bend. */
  private draw2d(ctx: CanvasRenderingContext2D, f: PixelFrame, src: PixelSource, cell: number, mask: RevealMask): void {
    const { mode, color } = this.options;
    const { cols, rows, state } = mask;
    const [sw, sh] = sourceSize(src);
    const [sx, sy, cw, ch] = coverCrop(sw, sh, f.width, f.height);
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(src, sx, sy, cw, ch, 0, 0, f.width, f.height);
    const rgba = this.sampler.sample(src, cols, rows, cols * cell, rows * cell);
    const paperIsLight = luma(this.paper) > 0.5;
    if (mode === 'halftone') {
      const [pr, pg, pb] = this.paper;
      for (let y = 0, i = 0; y < rows; y++)
        for (let x = 0; x < cols; x++, i++) {
          if (!state[i]) continue;
          const p = i * 4;
          const l = (0.2126 * rgba[p] + 0.7152 * rgba[p + 1] + 0.0722 * rgba[p + 2]) / 255;
          const v = Math.min(1, Math.max(0, ((paperIsLight ? 1 - l : l) - 0.1) / 0.82));
          const cover = v * v * (3 - 2 * v);
          ctx.fillStyle = `rgb(${pr} ${pg} ${pb})`;
          ctx.fillRect(x * cell, y * cell, cell, cell);
          ctx.fillStyle = color === 'sampled' ? `rgb(${rgba[p]} ${rgba[p + 1]} ${rgba[p + 2]})` : `rgb(${this.ink.join(' ')})`;
          ctx.beginPath();
          ctx.arc((x + 0.5) * cell, (y + 0.5) * cell, Math.sqrt(cover) * cell * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      return;
    }
    const pixels = new Uint8ClampedArray(rgba);
    for (let i = 0; i < state.length; i++) pixels[i * 4 + 3] = state[i] ? 255 : 0;
    if (this.small.width !== cols || this.small.height !== rows) Object.assign(this.small, { width: cols, height: rows });
    const smallCtx = this.small.getContext('2d')!;
    smallCtx.putImageData(new ImageData(pixels, cols, rows), 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.small, 0, 0, cols * cell, rows * cell);
    if (mode === 'crt') {
      ctx.fillStyle = 'rgb(0 0 0 / 0.38)';
      for (let y = 0, i = 0; y < rows; y++)
        for (let x = 0; x < cols; x++, i++) if (state[i]) ctx.fillRect(x * cell, y * cell + cell * 0.62, cell, cell * 0.38);
    }
  }

  private source(): PixelSource | null {
    const src = findSource(this.surface.host);
    if (src !== this.src) {
      this.unlisten();
      this.src = src;
      this.dirty = true;
      this.unlisten = src
        ? onSourceChange(src, () => {
            this.dirty = true;
            this.surface.invalidate();
          })
        : () => {};
    }
    return src;
  }
}
