/*
 * ASCII rendering: an image, video or canvas turned into characters, and generative character
 * patterns for loaders and hero art. Framework-free, Canvas 2D.
 *
 * Glyphs come from an atlas (one white glyph per ramp step), are blitted per cell, then tinted in
 * one pass with `source-in`: a flat ink color, or a cols×rows color grid scaled up without smoothing.
 */
import { RUBY_DURATION } from '../../foundations/motion/motion';
import { blueNoise, hash3, thresholdAt, valueNoise } from './noise';
import { Rgb, luma, resolveColor } from './palette';
import { PixelTrigger, easeOut } from './reveal';
import { PixelSource, Sampler, findSource, luminance, onSourceChange, sourceFailed, sourcePolled, sourceReady } from './source';
import { PixelFrame, PixelSurface, PointerEventInfo } from './surface';

/** Character ramp from empty to dense. The first character should be a space. */
export const ASCII_RAMP = ' .:-=+*#%@';

/** Cell width as a share of the cell height (characters are taller than wide). */
const CELL_ASPECT = 0.6;

/** Marks a cell of the glyph layer as not painted yet. */
const NONE = 255;

/** Draws ramp glyphs into a cell grid and tints them. */
export class GlyphPainter {
  private atlas = document.createElement('canvas');
  private tint = document.createElement('canvas');
  private tintCtx = this.tint.getContext('2d')!;
  private tintImage: ImageData | null = null;
  /** White glyphs as last painted, so a frame only redraws the cells whose glyph changed. */
  private layer = document.createElement('canvas');
  private layerCtx = this.layer.getContext('2d')!;
  /** Glyph painted per cell on the layer; NONE when the cell must be redrawn. */
  private painted = new Uint8Array(0);
  private key = '';
  cellW = 0;
  cellH = 0;

  /** Sizes cells for a cell height in device pixels and rebuilds the atlas when needed. */
  layout(cellH: number, ramp: string, font: string): void {
    const cellW = Math.max(2, Math.round(cellH * CELL_ASPECT));
    const key = `${cellH}|${ramp}|${font}|${document.fonts.status}`;
    if (key === this.key) return;
    this.key = key;
    this.painted.fill(NONE);
    this.cellW = cellW;
    this.cellH = cellH;
    const glyphs = [...ramp];
    this.atlas.width = glyphs.length * cellW;
    this.atlas.height = cellH;
    const ctx = this.atlas.getContext('2d')!;
    const size = cellH * 0.86;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    // Only glyphs wider than the cell shrink, so `@` does not make every other glyph small.
    glyphs.forEach((g, i) => {
      ctx.font = `600 ${size}px ${font}`;
      const width = ctx.measureText(g).width;
      const fit = width > cellW * 0.94 ? size * ((cellW * 0.94) / width) : size;
      ctx.font = `600 ${fit}px ${font}`;
      ctx.fillText(g, i * cellW + cellW / 2, cellH / 2 + size * 0.04);
    });
  }

