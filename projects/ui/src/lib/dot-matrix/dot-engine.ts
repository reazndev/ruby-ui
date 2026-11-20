import { DOT_EASE, DotFrame, dotHash } from './dot-frame';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export type DotShape = 'round' | 'square';

export interface DotLayout {
  cols: number;
  rows: number;
  /** Dot size in CSS px. Every dot has this size, lit or not. */
  dot: number;
  /** Space between dots in CSS px. */
  gap: number;
  shape: DotShape;
  /** Cells that draw a well. Others stay empty until lit, so a ring reads as a ring. */
  mask?: DotMask | null;
}

/** Whether a cell belongs to the shape. */
export type DotMask = (x: number, y: number) => boolean;

/** Resolved colors (any CSS color string) for the wells and the lit palette. */
export interface DotPaint {
  wellTop: string;
  wellBot: string;
  wellInset: string;
  wellRing: string;
  lit: readonly string[];
  /** Glow strength around lit dots, 0..1. */
  glow: number;
}

/** When a dot starts, as a 0..1 share of the stagger. */
export type DotOrder = (x: number, y: number, cols: number, rows: number) => number;

/** Built-in stagger patterns. */
export const DOT_ORDER = {
  none: (() => 0) as DotOrder,
  /** Left to right. */
  wave: ((x, _y, cols) => x / Math.max(1, cols - 1)) as DotOrder,
  /** Top to bottom. */
  scan: ((_x, y, _cols, rows) => y / Math.max(1, rows - 1)) as DotOrder,
  /** A stable random dissolve. */
  random: ((x, y) => dotHash(x, y)) as DotOrder,
  /**
   * Outward from a point in cell units, usually where the user acted. The point may lie outside
   * the grid; the nearest dot still starts at once, so a far origin reads as a wave from its side.
   */
  radial:
    (ox: number, oy: number): DotOrder =>
    (x, y, cols, rows) => {
      const near = Math.hypot(ox - clamp(ox, 0, cols - 1), oy - clamp(oy, 0, rows - 1));
      const far = Math.hypot(Math.max(ox, cols - 1 - ox), Math.max(oy, rows - 1 - oy));
      return (Math.hypot(x - ox, y - oy) - near) / (far - near || 1);
    },
} as const;

/** How one frame change is timed. */
export interface DotTiming {
  /** Time one dot takes, in ms. 0 swaps at once. */
  duration: number;
  /** Spread of start times across the grid, in ms. */
  stagger: number;
  order?: DotOrder;
  easing?: (t: number) => number;
}

/** A procedural animation: writes the levels for time `t` (seconds at speed ×1) into `out`. */
export interface DotLoop {
  readonly cols: number;
  readonly rows: number;
  /** Cells that draw a well; all of them when absent. */
  readonly mask?: DotMask;
  /** The time whose frame stands in for the animation at Instant speed. */
  readonly still: number;
  frame(t: number, out: DotFrame): void;
}

interface Mover {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  l0: number;
  l1: number;
  c0: number;
  c1: number;
  start: number;
  dur: number;
}

interface Point {
  x: number;
  y: number;
  l: number;
  c: number;
}

const LIVE = 0.004;

/**
 * Draws a grid of equal dots on a canvas and animates each dot on its own.
 * Canvas, not SVG: 2048 dots at 60fps is two `drawImage` calls per lit dot from cached sprites,
 * where SVG would restyle 2048 nodes per frame.
 */
export class DotEngine {
  private readonly ctx: CanvasRenderingContext2D;
  private layout: DotLayout = { cols: 0, rows: 0, dot: 8, gap: 4, shape: 'round' };
  private paint: DotPaint | null = null;
  private dpr = 1;

  private from = new Float32Array(0);
  private to = new Float32Array(0);
  private fromC = new Uint8Array(0);
  private toC = new Uint8Array(0);
  private start = new Float64Array(0);
  private dur = new Float32Array(0);
  private ease: (t: number) => number = DOT_EASE.out;
  private movers: Mover[] = [];
  private moveEase: (t: number) => number = DOT_EASE.io;
  /** The frame a travel ends on; cells show it once their dot has landed. */
  private pending: DotFrame | null = null;

  private loop: DotLoop | null = null;
  private loopFrame: DotFrame | null = null;
  private loopStart = 0;
  private loopFactor = 1;

