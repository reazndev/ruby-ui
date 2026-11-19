/*
 * Dithering: ordered (Bayer 2/4/8, blue noise) and error diffusion (Floyd–Steinberg, Atkinson)
 * down to a 2–4 color token palette, plus the effect that draws it over an image, video or canvas.
 * Framework-free.
 */
import { RU_DURATION } from '../../foundations/motion/motion';
import { ThresholdMap, bayer, blueNoise, thresholdAt } from './noise';
import { Rgb, resolveRamp } from './palette';
import { CellPoint, RevealMask } from './reveal';
import { PixelSource, Sampler, findSource, luminance, onSourceChange, sourceLive, sourceReady } from './source';
import { PixelFrame, PixelSurface, PointerEventInfo } from './surface';

export type DitherAlgorithm = 'bayer2' | 'bayer4' | 'bayer8' | 'blue-noise' | 'floyd-steinberg' | 'atkinson';

/**
 * When the effect shows. `none`: always. `view`: dissolves in over the clean picture the first time
 * it scrolls into view. `hover`: the pointer wipes it away from where it enters, and back from where
 * it leaves. `scroll`: clean at the middle of the viewport, effect toward the edges.
 */
export type PixelTrigger = 'none' | 'view' | 'hover' | 'scroll';

/** Maps luminance (0..1) to palette indices with a tiled threshold map. */
export function ditherOrdered(lum: Float32Array, cols: number, levels: number, map: ThresholdMap, out: Uint8Array): void {
  const top = levels - 1;
  for (let i = 0; i < lum.length; i++) {
    const v = lum[i] * top;
    const base = Math.floor(v);
    out[i] = Math.min(top, base + (v - base > thresholdAt(map, i % cols, (i / cols) | 0) ? 1 : 0));
  }
}

/** Error diffusion in place on `work` (luminance 0..1). Floyd–Steinberg runs serpentine. */
export function ditherDiffuse(
  work: Float32Array,
  cols: number,
  levels: number,
  kernel: 'floyd-steinberg' | 'atkinson',
  out: Uint8Array,
): void {
  const rows = work.length / cols;
  const top = levels - 1;
  const push = (x: number, y: number, e: number) => {
    if (x >= 0 && x < cols && y < rows) work[y * cols + x] += e;
  };
  for (let y = 0; y < rows; y++) {
    const back = kernel === 'floyd-steinberg' && y & 1;
    const dir = back ? -1 : 1;
    for (let k = 0; k < cols; k++) {
      const x = back ? cols - 1 - k : k;
      const i = y * cols + x;
      const q = Math.min(top, Math.max(0, Math.round(work[i] * top)));
      out[i] = q;
      const err = work[i] - q / top;
      if (kernel === 'floyd-steinberg') {
        push(x + dir, y, (err * 7) / 16);
        push(x - dir, y + 1, (err * 3) / 16);
        push(x, y + 1, (err * 5) / 16);
        push(x + dir, y + 1, err / 16);
      } else {
        const e = err / 8;
        push(x + 1, y, e);
        push(x + 2, y, e);
        push(x - 1, y + 1, e);
        push(x, y + 1, e);
        push(x + 1, y + 1, e);
        push(x, y + 2, e);
      }
    }
  }
}

const thresholdMapFor = (algorithm: DitherAlgorithm): ThresholdMap =>
  algorithm === 'bayer2' ? bayer(2) : algorithm === 'bayer4' ? bayer(4) : algorithm === 'bayer8' ? bayer(8) : blueNoise();

/** Scroll amount: 0 with the host centred in the viewport, 1 when it touches an edge. */
export function edgeAmount(frame: PixelFrame): number {
  const centre = (frame.viewTop + frame.height / 2) / frame.viewHeight;
  return Math.min(1, Math.max(0, Math.abs(centre - 0.5) * 2.4 - 0.15));
}

export interface DitherOptions {
  algorithm: DitherAlgorithm;
  /** 2–4 token names or CSS colors. Sorted dark to light, so the picture reads right in both themes. */
  palette: readonly string[];
  /** Size of one dither pixel in CSS pixels. */
  pixel: number;
  trigger: PixelTrigger;
}

export const DITHER_DEFAULTS: DitherOptions = {
  algorithm: 'bayer4',
  palette: ['--page', '--ruby-700', '--fg'],
  pixel: 3,
  trigger: 'none',
};

