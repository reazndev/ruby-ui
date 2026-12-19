/*
 * ASCII rendering: an image, video or canvas turned into characters, and generative character
 * patterns for loaders and hero art. Framework-free, Canvas 2D.
 *
 * Glyphs come from an atlas (one white glyph per ramp step), are blitted per cell, then tinted in
 * one pass with `source-in`: a flat ink color, or a cols×rows color grid scaled up without smoothing.
 */
import { GlyphPainter } from './glyph-painter';
import { blueNoise, hash3, thresholdAt, valueNoise } from './noise';
import { luma, resolveColor, type Rgb } from './palette';
import { easeOut, type PixelTrigger } from './reveal';
import {
  findSource,
  Luminance,
  onSourceChange,
  type PixelSource,
  Sampler,
  sourceFailed,
  sourcePolled,
} from './source';
import { type PixelFrame, PixelSurface, type PointerEventInfo } from './surface';
import { RUBY_DURATION } from '../../foundations/motion/motion';
import { nonZeroOr } from '../../foundations/numeric';

/** Character ramp from empty to dense. The first character should be a space. */
export const ASCII_RAMP = ' .:-=+*#%@';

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

export const ASCII_DEFAULTS: AsciiOptions = {
  ramp: ASCII_RAMP,
  cell: 9,
  color: 'sampled',
  trigger: 'none',
  pointer: true,
};

