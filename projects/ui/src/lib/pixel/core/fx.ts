/*
 * Image shaders over an image, video or canvas: pixel art, film and tape looks, colour maps and
 * distortions (see fx-modes.ts).
 * WebGL2 when available, Canvas 2D otherwise. Framework-free.
 */
import { FX_LOOKS, fxSource, type PixelFxMode } from './fx-modes';
import { glDraw, type GlProgram, glProgram } from './gl';
import { blueNoise } from './noise';
import { luma, resolveColor, type Rgb } from './palette';
import { edgeAmount, type PixelTrigger, RevealMask } from './reveal';
import {
  coverCrop,
  findSource,
  onSourceChange,
  type PixelSource,
  Sampler,
  sourcePolled,
  sourceSize,
} from './source';
import { type PixelFrame, PixelSurface, type PointerEventInfo } from './surface';
import { RUBY_DURATION } from '../../foundations/motion/motion';

export interface PixelFxOptions {
  mode: PixelFxMode;
  /** Pixel, dot or scanline size in CSS pixels. */
  cell: number;
  /** Ink for halftone, duotone and sketch: a token, a CSS color, or `sampled` for the picture's own colors. */
  color: string;
  /** Lets the pointer act on the look: a lens, a bulge, a ripple or a new centre, per mode. */
  pointer: boolean;
  /**
   * `none`: always on. `hover`: the pointer wipes the effect away from where it enters and back from
   * where it leaves. `scroll`: clean in the middle of the viewport, effect toward its edges.
   */
  trigger: Exclude<PixelTrigger, 'view'>;
}

export const PIXEL_FX_DEFAULTS: PixelFxOptions = {
  mode: 'halftone',
  cell: 7,
  color: '--fg',
  pointer: true,
  trigger: 'none',
};

const UNIFORMS = [
  'uTex',
  'uMask',
  'uRes',
  'uCrop',
  'uSrcScale',
  'uCell',
  'uUseMask',
  'uScroll',
  'uView',
  'uPointer',
  'uReach',
  'uTime',
  'uInk',
  'uPaper',
  'uSampled',
  'uPaperLight',
];

/** Looks the Canvas 2D fallback can draw; the others show the clean picture there. */
const FALLBACK_LOOKS: ReadonlySet<PixelFxMode> = new Set(['pixelate', 'halftone', 'crt']);

/** The source and mask textures, shared by every look, and each look's program, compiled on first use. */
class GlState {
  readonly tex: WebGLTexture;
  readonly mask: WebGLTexture;
  private readonly programs = new Map<PixelFxMode, GlProgram | null>();

  constructor(readonly gl: WebGL2RenderingContext) {
    this.tex = this.texture(gl.LINEAR_MIPMAP_LINEAR);
    this.mask = this.texture(gl.NEAREST);
  }

  program(mode: PixelFxMode): GlProgram | null {
    if (!this.programs.has(mode)) {
      this.programs.set(mode, glProgram(this.gl, fxSource(mode), UNIFORMS, `rubyPixelFx:${mode}`));
    }
    return this.programs.get(mode)!;
  }

  private texture(filter: number): WebGLTexture {
    const gl = this.gl;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MAG_FILTER,
      filter === gl.NEAREST ? gl.NEAREST : gl.LINEAR,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
}

/** Draws a shader effect over the host's media child. */
export class PixelFx {
  private readonly surface: PixelSurface;
  private options = PIXEL_FX_DEFAULTS;
  private gl: GlState | null = null;
  private readonly ctx2d: CanvasRenderingContext2D | null = null;
  private readonly sampler = new Sampler();
  private readonly small = document.createElement('canvas');
  private src: PixelSource | null = null;
  private dirty = true;
  private mask: RevealMask | null = null;
  private maskBytes = new Uint8Array(0);
  private cell = 0;
  private ink: Rgb = [0, 0, 0];
  private paper: Rgb = [255, 255, 255];
  private theme = -1;
  private lensStrength = 0;
  private aim = { x: 0, y: 0, on: false };