  private wells: HTMLCanvasElement | null = null;
  private lit: HTMLCanvasElement[] = [];
  /** Room around the grid and each lit sprite for the glow, in device px. */
  private spritePad = 0;
  private raf = 0;
  private visible = true;

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
  }

  /** Grid size in CSS px, without the glow room. */
  get width(): number {
    const { cols, dot, gap } = this.layout;
    return Math.max(0, cols * dot + (cols - 1) * gap);
  }

  get height(): number {
    const { rows, dot, gap } = this.layout;
    return Math.max(0, rows * dot + (rows - 1) * gap);
  }

  setLayout(layout: DotLayout): void {
    const resized = layout.cols !== this.layout.cols || layout.rows !== this.layout.rows;
    this.layout = { ...layout };
    if (resized) this.allocate();
    this.rebuild();
  }

  setPaint(paint: DotPaint): void {
    this.paint = paint;
    this.rebuild();
  }

  /** Shows a frame. Each dot that changes eases from where it is now, starting at its order. */
  show(frame: DotFrame, timing?: DotTiming): void {
    this.fit(frame);
    this.landMovers();
    const now = performance.now();
    const { cols, rows } = this.layout;
    const timed = !!timing && timing.duration > 0;
    if (timed) this.ease = timing.easing ?? DOT_EASE.out;
    for (let i = 0; i < cols * rows; i++) {
      const level = frame.level[i];
      const color = frame.color[i];
      if (this.to[i] === level && this.toC[i] === color) continue;
      const [cur, curC] = this.valueAt(i, now);
      this.from[i] = cur;
      this.fromC[i] = cur < LIVE ? color : curC;
      this.to[i] = level;
      this.toC[i] = color;
      if (timed) {
        const order = timing.order ?? DOT_ORDER.none;
        this.start[i] = now + order(i % cols, (i / cols) | 0, cols, rows) * timing.stagger;
        this.dur[i] = timing.duration;
      } else {
        this.from[i] = level;
        this.fromC[i] = color;
        this.dur[i] = 0;
      }
    }
    this.schedule();
  }

  /**
   * Morphs to a frame by moving lit dots to their new cells. Dots pair up with the nearest free
   * target; extra targets split off the nearest source and extra sources merge into the nearest
   * target, so no dot pops in from nothing unless the grid was empty.
   */
  travel(frame: DotFrame, timing: DotTiming): void {
    this.fit(frame);
    if (timing.duration <= 0) return this.show(frame);
    const now = performance.now();
    const sources = this.points(now);
    const { cols, rows } = this.layout;
    const targets: Point[] = [];
    for (let i = 0; i < cols * rows; i++) {
      if (frame.level[i] > 0) targets.push({ x: i % cols, y: (i / cols) | 0, l: frame.level[i], c: frame.color[i] });
    }
    this.movers = [];
    this.from.fill(0);
    this.to.fill(0);
    this.dur.fill(0);
    this.moveEase = timing.easing ?? DOT_EASE.io;
    const add = (s: Point, t: Point, l0 = s.l, l1 = t.l) =>
      this.movers.push({
        x0: s.x,
        y0: s.y,
        x1: t.x,
        y1: t.y,
        l0,
        l1,
        c0: s.c,
        c1: t.c,
        start: now + dotHash(t.x, t.y, 3) * timing.stagger,
        dur: timing.duration,
      });
    // The grid ends exactly on the frame, whichever movers land there.
    for (let i = 0; i < cols * rows; i++) {
      this.toC[i] = this.fromC[i] = frame.color[i];
    }
    this.pending = frame;
    for (const [s, t] of matchPoints(sources, targets)) {
      if (s && t) add(s, t);
      else if (t) add(t, t, 0);
      else if (s) add(s, s, s.l, 0);
    }
    this.schedule();
  }

  /** Runs a procedural animation. `factor` is the motion speed factor; 0 shows the still frame. */
  play(loop: DotLoop | null, factor: number): void {
    const remask = (loop?.mask ?? null) !== (this.loop?.mask ?? null);
    this.loop = loop;
    this.loopFactor = factor;
    if (loop) {
      this.fit(new DotFrame(loop.cols, loop.rows));
      this.loopFrame = new DotFrame(loop.cols, loop.rows);
      this.loopStart = performance.now() - loop.still * 1000 * factor;
    }
    if (remask) this.rebuild();
    this.schedule();
  }

  /** Pauses drawing while the grid is off screen. */
  setVisible(visible: boolean): void {
    this.visible = visible;
    if (visible) this.schedule();
  }

  /** The nearest cell to a point in CSS px from the grid's top-left, so there are no dead zones. */
  cellAt(px: number, py: number): { x: number; y: number } {
    const { cols, rows, dot, gap } = this.layout;
    const pitch = dot + gap;
    const clamp = (v: number, n: number) => Math.min(n - 1, Math.max(0, Math.round(v)));
    return { x: clamp((px - dot / 2) / pitch, cols), y: clamp((py - dot / 2) / pitch, rows) };
  }

  destroy(): void {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  // ---------------------------------------------------------------------------------------------

  private allocate(): void {
    const n = this.layout.cols * this.layout.rows;
    this.from = new Float32Array(n);
    this.to = new Float32Array(n);
    this.fromC = new Uint8Array(n);
    this.toC = new Uint8Array(n);
    this.start = new Float64Array(n);
    this.dur = new Float32Array(n);
    this.movers = [];
  }

  private fit(frame: DotFrame): void {
    if (frame.cols !== this.layout.cols || frame.rows !== this.layout.rows) {
      this.setLayout({ ...this.layout, cols: frame.cols, rows: frame.rows });
    }
  }

  private valueAt(i: number, now: number): [number, number] {
    const d = this.dur[i];
    if (d <= 0 || now >= this.start[i] + d) return [this.to[i], this.toC[i]];
    if (now <= this.start[i]) return [this.from[i], this.fromC[i]];
    const e = this.ease((now - this.start[i]) / d);
    return [this.from[i] + (this.to[i] - this.from[i]) * e, e < 0.5 ? this.fromC[i] : this.toC[i]];
  }

  /** Every lit dot right now, including dots in flight. */
  private points(now: number): Point[] {
    const { cols, rows } = this.layout;
    const pts: Point[] = [];
    const flying = this.flying();
    for (let i = 0; i < cols * rows; i++) {
      const [l, c] = this.pending && !flying.has(i) ? [this.pending.level[i], this.pending.color[i]] : this.valueAt(i, now);
      if (l > 0.02) pts.push({ x: i % cols, y: (i / cols) | 0, l, c });
    }
    for (const m of this.movers) {
      const p = this.moverAt(m, now);
      if (p.l > 0.02 && now < m.start + m.dur) pts.push(p);
    }
    return pts;
  }

  private moverAt(m: Mover, now: number): Point & { e: number } {
    const p = Math.min(1, Math.max(0, (now - m.start) / m.dur));
    const e = this.moveEase(p);
    return { x: m.x0 + (m.x1 - m.x0) * e, y: m.y0 + (m.y1 - m.y0) * e, l: m.l0 + (m.l1 - m.l0) * e, c: e < 0.5 ? m.c0 : m.c1, e };
  }

  private landMovers(): void {
    if (!this.movers.length && !this.pending) return;
    if (this.pending) {
      this.to.set(this.pending.level);
      this.from.set(this.pending.level);
      this.dur.fill(0);
    }
    this.movers = [];
    this.pending = null;
  }

  private rebuild(): void {
    const { cols, rows, dot, shape } = this.layout;
    if (!this.paint || !cols || !rows) return;
    this.dpr = globalThis.devicePixelRatio || 1;
    // Everything below is in whole device pixels: one sprite size, and every cell starts on a
    // pixel edge, so no dot is resampled and all of them look the same size at any ratio.
    const q = exactStep(this.dpr);
    const up = (px: number) => Math.ceil(px / q) * q;
    this.spritePad = this.paint.glow > 0 ? up(dot * 0.6 * this.dpr) : 0;
    const s = Math.max(1, Math.round(dot * this.dpr));
    this.canvas.width = up(this.cellPx(cols - 1) + s + this.spritePad);
    this.canvas.height = up(this.cellPx(rows - 1) + s + this.spritePad);
    this.canvas.style.width = `${this.canvas.width / this.dpr}px`;
    this.canvas.style.height = `${this.canvas.height / this.dpr}px`;
    this.canvas.style.left = this.canvas.style.top = `${-this.spritePad / this.dpr}px`;

    const well = wellSprite(s, shape, this.paint, this.dpr);
    this.wells = document.createElement('canvas');
    this.wells.width = this.canvas.width;
    this.wells.height = this.canvas.height;
    const wctx = this.wells.getContext('2d')!;
    const mask = this.loop?.mask ?? this.layout.mask;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) if (!mask || mask(x, y)) wctx.drawImage(well, this.cellPx(x), this.cellPx(y));
    }
    this.lit = this.paint.lit.map((c) => litSprite(s, shape, c, this.paint!.glow, this.spritePad));
    this.schedule();
  }

  /** Device px from the canvas edge to cell `i`, on a whole pixel. Gaps may differ by one pixel; dots never do. */
  private cellPx(i: number): number {
    return this.spritePad + Math.round(i * (this.layout.dot + this.layout.gap) * this.dpr);
  }

  /** `cellPx` for a cell coordinate in flight, so a moving dot lands exactly where a still one sits. */
  private between(v: number): number {
    const i = Math.floor(v);
    const a = this.cellPx(i);
    return a + (this.cellPx(i + 1) - a) * (v - i);
  }

  private schedule(): void {
    if (!this.raf && this.visible && this.wells) this.raf = requestAnimationFrame((t) => this.tick(t));
  }

  private tick(now: number): void {
    this.raf = 0;
    const ctx = this.ctx;
    const { cols, rows } = this.layout;
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.drawImage(this.wells!, 0, 0);
    let busy = false;

    if (this.loop && this.loopFrame) {
      const factor = this.loopFactor;
      const t = factor > 0 ? (now - this.loopStart) / 1000 / factor : this.loop.still;
      this.loopFrame.level.fill(0);
      this.loop.frame(t, this.loopFrame);
      for (let i = 0; i < cols * rows; i++) this.dotAt(i, this.loopFrame.level[i], this.loopFrame.color[i]);
      busy = factor > 0;
    } else {
      for (let i = 0; i < cols * rows; i++) {
        const d = this.dur[i];
        if (d <= 0 || now >= this.start[i] + d) {
          this.dotAt(i, this.to[i], this.toC[i]);
          continue;
        }
        busy = true;
        const e = now <= this.start[i] ? 0 : this.ease((now - this.start[i]) / d);
        if (this.fromC[i] === this.toC[i]) this.dotAt(i, this.from[i] + (this.to[i] - this.from[i]) * e, this.toC[i]);
        else {
          this.dotAt(i, this.from[i] * (1 - e), this.fromC[i]);
          this.dotAt(i, this.to[i] * e, this.toC[i]);
        }
      }
      busy = this.drawMovers(now) || busy;
    }
    ctx.globalAlpha = 1;
    if (busy) this.schedule();
  }

  private dotAt(i: number, level: number, color: number): void {
    if (level < LIVE) return;
    const cols = this.layout.cols;
    this.blit(this.cellPx(i % cols), this.cellPx((i / cols) | 0), level, color);
  }

  private blit(px: number, py: number, alpha: number, color: number): void {
    const sprite = this.lit[color] ?? this.lit[0];
    if (!sprite) return;
    this.ctx.globalAlpha = Math.min(1, alpha);
    this.ctx.drawImage(sprite, px - this.spritePad, py - this.spritePad);
  }

  /** Draws a travel in progress: landed cells, then dots in flight with a short smear behind them. */
  private drawMovers(now: number): boolean {
    if (!this.pending) return false;
    this.movers = this.movers.filter((m) => now < m.start + m.dur);
    const flying = this.flying();
    for (let i = 0; i < this.pending.level.length; i++) {
      if (!flying.has(i)) this.dotAt(i, this.pending.level[i], this.pending.color[i]);
    }
    for (const m of this.movers) {
      const p = this.moverAt(m, now);
      if ((m.x0 !== m.x1 || m.y0 !== m.y1) && p.e > 0 && p.e < 1) {
        for (const [lag, a] of [
          [0.07, 0.28],
          [0.14, 0.12],
        ] as const) {
          const g = this.moverAt({ ...m, start: m.start + lag * m.dur }, now);
          this.blit(this.between(g.x), this.between(g.y), g.l * a, g.c);
        }
      }
      this.blit(this.between(p.x), this.between(p.y), p.l, p.c);
    }
    if (!this.movers.length) this.landMovers();
    return !!this.movers.length;
  }

  /** Cells that still wait for a dot in flight. */
  private flying(): Set<number> {
    return new Set(this.movers.map((m) => m.y1 * this.layout.cols + m.x1));
  }
}