/** Shared per-host state: cell grid, painter, ink and paper colors. */
abstract class AsciiBase {
  protected readonly surface: PixelSurface;
  protected readonly painter: GlyphPainter;
  protected cols = 0;
  protected rows = 0;
  protected glyphs = new Uint8Array(0);
  protected readonly luminance = new Luminance();
  protected get density(): Float32Array {
    return this.luminance.values;
  }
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
    this.painter = new GlyphPainter(this.surface.canvas.getContext('2d')!);
    // Rebuild the glyph atlas once web fonts are in.
    document.fonts.ready
      .then(() => this.surface.invalidate())
      .catch((error: unknown) => reportError(error));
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
    this.painter.layout(
      Math.max(4, Math.round(cell * f.dpr)),
      ramp,
      getComputedStyle(host).fontFamily,
    );
    const cols = Math.ceil(f.width / this.painter.cellW);
    const rows = Math.ceil(f.height / this.painter.cellH);
    if (cols === this.cols && rows === this.rows) {
      return false;
    }
    this.cols = cols;
    this.rows = rows;
    this.glyphs = new Uint8Array(cols * rows);
    this.luminance.values = new Float32Array(cols * rows);
    this.tint = new Uint8ClampedArray(cols * rows * 4);
    return true;
  }

  /** Maps densities (0..1) to glyph indices. */
  protected toGlyphs(ramp: string): void {
    const top = [...ramp].length - 1;
    for (let i = 0; i < this.density.length; i++) {
      this.glyphs[i] = Math.round(Math.min(1, Math.max(0, this.density[i])) * top);
    }
  }

  private frame(f: PixelFrame): boolean {
    if (f.width === 0) {
      return false;
    }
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
  private unlisten = () => {
    /* There is nothing to dispose before setup. */
  };

  set(options: Partial<AsciiOptions>): void {
    const next = { ...this.options, ...options };
    if (next.trigger !== this.options.trigger) {
      this.introStart = -1;
    }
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
    if (this.src) {
      this.src.style.opacity = '';
    }
    super.destroy();
  }

  protected override onPointer(e: PointerEventInfo): void {
    this.aim = { x: e.x, y: e.y, on: e.type !== 'leave' };
    if (e.type === 'enter' && this.options.trigger === 'hover') {
      this.wave = { start: -1, origin: [e.x, e.y] };
    }
  }

  protected override render(f: PixelFrame, themeChanged: boolean): boolean {
    const polled = this.prepare(f, themeChanged);
    if (polled === null) {
      return false;
    }
    const { cols, rows, painter } = this;
    const { ramp, color, trigger, pointer } = this.options;
    let busy = polled;
    const glyphs = this.glyphs;
    const top = [...ramp].length - 1;
    const rippling = pointer && (this.stepRipple(f) || this.aim.on);
    busy ||= rippling && f.speed > 0;
    if (rippling) {
      this.bend(f, top);
    } else {
      this.toGlyphs(ramp);
    }

    const alpha = trigger === 'none' ? null : this.scramble(f, top);
    busy ||= alpha !== null;
    painter.paint(cols, rows, glyphs, alpha, color === 'sampled' ? this.rgba : this.ink);
    return busy;
  }

  /** Eases the ripple strength toward the pointer state. Returns true while it is visible. */
  /**
   * Turns luminance into glyph density as distance from the picture's own background tone (the
   * median of its border cells), so the subject is drawn on empty paper in either theme and a dark
   * or light backdrop never floods the frame with dense glyphs.
   */
  private subjectCoverage(): void {
    const { density: lum, cols, rows } = this;
    const border = lum.filter((_, i) => {
      const x = i % cols;
      const y = (i / cols) | 0;
      return x === 0 || y === 0 || x === cols - 1 || y === rows - 1;
    });
    const backdrop = border.sort()[border.length >> 1] ?? 0;
    const span = Math.max(backdrop, 1 - backdrop, 0.25);
    for (let i = 0; i < lum.length; i++) {
      lum[i] = Math.min(1, Math.abs(lum[i] - backdrop) / span);
    }
  }

  /** Keeps sampled glyph colors legible: full brightness on a dark page, at most mid-tone on a light one. */
  private fitToPaper(): void {
    const { rgba, paperIsLight } = this;
    for (let p = 0; p < rgba.length; p += 4) {
      const k = paperIsLight
        ? Math.min(
            1,
            110 / Math.max(1, 0.2126 * rgba[p] + 0.7152 * rgba[p + 1] + 0.0722 * rgba[p + 2]),
          )
        : 255 / Math.max(48, rgba[p], rgba[p + 1], rgba[p + 2]);
      rgba[p] *= k;
      rgba[p + 1] *= k;
      rgba[p + 2] *= k;
    }
  }

  private prepare(f: PixelFrame, themeChanged: boolean): boolean | null {
    const source = this.source();
    const src = this.surface.drawable(source, f);
    if (!src) {
      if (source && sourceFailed(source)) {
        source.style.opacity = '';
      }
      return null;
    }
    const { ramp, cell, color } = this.options;
    if (this.grid(f, cell, ramp)) {
      this.dirty = true;
    }
    if (themeChanged || this.dirty) {
      this.ink = color === 'sampled' ? [0, 0, 0] : resolveColor(this.surface.host, color);
    }
    const { cols, rows, painter } = this;
    const polled = sourcePolled(src);
    if (this.dirty || polled) {
      src.style.opacity = '';
      this.rgba = this.sampler.sample(src, cols, rows, cols * painter.cellW, rows * painter.cellH);
      src.style.opacity = '0';
      this.luminance.measure(this.rgba);
      this.subjectCoverage();
      if (color === 'sampled') {
        this.fitToPaper();
      }
      this.dirty = false;
    }

    return polled;
  }

  private stepRipple(f: PixelFrame): boolean {
    const target = this.aim.on ? 1 : 0;
    const span = f.speed * RUBY_DURATION.enter;
    this.ripple =
      span > 0 ? this.ripple + (target - this.ripple) * Math.min(1, f.dt / span) : target;
    return this.ripple > 0.001;
  }

  /** Samples the picture through a radial wave around the pointer. */
  private bend(f: PixelFrame, top: number): void {
    const { cols, rows, density, glyphs, painter, ripple } = this;
    const { cellW, cellH } = painter;
    const reach = 7;
    for (let y = 0, i = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++, i++) {
        const dx = ((x + 0.5) * cellW - this.aim.x) / cellW;
        const dy = ((y + 0.5) * cellH - this.aim.y) / cellW;
        const d = nonZeroOr(Math.hypot(dx, dy), 1);
        const amp = ripple * Math.exp(-d / reach);
        const push = Math.sin(d * 0.9 - f.time * 7) * amp * 3;
        const sx = Math.min(cols - 1, Math.max(0, Math.round(x - (dx / d) * push)));
        const sy = Math.min(
          rows - 1,
          Math.max(0, Math.round(y - ((dy / d) * push * cellW) / cellH)),
        );
        const v = density[sy * cols + sx] + 0.45 * ripple * Math.exp(-((d / reach) ** 2));
        glyphs[i] = Math.round(Math.min(1, Math.max(0, v)) * top);
      }
    }
  }

  /** Scramble-in and hover wave. Returns per-cell alpha, or null when settled. */
  private scrambleProgress(f: PixelFrame): readonly [number, number] {
    const duration = f.speed * RUBY_DURATION.morph * 2.4;
    if (this.options.trigger === 'view' && this.introStart < 0) {
      this.introStart = f.time;
    }
    if (this.wave && this.wave.start < 0) {
      this.wave.start = f.time;
    }
    const intro =
      this.options.trigger === 'view' && duration > 0
        ? ((f.time - this.introStart) * 1000) / duration
        : 2;
    const waveT = this.wave && duration > 0 ? ((f.time - this.wave.start) * 1000) / duration : 2;
    return [intro, waveT];
  }

  private scramble(f: PixelFrame, top: number): Float32Array | null {
    const { cols, rows, glyphs } = this;
    const noise = blueNoise();
    const [intro, waveT] = this.scrambleProgress(f);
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
    for (let y = 0, i = 0; y < rows; y++) {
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
          const d =
            Math.hypot((x + 0.5) * this.painter.cellW - ox, (y + 0.5) * this.painter.cellH - oy) /
            reach;
          if (Math.abs(0.8 * d + 0.2 * n - ring) < 0.07) {
            glyphs[i] = 1 + Math.floor(hash3(x, y, step) * top);
            alpha[i] = 0.7;
          }
        }
      }
    }
    return alpha;
  }

  private source(): PixelSource | null {
    const src = findSource(this.surface.host);
    if (src !== this.src) {
      this.unlisten();
      if (this.src) {
        this.src.style.opacity = '';
      }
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

/** A generative pattern: fills `out` (cols×rows densities 0..1) for time `t` in seconds. */
export type AsciiPattern = (
  out: Float32Array,
  cols: number,
  rows: number,
  t: number,
  cellAspect: number,
) => void;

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
      if (px < 0 || px >= cols || py < 0 || py >= rows) {
        continue;
      }
      const light = cp * ct * sb - ca * ct * sp - sa * st + cb * (ca * st - ct * sa * sp);
      const k = py * cols + px;
      if (ooz > depth[k]) {
        depth[k] = ooz;
        // oxlint-disable-next-line no-param-reassign -- AsciiPattern fills the caller's density buffer in place each frame.
        out[k] = 0.12 + 0.88 * Math.max(0, light / Math.SQRT2);
      }
    }
  }
};