  /** The canvas's own listeners, dropped in destroy(). */
  private readonly listeners = new AbortController();

  constructor(
    host: HTMLElement,
    private readonly speed: () => number,
  ) {
    this.surface = new PixelSurface(host, 'fx', {
      speed,
      draw: (f) => this.draw(f),
      pointer: (e) => this.onPointer(e),
      scroll: () => this.options.trigger === 'scroll',
    });
    const canvas = this.surface.canvas;
    const gl = canvas.getContext('webgl2', { antialias: false });
    this.gl = gl ? new GlState(gl) : null;
    if (!this.gl) {
      this.ctx2d = canvas.getContext('2d');
    }
    const { signal } = this.listeners;
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault(), { signal });
    canvas.addEventListener(
      'webglcontextrestored',
      () => {
        this.gl = gl ? new GlState(gl) : null;
        this.dirty = true;
        this.surface.invalidate();
      },
      { signal },
    );
  }
  private unlisten = () => {
    /* There is nothing to dispose before setup. */
  };

  /** True when drawing with WebGL2, false on the Canvas 2D fallback. */
  get accelerated(): boolean {
    return this.gl !== null;
  }

  set(options: Partial<PixelFxOptions>): void {
    const next = { ...this.options, ...options };
    if (next.trigger !== this.options.trigger) {
      this.mask = null;
    }
    this.options = next;
    this.theme = -1;
    this.surface.invalidate();
  }

  destroy(): void {
    this.unlisten();
    this.gl?.gl.getExtension('WEBGL_lose_context')?.loseContext();
    this.surface.destroy();
    this.listeners.abort();
  }

  private onPointer(e: PointerEventInfo): void {
    this.aim = { x: e.x, y: e.y, on: e.type !== 'leave' };
    if (this.options.trigger === 'hover') {
      this.mask?.wipe(e, this.cell, this.speed());
    }
  }

  private draw(f: PixelFrame): boolean {
    const src = this.surface.drawable(this.source(), f);
    if (!src) {
      return false;
    }
    const { mode, cell: cellCss, color } = this.options;
    const cell = Math.max(2, Math.round(cellCss * f.dpr));
    const mask = this.updateMask(f, cell);
    if (f.theme !== this.theme) {
      const host = this.surface.host;
      this.paper = resolveColor(host, '--page');
      this.ink = color === 'sampled' ? this.paper : resolveColor(host, color);
      this.theme = f.theme;
    }

    const easing = this.stepLens(f);
    const polled = sourcePolled(src);
    if (this.gl) {
      this.drawGl(this.gl, f, src, polled, cell, mask);
    } else {
      this.draw2d(f, src, cell, mask);
    }
    this.dirty = false;
    return (
      polled ||
      mask.busy ||
      easing ||
      (FX_LOOKS[mode].animated === true && !!this.gl && f.speed > 0)
    );
  }

  private stepLens(f: PixelFrame): boolean {
    const { pointer } = this.options;
    const span = f.speed * RUBY_DURATION.enter;
    const target = pointer && this.aim.on ? 1 : 0;
    this.lensStrength =
      span > 0
        ? this.lensStrength + (target - this.lensStrength) * Math.min(1, f.dt / span)
        : target;

    return Math.abs(target - this.lensStrength) > 0.002;
  }

  private updateMask(f: PixelFrame, cell: number): RevealMask {
    const { trigger } = this.options;
    const cols = Math.ceil(f.width / cell);
    const rows = Math.ceil(f.height / cell);
    if (cell !== this.cell || this.mask?.cols !== cols || this.mask.rows !== rows) {
      this.cell = cell;
      // A resize keeps what shows, so a hovered picture stays clean.
      this.mask = new RevealMask(cols, rows, blueNoise(), this.mask?.target ?? 1);
    }
    const { mask } = this;
    if (trigger === 'scroll' && !this.gl) {
      mask.scrub(edgeAmount(f), null);
    } else {
      mask.step(f.dt);
    }

    return mask;
  }