/**
 * Pairs sources with targets. Same-cell, same-color pairs stay put; the rest pair up by shortest
 * distance first. Unpaired targets split off their nearest source; unpaired sources merge into
 * their nearest target. Returns `[source, target]` with one side missing only for an empty side.
 */
function matchPoints(sources: Point[], targets: Point[]): [Point | null, Point | null][] {
  if (!sources.length) return targets.map((t) => [null, t]);
  if (!targets.length) return sources.map((s) => [s, null]);
  const pairs: [Point | null, Point | null][] = [];
  const usedS = new Set<number>();
  const usedT = new Set<number>();
  const at = new Map(sources.map((s, i) => [`${s.x},${s.y},${s.c}`, i]));
  targets.forEach((t, ti) => {
    const si = at.get(`${t.x},${t.y},${t.c}`);
    if (si !== undefined && !usedS.has(si)) {
      usedS.add(si);
      usedT.add(ti);
      pairs.push([sources[si], t]);
    }
  });
  const dist = (a: Point, b: Point) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.c === b.c ? 0 : 4);
  const candidates = sources
    .flatMap((s, si) => (usedS.has(si) ? [] : targets.map((t, ti) => [dist(s, t), si, ti] as const)))
    .filter(([, , ti]) => !usedT.has(ti))
    .sort((a, b) => a[0] - b[0]);
  for (const [, si, ti] of candidates) {
    if (usedS.has(si) || usedT.has(ti)) continue;
    usedS.add(si);
    usedT.add(ti);
    pairs.push([sources[si], targets[ti]]);
  }
  const nearest = (p: Point, list: Point[]) => list.reduce((best, q) => (dist(p, q) < dist(p, best) ? q : best));
  targets.forEach((t, ti) => usedT.has(ti) || pairs.push([nearest(t, sources), t]));
  sources.forEach((s, si) => usedS.has(si) || pairs.push([s, { ...nearest(s, targets) }]));
  return pairs;
}