/** Drifting, folded value noise: soft clouds with contour-like edges. */
export const noisePattern: AsciiPattern = (out, cols, rows, t, aspect) => {
  for (let y = 0, i = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++, i++) {
      const u = x * 0.07;
      const v = (y * 0.07) / aspect;
      const warp = valueNoise(u * 0.6, v * 0.6, t * 0.15) * 2.2;
      const n =
        0.65 * valueNoise(u + warp, v - t * 0.25, t * 0.2) +
        0.35 * valueNoise(u * 2.1, v * 2.1 + warp, t * 0.35);
      // oxlint-disable-next-line no-param-reassign -- AsciiPattern fills the caller's density buffer in place each frame.
      out[i] = Math.min(1, Math.max(0, (n - 0.3) * 2.2));
    }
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
  for (let y = 0, i = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++, i++) {
      const u = (x * aspect) / 0.6;
      const pulse = (0.5 + 0.5 * Math.sin(u * 0.42 - t * 6)) ** 2;
      const d = (y - mid - amp * Math.sin(u * 0.2 - t * 2.4)) / width;
      // oxlint-disable-next-line no-param-reassign -- AsciiPattern fills the caller's density buffer in place each frame.
      out[i] = Math.exp(-d * d) * (0.15 + 0.85 * pulse);
    }
  }
};

export const ASCII_PATTERNS = {
  torus: torusPattern,
  noise: noisePattern,
  wave: wavePattern,
} as const;
export type AsciiPatternName = keyof typeof ASCII_PATTERNS;

export interface AsciiArtOptions {
  pattern: AsciiPatternName;
  ramp: string;
  cell: number;
  /** One color for all glyphs, or a list mapped from sparse to dense cells. */
  color: string | readonly string[];
}

export const ASCII_ART_DEFAULTS: AsciiArtOptions = {
  pattern: 'noise',
  ramp: ASCII_RAMP,
  cell: 10,
  color: ['--fg-3', '--ruby-900'],
};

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
      this.colors = (typeof color === 'string' ? [color] : color).map((c) =>
        resolveColor(this.surface.host, c),
      );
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
        tint.set(
          [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m, a[2] + (b[2] - a[2]) * m, 255],
          i * 4,
        );
      }
    }
    this.painter.paint(cols, rows, this.glyphs, null, colors.length > 1 ? tint : colors[0]);
    return f.speed > 0;
  }
}