  private drawGl(
    state: GlState,
    f: PixelFrame,
    src: PixelSource,
    polled: boolean,
    cell: number,
    mask: RevealMask,
  ): void {
    const { mode, color, trigger } = this.options;
    const prog = state.program(mode);
    if (!prog) {
      return;
    }
    const { gl, program, loc } = prog;
    const { tex, mask: maskTex } = state;
    gl.viewport(0, 0, f.width, f.height);
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (this.dirty || polled) {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, maskTex);
    if (trigger === 'hover') {
      if (this.maskBytes.length !== mask.state.length) {
        this.maskBytes = new Uint8Array(mask.state.length);
      }
      for (let i = 0; i < mask.state.length; i++) {
        this.maskBytes[i] = mask.state[i] * 255;
      }
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.R8,
        mask.cols,
        mask.rows,
        0,
        gl.RED,
        gl.UNSIGNED_BYTE,
        this.maskBytes,
      );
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
    glDraw(prog);
  }

  /** Fallback: pixelate, halftone and CRT per cell, without the pointer lens and the barrel bend. Other looks show the picture. */
  private draw2d(f: PixelFrame, src: PixelSource, cell: number, mask: RevealMask): void {
    const { mode } = this.options;
    const ctx = this.ctx2d!;
    const { cols, rows, state } = mask;
    const [sw, sh] = sourceSize(src);
    const [sx, sy, cw, ch] = coverCrop(sw, sh, f.width, f.height);
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(src, sx, sy, cw, ch, 0, 0, f.width, f.height);
    if (!FALLBACK_LOOKS.has(mode)) {
      return;
    }
    const rgba = this.sampler.sample(src, cols, rows, cols * cell, rows * cell);
    if (mode === 'halftone') {
      this.halftone(rgba, cell, mask);
      return;
    }
    const pixels = new Uint8ClampedArray(rgba);
    for (let i = 0; i < state.length; i++) {
      pixels[i * 4 + 3] = state[i] !== 0 ? 255 : 0;
    }
    if (this.small.width !== cols || this.small.height !== rows) {
      Object.assign(this.small, { width: cols, height: rows });
    }
    const smallCtx = this.small.getContext('2d')!;
    smallCtx.putImageData(new ImageData(pixels, cols, rows), 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.small, 0, 0, cols * cell, rows * cell);
    if (mode === 'crt') {
      ctx.fillStyle = 'rgb(0 0 0 / 0.38)';
      for (let y = 0, i = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++, i++) {
          if (state[i] !== 0) {
            ctx.fillRect(x * cell, y * cell + cell * 0.62, cell, cell * 0.38);
          }
        }
      }
    }
  }

  private halftone(rgba: Uint8ClampedArray, cell: number, mask: RevealMask): void {
    const ctx = this.ctx2d!;
    const { cols, rows, state } = mask;
    const { color } = this.options;
    const paperIsLight = luma(this.paper) > 0.5;
    const [pr, pg, pb] = this.paper;
    for (let y = 0, i = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++, i++) {
        if (state[i] === 0) {
          continue;
        }
        const p = i * 4;
        const l = (0.2126 * rgba[p] + 0.7152 * rgba[p + 1] + 0.0722 * rgba[p + 2]) / 255;
        const v = Math.min(1, Math.max(0, ((paperIsLight ? 1 - l : l) - 0.1) / 0.82));
        const cover = v * v * (3 - 2 * v);
        ctx.fillStyle = `rgb(${pr} ${pg} ${pb})`;
        ctx.fillRect(x * cell, y * cell, cell, cell);
        ctx.fillStyle =
          color === 'sampled'
            ? `rgb(${rgba[p]} ${rgba[p + 1]} ${rgba[p + 2]})`
            : `rgb(${this.ink.join(' ')})`;
        ctx.beginPath();
        ctx.arc((x + 0.5) * cell, (y + 0.5) * cell, Math.sqrt(cover) * cell * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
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
        : () => {
            /* There is nothing to dispose before setup. */
          };
    }
    return src;
  }
}