/**
 * The smallest number of device pixels whose CSS size is exact in the browser's layout units
 * (1/64 px), such as 3 at a ratio of 1.5. A canvas sized in these steps is drawn 1:1; any other
 * size is rescaled by a hair, which blurs some dots more than others.
 */
function exactStep(dpr: number): number {
  for (let q = 1; q <= 16; q++) {
    const units = (q / dpr) * 64;
    if (Math.abs(units - Math.round(units)) < 1e-6) return q;
  }
  return 1;
}

function shapePath(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, shape: DotShape): void {
  ctx.beginPath();
  if (shape === 'round') ctx.arc(x + s / 2, y + s / 2, s / 2, 0, Math.PI * 2);
  else ctx.roundRect(x, y, s, s, s * 0.2);
}

/** An unlit dot: a soft well with an inner shadow from the top and a faint ring. */
function wellSprite(s: number, shape: DotShape, paint: DotPaint, dpr: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = Math.ceil(s);
  const ctx = c.getContext('2d')!;
  const fill = ctx.createLinearGradient(0, 0, 0, s);
  fill.addColorStop(0, paint.wellTop);
  fill.addColorStop(1, paint.wellBot);
  shapePath(ctx, 0, 0, s, shape);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.shadowColor = paint.wellInset;
  ctx.shadowBlur = Math.max(1, s * 0.22);
  ctx.shadowOffsetY = Math.max(dpr * 0.75, s * 0.1);
  shapePath(ctx, 0, 0, s, shape);
  ctx.rect(-s, -s, s * 3, s * 3);
  ctx.fillStyle = '#000';
  ctx.fill('evenodd');
  ctx.restore();
  ctx.lineWidth = dpr;
  ctx.strokeStyle = paint.wellRing;
  shapePath(ctx, dpr / 2, dpr / 2, s - dpr, shape);
  ctx.stroke();
  return c;
}

/** A lit dot: the color with a soft cap (lighter top, darker bottom) and a glow of the same hue. */
function litSprite(s: number, shape: DotShape, color: string, glow: number, pad: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = Math.ceil(s + pad * 2);
  const ctx = c.getContext('2d')!;
  shapePath(ctx, pad, pad, s, shape);
  if (glow > 0) {
    ctx.shadowColor = withAlpha(color, glow);
    ctx.shadowBlur = s * 0.6;
  }
  ctx.fillStyle = color;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  const cap = ctx.createLinearGradient(0, pad, 0, pad + s);
  cap.addColorStop(0, 'rgb(255 255 255 / .26)');
  cap.addColorStop(0.5, 'rgb(255 255 255 / 0)');
  cap.addColorStop(1, 'rgb(0 0 0 / .14)');
  ctx.fillStyle = cap;
  ctx.fill();
  return c;
}

/** Any CSS color with a new alpha, via a 1×1 canvas so color-mix() and oklab() results work too. */
function withAlpha(color: string, alpha: number): string {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return `rgb(${r} ${g} ${b} / ${alpha})`;
}
