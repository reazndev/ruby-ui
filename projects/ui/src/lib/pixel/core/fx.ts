/*
 * Image shaders over an image, video or canvas: a hex mosaic, glitch, colour maps and distortions
 * (see fx-modes.ts).
 * WebGL2 when available, Canvas 2D otherwise. Framework-free.
 */
import { RUBY_DURATION } from '../../foundations/motion/motion';
import { FX_LOOKS, PixelFxMode, fxSource } from './fx-modes';
import { GlProgram, glDraw, glProgram } from './gl';
import { blueNoise } from './noise';
import { Rgb, resolveColor } from './palette';
import { PixelTrigger, RevealMask } from './reveal';
import { PixelSource, coverCrop, findSource, onSourceChange, sourceFailed, sourcePolled, sourceReady, sourceSize } from './source';
import { PixelFrame, PixelSurface, PointerEventInfo } from './surface';

export type { PixelFxMode } from './fx-modes';

export interface PixelFxOptions {
  mode: PixelFxMode;
  /** The look's scale in CSS pixels: a hexagon, a row, a blur or a glow. Kaleidoscope: the slice count. */
  cell: number;
  /** Ink for duotone: a token, a CSS color, or `sampled` for the picture's own colors. */
  color: string;
  /** Lets the pointer act on the look: a lens, a bulge, a ripple or a new centre, per mode. */
  pointer: boolean;
  /**
   * `none`: always on. `hover`: the pointer wipes the effect away from where it enters and back from
   * where it leaves. `scroll`: clean in the middle of the viewport, effect toward its edges.
   */
  trigger: Exclude<PixelTrigger, 'view'>;
}

export const PIXEL_FX_DEFAULTS: PixelFxOptions = { mode: 'duotone', cell: 7, color: '--fg', pointer: true, trigger: 'none' };

const UNIFORMS = ['uTex', 'uMask', 'uRes', 'uCrop', 'uSrcScale', 'uCell', 'uUseMask', 'uScroll', 'uView', 'uPointer', 'uReach', 'uTime', 'uInk', 'uPaper', 'uSampled'];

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
    if (!this.programs.has(mode)) this.programs.set(mode, glProgram(this.gl, fxSource(mode), UNIFORMS, `rubyPixelFx:${mode}`));
    return this.programs.get(mode)!;
  }

  private texture(filter: number): WebGLTexture {
    const gl = this.gl;
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === gl.NEAREST ? gl.NEAREST : gl.LINEAR);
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
  private ctx2d: CanvasRenderingContext2D | null = null;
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
    this.gl = gl ? new GlState(gl) : null;
    if (!this.gl) this.ctx2d = canvas.getContext('2d');
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => {
      this.gl = gl ? new GlState(gl) : null;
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
    if (this.options.trigger === 'hover') this.mask?.wipe(e, this.cell, this.speed());
  }

  private draw(f: PixelFrame): boolean {
    const src = this.source();
    const failed = !!src && sourceFailed(src);
    this.surface.hide(failed);
    if (!src || failed || !sourceReady(src) || !f.width) return false;
    const { mode, cell: cellCss, color, pointer } = this.options;
    const cell = Math.max(2, Math.round(cellCss * f.dpr));
    const cols = Math.ceil(f.width / cell);
    const rows = Math.ceil(f.height / cell);
    if (cell !== this.cell || this.mask?.cols !== cols || this.mask?.rows !== rows) {
      this.cell = cell;
      this.mask = null;
    }
    const mask = (this.mask ??= new RevealMask(cols, rows, blueNoise(), 1));
    mask.step(f.dt);

    if (f.theme !== this.theme) {
      const host = this.surface.host;
      this.paper = resolveColor(host, '--page');
      this.ink = color === 'sampled' ? this.paper : resolveColor(host, color);
      this.theme = f.theme;
    }

    const span = f.speed * RUBY_DURATION.enter;
    const target = pointer && this.aim.on ? 1 : 0;
    this.lensStrength = span > 0 ? this.lensStrength + (target - this.lensStrength) * Math.min(1, f.dt / span) : target;

    const polled = sourcePolled(src);
    if (this.gl) this.drawGl(this.gl, f, src, polled, cell, mask);
    else this.draw2d(this.ctx2d!, f, src);
    this.dirty = false;
    const easing = Math.abs(target - this.lensStrength) > 0.002;
    return polled || mask.busy || easing || (!!FX_LOOKS[mode].animated && !!this.gl && f.speed > 0);
  }

  private drawGl(state: GlState, f: PixelFrame, src: PixelSource, polled: boolean, cell: number, mask: RevealMask): void {
    const { mode, color, trigger } = this.options;
    const prog = state.program(mode);
    if (!prog) return;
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
    gl.uniform1f(loc['uUseMask'], trigger === 'hover' ? 1 : 0);
    gl.uniform1f(loc['uScroll'], trigger === 'scroll' ? 1 : 0);
    gl.uniform2f(loc['uView'], f.viewTop, f.viewHeight);
    gl.uniform3f(loc['uPointer'], this.aim.x, this.aim.y, this.lensStrength);
    gl.uniform1f(loc['uReach'], 96 * f.dpr);
    gl.uniform1f(loc['uTime'], f.time);
    gl.uniform3f(loc['uInk'], ...norm(this.ink));
    gl.uniform3f(loc['uPaper'], ...norm(this.paper));
    gl.uniform1f(loc['uSampled'], color === 'sampled' ? 1 : 0);
    glDraw(prog);
  }

  /** Fallback without WebGL2: the clean picture, cropped to cover. */
  private draw2d(ctx: CanvasRenderingContext2D, f: PixelFrame, src: PixelSource): void {
    const [sw, sh] = sourceSize(src);
    const [sx, sy, cw, ch] = coverCrop(sw, sh, f.width, f.height);
    ctx.drawImage(src, sx, sy, cw, ch, 0, 0, f.width, f.height);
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