/** Draws a dithered copy of the host's media child over it. */
export class DitherEffect {
  private readonly surface: PixelSurface;
  private readonly sampler = new Sampler();
  private options = DITHER_DEFAULTS;
  private ctx: CanvasRenderingContext2D;
  private small = document.createElement('canvas');
  private smallCtx = this.small.getContext('2d')!;
  private src: PixelSource | null = null;
  private unlisten = () => {};
  private cols = 0;
  private rows = 0;
  private cell = 0;
  private lum = new Float32Array(0);
  private index = new Uint8Array(0);
  private image: ImageData | null = null;
  private colors = new Uint32Array(0);
  private mask: RevealMask | null = null;
  private range = { lo: 0, hi: 0 };
  private theme = -1;
  private dirty = true;
  private entered = false;

  constructor(
    host: HTMLElement,
    private readonly speed: () => number,
  ) {
    this.surface = new PixelSurface(host, 'dither', {
      speed,
      draw: (f) => this.draw(f),
      pointer: (e) => this.onPointer(e),
      scroll: true,
    });
    this.ctx = this.surface.canvas.getContext('2d')!;
  }

  set(options: Partial<DitherOptions>): void {
    const next = { ...this.options, ...options };
    if (next.trigger !== this.options.trigger || next.algorithm !== this.options.algorithm) {
      this.mask = null;
      this.entered = false;
    }
    if (next.palette.join() !== this.options.palette.join()) this.theme = -1;
    this.options = next;
    this.dirty = true;
    this.surface.invalidate();
  }

  destroy(): void {
    this.unlisten();
    this.surface.destroy();
  }

  private draw(f: PixelFrame): boolean {
    const src = this.source();
    if (!src || !sourceReady(src) || !f.width) return false;
    const { algorithm, pixel, trigger } = this.options;
    const cell = Math.max(1, Math.round(pixel * f.dpr));
    const cols = Math.ceil(f.width / cell);
    const rows = Math.ceil(f.height / cell);
    if (cols !== this.cols || rows !== this.rows || cell !== this.cell) this.allocate(cols, rows, cell);
    if (f.theme !== this.theme) this.loadPalette(f.theme);

    const live = sourceLive(src);
    if (this.dirty || live) {
      const rgba = this.sampler.sample(src, cols, rows, cols * cell, rows * cell);
      luminance(rgba, this.lum, live ? this.range : undefined);
      const levels = this.colors.length;
      if (algorithm === 'floyd-steinberg' || algorithm === 'atkinson') ditherDiffuse(this.lum, cols, levels, algorithm, this.index);
      else ditherOrdered(this.lum, cols, levels, thresholdMapFor(algorithm), this.index);
      this.dirty = false;
    }

    const mask = (this.mask ??= new RevealMask(cols, rows, thresholdMapFor(algorithm), trigger === 'view' ? 0 : 1));
    if (trigger === 'scroll') mask.scrub(edgeAmount(f), null);
    else if (trigger === 'view' && !this.entered) {
      this.entered = true;
      mask.go(1, null, f.speed * RU_DURATION.morph * 2);
    } else mask.step(f.dt);

    const pixels = new Uint32Array(this.image!.data.buffer);
    const { colors, index } = this;
    const state = mask.state;
    for (let i = 0; i < pixels.length; i++) pixels[i] = state[i] ? colors[index[i]] : 0;
    this.smallCtx.putImageData(this.image!, 0, 0);
    this.ctx.clearRect(0, 0, f.width, f.height);
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.drawImage(this.small, 0, 0, cols * cell, rows * cell);
    return live || mask.busy;
  }

  private onPointer(e: PointerEventInfo): void {
    if (this.options.trigger !== 'hover' || !this.mask || e.type === 'move') return;
    const origin: CellPoint = [e.x / this.cell, e.y / this.cell];
    this.mask.go(e.type === 'enter' ? 0 : 1, origin, this.speed() * RU_DURATION.morph);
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

  private allocate(cols: number, rows: number, cell: number): void {
    this.cols = cols;
    this.rows = rows;
    this.cell = cell;
    this.dirty = true;
    this.mask = null;
    this.lum = new Float32Array(cols * rows);
    this.index = new Uint8Array(cols * rows);
    this.small.width = cols;
    this.small.height = rows;
    this.image = this.smallCtx.createImageData(cols, rows);
    // A resize keeps the revealed state instead of replaying the entrance.
    if (this.entered) this.mask = new RevealMask(cols, rows, thresholdMapFor(this.options.algorithm), 1);
  }

  private loadPalette(theme: number): void {
    const palette = this.options.palette.length >= 2 ? this.options.palette.slice(0, 4) : DITHER_DEFAULTS.palette;
    const ramp = resolveRamp(this.surface.host, palette);
    this.colors = Uint32Array.from(ramp, packRgb);
    this.theme = theme;
    this.dirty = true;
  }
}

/** Packs a color as an opaque little-endian RGBA pixel for a Uint32Array view on ImageData. */
export const packRgb = ([r, g, b]: Rgb): number => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
