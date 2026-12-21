/*
 * Dithering: ordered (Bayer 2/4/8, blue noise) and error diffusion (Floyd–Steinberg, Atkinson)
 * down to a 2–4 color token palette, plus the effect that draws it over an image, video or canvas.
 * Framework-free.
 */
import { bayer, blueNoise, thresholdAt, type ThresholdMap } from './noise';
import { resolveRamp, type Rgb } from './palette';
import { edgeAmount, type PixelTrigger, RevealMask } from './reveal';
import {
  findSource,
  Luminance,
  onSourceChange,
  type PixelSource,
  Sampler,
  sourceLive,
  sourcePolled,
} from './source';
import { type PixelFrame, PixelSurface, type PointerEventInfo } from './surface';
import { RUBY_DURATION } from '../../foundations/motion/motion';

export type DitherAlgorithm =
  'bayer2' | 'bayer4' | 'bayer8' | 'blue-noise' | 'floyd-steinberg' | 'atkinson';

/** Maps luminance (0..1) to palette indices with a tiled threshold map. */
export function ditherOrdered(
  lum: Float32Array,
  cols: number,
  levels: number,
  map: ThresholdMap,
  out: Uint8Array,
): void {
  const top = levels - 1;
  for (let i = 0; i < lum.length; i++) {
    const v = lum[i] * top;
    const base = Math.floor(v);
    // oxlint-disable-next-line no-param-reassign -- The public dithering API writes palette indices into the caller's output buffer.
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
    if (x >= 0 && x < cols && y < rows) {
      // oxlint-disable-next-line no-param-reassign -- Diffusion adds error directly to the caller's work buffer before the next pixel.
      work[y * cols + x] += e;
    }
  };
  for (let y = 0; y < rows; y++) {
    const back = kernel === 'floyd-steinberg' && (y & 1) === 1;
    const dir = back ? -1 : 1;
    for (let k = 0; k < cols; k++) {
      const x = back ? cols - 1 - k : k;
      const i = y * cols + x;
      const q = Math.min(top, Math.max(0, Math.round(work[i] * top)));
      // oxlint-disable-next-line no-param-reassign -- The public dithering API writes palette indices into the caller's output buffer.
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

function thresholdMapFor(algorithm: DitherAlgorithm): ThresholdMap {
  if (algorithm === 'bayer2') {
    return bayer(2);
  }
  if (algorithm === 'bayer4') {
    return bayer(4);
  }
  if (algorithm === 'bayer8') {
    return bayer(8);
  }
  return blueNoise();
}

/** Scroll amount: 0 with the host centred in the viewport, 1 when it touches an edge. */

export interface DitherOptions {
  algorithm: DitherAlgorithm;
  /** 2–4 token names or CSS colors. Sorted dark to light, so the picture reads right in both themes. */
  palette: readonly string[];
  /** Size of one dither pixel in CSS pixels. */
  pixel: number;
  trigger: PixelTrigger;
}

export const DITHER_DEFAULTS: DitherOptions = {
  algorithm: 'atkinson',
  palette: ['--page', '--gray-600', '--ruby-700', '--fg'],
  pixel: 2,
  trigger: 'hover',
};

/** Draws a dithered copy of the host's media child over it. */
export class DitherEffect {
  private readonly surface: PixelSurface;
  private readonly sampler = new Sampler();
  private options = DITHER_DEFAULTS;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly small = document.createElement('canvas');
  private readonly smallCtx = this.small.getContext('2d')!;
  private src: PixelSource | null = null;
  private cols = 0;
  private rows = 0;
  private cell = 0;
  private readonly luminance = new Luminance();
  private index = new Uint8Array(0);
  private image: ImageData | null = null;
  private colors = new Uint32Array(0);
  private mask: RevealMask | null = null;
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
      scroll: () => this.options.trigger === 'scroll',
    });
    this.ctx = this.surface.canvas.getContext('2d')!;
  }
  private unlisten = () => {
    /* There is nothing to dispose before setup. */
  };

  set(options: Partial<DitherOptions>): void {
    const next = { ...this.options, ...options };
    if (next.trigger !== this.options.trigger || next.algorithm !== this.options.algorithm) {
      this.mask = null;
      this.entered = false;
    }
    if (next.palette.join() !== this.options.palette.join()) {
      this.theme = -1;
    }
    this.options = next;
    this.dirty = true;
    this.surface.invalidate();
  }

  /** Plays the `view` entrance again. */
  replay(): void {
    this.mask = null;
    this.entered = false;
    this.surface.invalidate();
  }

  destroy(): void {
    this.unlisten();
    this.surface.destroy();
  }

  private draw(f: PixelFrame): boolean {
    const src = this.surface.drawable(this.source(), f);
    if (!src) {
      return false;
    }
    const { pixel } = this.options;
    const cell = Math.max(1, Math.round(pixel * f.dpr));
    const cols = Math.ceil(f.width / cell);
    const rows = Math.ceil(f.height / cell);
    if (cols !== this.cols || rows !== this.rows || cell !== this.cell) {
      this.allocate(cols, rows, cell);
    }
    if (f.theme !== this.theme) {
      this.loadPalette(f.theme);
    }

    const polled = sourcePolled(src);
    if (this.dirty || polled) {
      this.quantize(src);
      this.dirty = false;
    }

    const mask = this.stepMask(f);
    const pixels = new Uint32Array(this.image!.data.buffer);
    const { colors, index } = this;
    const state = mask.state;
    for (let i = 0; i < pixels.length; i++) {
      pixels[i] = state[i] !== 0 ? colors[index[i]] : 0;
    }
    this.smallCtx.putImageData(this.image!, 0, 0);
    this.ctx.clearRect(0, 0, f.width, f.height);
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.drawImage(this.small, 0, 0, cols * cell, rows * cell);
    return polled || mask.busy;
  }

  private stepMask(f: PixelFrame): RevealMask {
    const { cols, rows } = this;
    const { algorithm, trigger } = this.options;
    const mask = (this.mask ??= new RevealMask(
      cols,
      rows,
      thresholdMapFor(algorithm),
      trigger === 'view' ? 0 : 1,
    ));
    if (trigger === 'scroll') {
      mask.scrub(edgeAmount(f), null);
    } else if (trigger === 'view' && !this.entered) {
      this.entered = true;
      mask.go(1, null, f.speed * RUBY_DURATION.morph * 2);
    } else {
      mask.step(f.dt);
    }

    return mask;
  }

  private quantize(src: PixelSource): void {
    const { cols, rows, cell } = this;
    const { algorithm } = this.options;
    const rgba = this.sampler.sample(src, cols, rows, cols * cell, rows * cell);
    this.luminance.measure(rgba, sourceLive(src));
    const levels = this.colors.length;
    if (algorithm === 'floyd-steinberg' || algorithm === 'atkinson') {
      ditherDiffuse(this.luminance.values, cols, levels, algorithm, this.index);
    } else {
      ditherOrdered(this.luminance.values, cols, levels, thresholdMapFor(algorithm), this.index);
    }
  }

  private onPointer(e: PointerEventInfo): void {
    if (this.options.trigger === 'hover') {
      this.mask?.wipe(e, this.cell, this.speed());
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

  private allocate(cols: number, rows: number, cell: number): void {
    this.cols = cols;
    this.rows = rows;
    this.cell = cell;
    this.dirty = true;
    this.luminance.values = new Float32Array(cols * rows);
    this.index = new Uint8Array(cols * rows);
    this.small.width = cols;
    this.small.height = rows;
    this.image = this.smallCtx.createImageData(cols, rows);
    // A resize keeps what shows: an entrance doesn't replay and a hovered picture stays clean.
    this.mask &&= new RevealMask(
      cols,
      rows,
      thresholdMapFor(this.options.algorithm),
      this.mask.target,
    );
  }

  private loadPalette(theme: number): void {
    const palette =
      this.options.palette.length >= 2 ? this.options.palette.slice(0, 4) : DITHER_DEFAULTS.palette;
    const ramp = resolveRamp(this.surface.host, palette);
    this.colors = Uint32Array.from(ramp, packRgb);
    this.theme = theme;
    this.dirty = true;
  }
}

/** Packs a color as an opaque little-endian RGBA pixel for a Uint32Array view on ImageData. */
const packRgb = ([r, g, b]: Rgb): number => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