  /**
   * Paints `glyphs` (ramp indices, 0 = empty) with optional per-cell alpha, tinted by `ink`
   * (one color) or by `colors` (RGBA per cell).
   */
  paint(
    ctx: CanvasRenderingContext2D,
    cols: number,
    rows: number,
    glyphs: Uint8Array,
    alpha: Float32Array | null,
    ink: Rgb | Uint8ClampedArray,
  ): void {
    const { cellW, cellH, atlas, layer, layerCtx } = this;
    const { width, height } = ctx.canvas;
    if (layer.width !== width || layer.height !== height || this.painted.length !== glyphs.length) {
      Object.assign(layer, { width, height });
      this.painted = new Uint8Array(glyphs.length).fill(NONE);
    }
    for (let y = 0, i = 0; y < rows; y++)
      for (let x = 0; x < cols; x++, i++) {
        const g = glyphs[i];
        const a = alpha ? alpha[i] : 1;
        if (this.painted[i] === g && a === 1) continue;
        layerCtx.clearRect(x * cellW, y * cellH, cellW, cellH);
        if (g) {
          layerCtx.globalAlpha = a;
          layerCtx.drawImage(atlas, g * cellW, 0, cellW, cellH, x * cellW, y * cellH, cellW, cellH);
        }
        this.painted[i] = a === 1 ? g : NONE;
      }
    layerCtx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(layer, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    if (ink.length === 3) {
      ctx.fillStyle = `rgb(${ink[0]} ${ink[1]} ${ink[2]})`;
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    } else {
      if (this.tint.width !== cols || this.tint.height !== rows) {
        this.tint.width = cols;
        this.tint.height = rows;
        this.tintImage = this.tintCtx.createImageData(cols, rows);
      }
      this.tintImage!.data.set(ink);
      this.tintCtx.putImageData(this.tintImage!, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(this.tint, 0, 0, cols * cellW, rows * cellH);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
}

/** `--token`, any CSS color, or `sampled` (the source's own colors). */
export type AsciiColor = string;

export interface AsciiOptions {
  ramp: string;
  /** Cell height in CSS pixels. */
  cell: number;
  color: AsciiColor;
  /** `view`: scrambles in the first time it is on screen. `hover`: a scramble wave from the pointer. */
  trigger: Exclude<PixelTrigger, 'scroll'>;
  /** A ripple that follows the pointer and bends the picture around it. */
  pointer: boolean;
}

export const ASCII_DEFAULTS: AsciiOptions = { ramp: ASCII_RAMP, cell: 9, color: 'sampled', trigger: 'none', pointer: true };

/** Shared per-host state: cell grid, painter, ink and paper colors. */
abstract class AsciiBase {
  protected readonly surface: PixelSurface;
  protected readonly painter = new GlyphPainter();
  protected readonly ctx: CanvasRenderingContext2D;
  protected cols = 0;
  protected rows = 0;
  protected glyphs = new Uint8Array(0);
  protected density = new Float32Array(0);
  protected tint = new Uint8ClampedArray(0);
  protected paperIsLight = true;
  private theme = -1;

  constructor(
    host: HTMLElement,
    name: string,
    protected readonly speed: () => number,
    pointer: boolean,
  ) {
    this.surface = new PixelSurface(host, name, {
      speed,
      draw: (f) => this.frame(f),
      pointer: pointer ? (e) => this.onPointer(e) : undefined,
    });
    this.ctx = this.surface.canvas.getContext('2d')!;
    // Rebuild the glyph atlas once web fonts are in.
    document.fonts.ready.then(() => this.surface.invalidate());
  }

  destroy(): void {
    this.surface.destroy();
  }

  protected abstract render(f: PixelFrame, themeChanged: boolean): boolean;
  protected onPointer(_e: PointerEventInfo): void {
    // A hook for subclasses.
  }

  /** Lays out the grid for a cell height in CSS px. Returns true when the grid changed. */
  protected grid(f: PixelFrame, cell: number, ramp: string): boolean {
    const host = this.surface.host;
    this.painter.layout(Math.max(4, Math.round(cell * f.dpr)), ramp, getComputedStyle(host).fontFamily);
    const cols = Math.ceil(f.width / this.painter.cellW);
    const rows = Math.ceil(f.height / this.painter.cellH);
    if (cols === this.cols && rows === this.rows) return false;
    this.cols = cols;
    this.rows = rows;
    this.glyphs = new Uint8Array(cols * rows);
    this.density = new Float32Array(cols * rows);
    this.tint = new Uint8ClampedArray(cols * rows * 4);
    return true;
  }

  /** Maps densities (0..1) to glyph indices. */
  protected toGlyphs(ramp: string): void {
    const top = [...ramp].length - 1;
    for (let i = 0; i < this.density.length; i++)
      this.glyphs[i] = Math.round(Math.min(1, Math.max(0, this.density[i])) * top);
  }

  private frame(f: PixelFrame): boolean {
    if (!f.width) return false;
    const themeChanged = f.theme !== this.theme;
    if (themeChanged) {
      this.theme = f.theme;
      this.paperIsLight = luma(resolveColor(this.surface.host, '--page')) > 0.5;
    }
    return this.render(f, themeChanged);
  }
}

/** Draws the host's media child as characters. The media stays in the DOM (hidden) for size and alt text. */
export class AsciiEffect extends AsciiBase {
  private options = ASCII_DEFAULTS;
  private readonly sampler = new Sampler();
  private src: PixelSource | null = null;
  private unlisten = () => {};
  private rgba: Uint8ClampedArray = new Uint8ClampedArray(0);
  private ink: Rgb = [0, 0, 0];
  private dirty = true;
  private introStart = -1;
  private wave: { start: number; origin: readonly [number, number] } | null = null;
  private ripple = 0;
  private aim = { x: 0, y: 0, on: false };

  constructor(host: HTMLElement, speed: () => number) {
    super(host, 'ascii', speed, true);
  }

  set(options: Partial<AsciiOptions>): void {
    const next = { ...this.options, ...options };
    if (next.trigger !== this.options.trigger) this.introStart = -1;
    this.options = next;
    this.dirty = true;
    this.surface.invalidate();
  }

  /** Plays the `view` scramble-in again. */
  replay(): void {
    this.introStart = -1;
    this.surface.invalidate();
  }

  override destroy(): void {
    this.unlisten();
    if (this.src) this.src.style.opacity = '';
    super.destroy();
  }

  protected override onPointer(e: PointerEventInfo): void {
    this.aim = { x: e.x, y: e.y, on: e.type !== 'leave' };
    if (e.type === 'enter' && this.options.trigger === 'hover') this.wave = { start: -1, origin: [e.x, e.y] };
  }

  protected override render(f: PixelFrame, themeChanged: boolean): boolean {
    const src = this.source();
    const failed = !!src && sourceFailed(src);
    this.surface.hide(failed);
    // The media stays in the DOM for its size and alt text; it shows only when it failed.
    if (src) src.style.opacity = failed ? '' : '0';
    if (!src || failed || !sourceReady(src)) return false;
    const { ramp, cell, color, trigger, pointer } = this.options;
    if (this.grid(f, cell, ramp)) {
      this.dirty = true;
    }
    if (themeChanged || this.dirty) this.ink = color === 'sampled' ? [0, 0, 0] : resolveColor(this.surface.host, color);
    const { cols, rows, density, painter } = this;
    const polled = sourcePolled(src);
    if (this.dirty || polled) {
      this.rgba = this.sampler.sample(src, cols, rows, cols * painter.cellW, rows * painter.cellH);
      luminance(this.rgba, density);
      subjectCoverage(density, cols, rows);
      if (color === 'sampled') fitToPaper(this.rgba, this.paperIsLight);
      this.dirty = false;
    }

    let busy = polled;
    const glyphs = this.glyphs;
    const top = [...ramp].length - 1;
    const rippling = pointer && (this.stepRipple(f) || this.aim.on);
    busy ||= rippling && f.speed > 0;
    if (rippling) this.bend(f, top);
    else this.toGlyphs(ramp);

    const alpha = trigger === 'none' ? null : this.scramble(f, top);
    busy ||= alpha !== null;
    painter.paint(this.ctx, cols, rows, glyphs, alpha, color === 'sampled' ? this.rgba : this.ink);
    return busy;
  }

  /** Eases the ripple strength toward the pointer state. Returns true while it is visible. */
  private stepRipple(f: PixelFrame): boolean {
    const target = this.aim.on ? 1 : 0;
    const span = f.speed * RUBY_DURATION.enter;
    this.ripple = span > 0 ? this.ripple + (target - this.ripple) * Math.min(1, f.dt / span) : target;
    return this.ripple > 0.001;
  }

  /** Samples the picture through a radial wave around the pointer. */
  private bend(f: PixelFrame, top: number): void {
    const { cols, rows, density, glyphs, painter, ripple } = this;
    const { cellW, cellH } = painter;
    const reach = 7;
    for (let y = 0, i = 0; y < rows; y++)
      for (let x = 0; x < cols; x++, i++) {
        const dx = ((x + 0.5) * cellW - this.aim.x) / cellW;
        const dy = ((y + 0.5) * cellH - this.aim.y) / cellW;
        const d = Math.hypot(dx, dy) || 1;
        const amp = ripple * Math.exp(-d / reach);
        const push = Math.sin(d * 0.9 - f.time * 7) * amp * 3;
        const sx = Math.min(cols - 1, Math.max(0, Math.round(x - (dx / d) * push)));
        const sy = Math.min(rows - 1, Math.max(0, Math.round(y - ((dy / d) * push * cellW) / cellH)));
        const v = density[sy * cols + sx] + 0.45 * ripple * Math.exp(-((d / reach) ** 2));
        glyphs[i] = Math.round(Math.min(1, Math.max(0, v)) * top);
      }
  }

  /** Scramble-in and hover wave. Returns per-cell alpha, or null when settled. */
  private scramble(f: PixelFrame, top: number): Float32Array | null {
    const { cols, rows, glyphs } = this;
    const duration = f.speed * RUBY_DURATION.morph * 2.4;
    const noise = blueNoise();
    if (this.options.trigger === 'view' && this.introStart < 0) this.introStart = f.time;
    if (this.wave && this.wave.start < 0) this.wave.start = f.time;
    const intro = this.options.trigger === 'view' && duration > 0 ? ((f.time - this.introStart) * 1000) / duration : 2;
    const waveT = this.wave && duration > 0 ? ((f.time - this.wave.start) * 1000) / duration : 2;
    if (intro >= 1.3 && waveT >= 1.3) {
      this.wave = null;
      return null;
    }
    const front = easeOut(Math.min(1, intro)) * 1.3;
    const ring = easeOut(Math.min(1, waveT)) * 1.3;
    const step = Math.floor(f.time * 22);
    const [ox, oy] = this.wave?.origin ?? [0, 0];
    const reach = Math.hypot(cols * this.painter.cellW, rows * this.painter.cellH);
    const alpha = new Float32Array(cols * rows).fill(1);
    for (let y = 0, i = 0; y < rows; y++)
      for (let x = 0; x < cols; x++, i++) {
        const n = thresholdAt(noise, x, y);
        if (intro < 1.3) {
          const key = 0.62 * n + 0.38 * (y / rows);
          if (key > front) {
            glyphs[i] = 0;
            continue;
          }
          if (key > front - 0.22) {
            glyphs[i] = 1 + Math.floor(hash3(x, y, step) * top);
            alpha[i] = 0.55;
          }
        }
        if (waveT < 1.3) {
          const d = Math.hypot((x + 0.5) * this.painter.cellW - ox, (y + 0.5) * this.painter.cellH - oy) / reach;
          if (Math.abs(0.8 * d + 0.2 * n - ring) < 0.07) {
            glyphs[i] = 1 + Math.floor(hash3(x, y, step) * top);
            alpha[i] = 0.7;
          }
        }
      }
    return alpha;
  }

  private source(): PixelSource | null {
    const src = findSource(this.surface.host);
    if (src !== this.src) {
      this.unlisten();
      if (this.src) this.src.style.opacity = '';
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

/**
 * Turns luminance into glyph density as distance from the picture's own background tone (the
 * median of its border cells), so the subject is drawn on empty paper in either theme and a dark
 * or light backdrop never floods the frame with dense glyphs.
 */
function subjectCoverage(lum: Float32Array, cols: number, rows: number): void {
  const border = lum.filter((_, i) => {
    const x = i % cols;
    const y = (i / cols) | 0;
    return x === 0 || y === 0 || x === cols - 1 || y === rows - 1;
  });
  const backdrop = border.sort()[border.length >> 1] ?? 0;
  const span = Math.max(backdrop, 1 - backdrop, 0.25);
  for (let i = 0; i < lum.length; i++) lum[i] = Math.min(1, Math.abs(lum[i] - backdrop) / span);
}

/** Keeps sampled glyph colors legible: full brightness on a dark page, at most mid-tone on a light one. */
function fitToPaper(rgba: Uint8ClampedArray, paperIsLight: boolean): void {
  for (let p = 0; p < rgba.length; p += 4) {
    const k = paperIsLight
      ? Math.min(1, 110 / Math.max(1, 0.2126 * rgba[p] + 0.7152 * rgba[p + 1] + 0.0722 * rgba[p + 2]))
      : 255 / Math.max(48, rgba[p], rgba[p + 1], rgba[p + 2]);
    rgba[p] *= k;
    rgba[p + 1] *= k;
    rgba[p + 2] *= k;
  }
}

/** A generative pattern: fills `out` (cols×rows densities 0..1) for time `t` in seconds. */
export type AsciiPattern = (out: Float32Array, cols: number, rows: number, t: number, cellAspect: number) => void;

/** A torus spinning on two axes, lit from above, z-buffered into the cells. */
export const torusPattern: AsciiPattern = (out, cols, rows, t, aspect) => {
  out.fill(0);
  const depth = new Float32Array(out.length);
  const a = t * 0.9;
  const b = t * 0.47;
  const [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];
  const r1 = 1;
  const r2 = 2;
  const k2 = 6;
  // Scale so the ring fills ~85% of the shorter side, measured in cell widths.
  const k1 = (Math.min(cols, rows / aspect) * k2 * 0.85) / (2 * (r1 + r2));
  const steps = Math.max(60, Math.min(160, Math.round(Math.max(cols, rows) * 1.6)));
  for (let i = 0; i < steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    const [ct, st] = [Math.cos(theta), Math.sin(theta)];
    const cx = r2 + r1 * ct;
    const cy = r1 * st;
    for (let j = 0; j < steps * 3; j++) {
      const phi = (j / (steps * 3)) * Math.PI * 2;
      const [cp, sp] = [Math.cos(phi), Math.sin(phi)];
      const x = cx * (cb * cp + sa * sb * sp) - cy * ca * sb;
      const y = cx * (sb * cp - sa * cb * sp) + cy * ca * cb;
      const ooz = 1 / (k2 + ca * cx * sp + cy * sa);
      const px = Math.floor(cols / 2 + k1 * ooz * x);
      const py = Math.floor(rows / 2 - k1 * ooz * y * aspect);
      if (px < 0 || px >= cols || py < 0 || py >= rows) continue;
      const light = cp * ct * sb - ca * ct * sp - sa * st + cb * (ca * st - ct * sa * sp);
      const k = py * cols + px;
      if (ooz > depth[k]) {
        depth[k] = ooz;
        out[k] = 0.12 + 0.88 * Math.max(0, light / Math.SQRT2);
      }
    }
  }
};

/** Drifting, folded value noise: soft clouds with contour-like edges. */
export const noisePattern: AsciiPattern = (out, cols, rows, t, aspect) => {
  for (let y = 0, i = 0; y < rows; y++)
    for (let x = 0; x < cols; x++, i++) {
      const u = x * 0.07;
      const v = y * 0.07 / aspect;
      const warp = valueNoise(u * 0.6, v * 0.6, t * 0.15) * 2.2;
      const n = 0.65 * valueNoise(u + warp, v - t * 0.25, t * 0.2) + 0.35 * valueNoise(u * 2.1, v * 2.1 + warp, t * 0.35);
      out[i] = Math.min(1, Math.max(0, (n - 0.3) * 2.2));
    }
};

/**
 * A loader: pulses travel along the row. With five or more rows they ride a sine wave;
 * with fewer they stay a single line of glyphs that swell and fade.
 */
export const wavePattern: AsciiPattern = (out, cols, rows, t, aspect) => {
  const mid = (rows - 1) / 2;
  const amp = rows >= 5 ? (rows - 3) / 2 : 0;
  const width = Math.max(0.55, rows * 0.12);
  for (let y = 0, i = 0; y < rows; y++)
    for (let x = 0; x < cols; x++, i++) {
      const u = (x * aspect) / 0.6;
      const pulse = (0.5 + 0.5 * Math.sin(u * 0.42 - t * 6)) ** 2;
      const d = (y - mid - amp * Math.sin(u * 0.2 - t * 2.4)) / width;
      out[i] = Math.exp(-d * d) * (0.15 + 0.85 * pulse);
    }
};

export const ASCII_PATTERNS = { torus: torusPattern, noise: noisePattern, wave: wavePattern } as const;
export type AsciiPatternName = keyof typeof ASCII_PATTERNS;

export interface AsciiArtOptions {
  pattern: AsciiPatternName;
  ramp: string;
  cell: number;
  /** One color for all glyphs, or a list mapped from sparse to dense cells. */
  color: string | readonly string[];
}

export const ASCII_ART_DEFAULTS: AsciiArtOptions = { pattern: 'noise', ramp: ASCII_RAMP, cell: 10, color: ['--fg-3', '--ruby-900'] };

/** Seconds into each pattern that make a good still frame at Instant. */
const STILL = { torus: 0.75, noise: 4, wave: 0.6 } as const;

/** A generative character animation. */
export class AsciiArt extends AsciiBase {
  private options = ASCII_ART_DEFAULTS;
  private colors: Rgb[] = [];
  private dirty = true;

  constructor(host: HTMLElement, speed: () => number) {
    super(host, 'ascii-art', speed, false);
  }

  set(options: Partial<AsciiArtOptions>): void {
    this.options = { ...this.options, ...options };
    this.dirty = true;
    this.surface.invalidate();
  }

  protected override render(f: PixelFrame, themeChanged: boolean): boolean {
    const { pattern, ramp, cell, color } = this.options;
    this.grid(f, cell, ramp);
    if (themeChanged || this.dirty) {
      this.colors = (typeof color === 'string' ? [color] : color).map((c) => resolveColor(this.surface.host, c));
      this.dirty = false;
    }
    const t = f.speed > 0 ? f.time + STILL[pattern] : STILL[pattern];
    const { cols, rows, density, tint, colors } = this;
    ASCII_PATTERNS[pattern](density, cols, rows, t, this.painter.cellW / this.painter.cellH);
    this.toGlyphs(ramp);
    if (colors.length > 1) {
      const top = colors.length - 1;
      for (let i = 0; i < density.length; i++) {
        const v = Math.min(1, Math.max(0, density[i])) * top;
        const k = Math.min(top - 1, Math.floor(v));
        const m = v - k;
        const [a, b] = [colors[k], colors[k + 1]];
        tint.set([a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m, a[2] + (b[2] - a[2]) * m, 255], i * 4);
      }
    }
    this.painter.paint(this.ctx, cols, rows, this.glyphs, null, colors.length > 1 ? tint : colors[0]);
    return f.speed > 0;
  }
}
