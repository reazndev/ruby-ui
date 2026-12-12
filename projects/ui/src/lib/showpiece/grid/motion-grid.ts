import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core';
import { RubyMotion } from '../../foundations/motion/motion';
import { RubyThemeWatch } from '../../services/theme-watch';
import { g2Box } from '../cursor/g2';

/** A stable pseudo-random 0..1 per cell, so each cell keeps its own rate and phase. */
function cellHash(x: number, y: number, seed = 0): number {
  const s = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * - `wave`: a diagonal swell sweeps across the grid.
 * - `ripple`: rings spread from the pointer (from the centre while it is away); cells near it glow.
 * - `twinkle`: random cells flash and fade.
 */
export type RubyMotionGridPattern = 'wave' | 'ripple' | 'twinkle';

/** - `tile`: G2 squares that swell when lit. `dot`: dots that grow. `plus`: crosses that turn into an ×. */
export type RubyMotionGridCell = 'tile' | 'dot' | 'plus';

interface Ring {
  x: number;
  y: number;
  /** Start time in pattern seconds. */
  t: number;
}

/** Pattern time of the frame shown at Instant, chosen so each pattern reads at a glance. */
const STILL: Record<RubyMotionGridPattern, number> = { wave: 0.55, ripple: 0.38, twinkle: 2.35 };
const RING_SPEED = 9;
const RING_LIFE = 1.7;
const AUTO_RING = 1.2;
/** Time constant (ms at speed ×1) of the glow following the pointer and fading in and out. */
const GLOW_FOLLOW = 90;

/** The glow under the pointer: where it is, in cells, and how strong (0..1). */
interface Glow {
  x: number;
  y: number;
  k: number;
}

/** Intensity 0..1 of a cell at pattern time `t` (seconds at speed ×1). */
function level(pattern: RubyMotionGridPattern, x: number, y: number, t: number, rings: readonly Ring[], glow: Glow): number {
  switch (pattern) {
    case 'wave': {
      const v = (Math.sin((x + y * 0.6) * 0.42 - t * 3.1) + 1) / 2;
      return v * v * v;
    }
    case 'twinkle': {
      const rate = 0.7 + cellHash(x, y, 7) * 1.1;
      const v = Math.max(0, Math.sin(t * rate * 2.2 + cellHash(x, y, 11) * Math.PI * 2));
      return v ** 14;
    }
    default: {
      let v = 0;
      for (const ring of rings) {
        const age = t - ring.t;
        if (age < 0 || age > RING_LIFE) continue;
        const d = Math.hypot(x - ring.x, y - ring.y) - age * RING_SPEED;
        v = Math.max(v, Math.exp(-(d * d) / 1.3) * (1 - age / RING_LIFE));
      }
      if (glow.k > 0.001) v = Math.max(v, Math.exp(-((x - glow.x) ** 2 + (y - glow.y) ** 2) / 3) * 0.85 * glow.k);
      return v;
    }
  }
}

/**
 * A grid of cells animating in a pattern, for loading states and hero decoration. It fills its own
 * box (give it a height) with as many cells as fit, centred. Colors come from `--ruby-grid-base` and
 * `--ruby-grid-lit`. Decorative: hidden from screen readers. At Instant it holds one still frame.
 *
 *   <ruby-motion-grid style="height: 220px" />
 *   <ruby-motion-grid pattern="wave" cell="tile" [size]="14" />
 */
@Component({
  selector: 'ruby-motion-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<canvas #canvas></canvas><i #probe></i>`,
  styleUrl: './motion-grid.scss',
  host: { class: 'ruby-motion-grid', 'aria-hidden': 'true' },
})
export class RubyMotionGrid {
  readonly pattern = input<RubyMotionGridPattern>('ripple');
  readonly cell = input<RubyMotionGridCell>('dot');
  /** Cell size in px. */
  readonly size = input(12, { transform: numberAttribute });
  /** Gap between cells in px. */
  readonly gap = input(6, { transform: numberAttribute });

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly probeRef = viewChild.required<ElementRef<HTMLElement>>('probe');
  private readonly motion = inject(RubyMotion);
  private readonly theme = inject(RubyThemeWatch);
  private readonly box = signal({ w: 0, h: 0 });

  private colors = { base: '#0000', lit: '#000' };
  private rings: Ring[] = [];
  private hover: { x: number; y: number } | null = null;
  private glow: Glow = { x: 0, y: 0, k: 0 };
  private lastDraw = 0;
  private start = performance.now();
  private lastAuto = -AUTO_RING;
  private visible = true;
  private raf = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const ro = new ResizeObserver(([entry]) => this.box.set({ w: entry.contentRect.width, h: entry.contentRect.height }));
      const io = new IntersectionObserver(([entry]) => {
        this.visible = entry.isIntersecting;
        this.schedule();
      });
      ro.observe(this.host);
      io.observe(this.host);
      const move = (e: PointerEvent) => (this.hover = e.pointerType === 'touch' ? null : this.cellAt(e, false));
      const down = (e: PointerEvent) => {
        const at = this.cellAt(e);
        this.rings.push({ ...at, t: this.time(performance.now()) });
        this.schedule();
      };
      const leave = () => (this.hover = null);
      this.host.addEventListener('pointermove', move, { passive: true });
      this.host.addEventListener('pointerdown', down, { passive: true });
      this.host.addEventListener('pointerleave', leave, { passive: true });
      destroyRef.onDestroy(() => {
        ro.disconnect();
        io.disconnect();
        cancelAnimationFrame(this.raf);
      });
    });

    effect(() => {
      this.theme.version();
      this.box();
      this.cell();
      this.colors = this.readColors();
      this.schedule();
    });
    effect(() => {
      this.motion.factor();
      this.pattern();
      this.start = performance.now();
      this.rings = [];
      this.lastAuto = -AUTO_RING;
      this.schedule();
    });
  }

  private get grid() {
    const { w, h } = this.box();
    const pitch = this.size() + this.gap();
    const cols = Math.max(1, Math.floor((w + this.gap()) / pitch));
    const rows = Math.max(1, Math.floor((h + this.gap()) / pitch));
    return { cols, rows, pitch, ox: (w - (cols * pitch - this.gap())) / 2, oy: (h - (rows * pitch - this.gap())) / 2 };
  }

  /** The cell under the pointer; `round` false keeps the fraction, so the glow can sit between cells. */
  private cellAt(e: PointerEvent, round = true): { x: number; y: number } {
    const r = this.host.getBoundingClientRect();
    const { cols, rows, pitch, ox, oy } = this.grid;
    const s = this.size();
    const clamp = (v: number, n: number) => Math.min(n - 1, Math.max(0, round ? Math.round(v) : v));
    return { x: clamp((e.clientX - r.left - ox - s / 2) / pitch, cols), y: clamp((e.clientY - r.top - oy - s / 2) / pitch, rows) };
  }

  /** Pattern seconds: wall time divided by the speed factor, so slower speeds play slower. */
  private time(now: number): number {
    const factor = this.motion.factor();
    return factor > 0 ? (now - this.start) / 1000 / factor : STILL[this.pattern()];
  }

  private readColors() {
    const probe = this.probeRef().nativeElement;
    const read = (name: string) => {
      probe.style.color = `var(${name})`;
      return getComputedStyle(probe).color;
    };
    return { base: read('--ruby-grid-base'), lit: read('--ruby-grid-lit') };
  }

  private schedule(): void {
    if (!this.raf && this.visible) this.raf = requestAnimationFrame((now) => this.draw(now));
  }

  private draw(now: number): void {
    this.raf = 0;
    const canvas = this.canvasRef().nativeElement;
    const { w, h } = this.box();
    if (!w || !h) return;
    const dpr = Math.max(1, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d')!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const pattern = this.pattern();
    const animated = this.motion.factor() > 0;
    const t = this.time(now);
    const { cols, rows, pitch, ox, oy } = this.grid;
    if (pattern === 'ripple') {
      // While the pointer is away, the centre sends a ring now and then, so the grid never sits dead.
      if (animated && !this.hover && t - this.lastAuto > AUTO_RING) {
        this.lastAuto = t;
        this.rings.push({ x: (cols - 1) / 2, y: (rows - 1) / 2, t });
      }
      this.rings = this.rings.filter((r) => t - r.t < RING_LIFE);
      if (!animated) this.rings = [{ x: (cols - 1) / 2, y: (rows - 1) / 2, t: 0 }];
    }

    this.follow(now, animated ? this.hover : null);
    const s = this.size();
    const tile = new Path2D(g2Box(s, s, s * 0.3));
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const v = level(pattern, x, y, t, this.rings, this.glow);
        this.paintCell(ctx, ox + x * pitch, oy + y * pitch, s, v, tile);
      }
    }
    if (animated) this.schedule();
  }

  /** Eases the glow toward the pointer, and its strength in or out as the pointer comes and goes. */
  private follow(now: number, target: { x: number; y: number } | null): void {
    const tau = this.motion.ms(GLOW_FOLLOW);
    const a = tau > 0 && this.lastDraw ? 1 - Math.exp(-(now - this.lastDraw) / tau) : 1;
    this.lastDraw = now;
    const g = this.glow;
    if (target) {
      // A glow fading in starts where the pointer is, not where it faded out.
      const fresh = g.k < 0.02;
      g.x = fresh ? target.x : g.x + (target.x - g.x) * a;
      g.y = fresh ? target.y : g.y + (target.y - g.y) * a;
    }
    g.k += ((target ? 1 : 0) - g.k) * a;
  }

  private paintCell(ctx: CanvasRenderingContext2D, px: number, py: number, s: number, v: number, tile: Path2D): void {
    const { base, lit } = this.colors;
    const c = s / 2;
    ctx.save();
    ctx.translate(px + c, py + c);
    switch (this.cell()) {
      case 'tile': {
        const k = 0.8 + 0.2 * v;
        ctx.scale(k, k);
        ctx.translate(-c, -c);
        ctx.fillStyle = base;
        ctx.fill(tile);
        if (v > 0.01) {
          ctx.globalAlpha = v;
          ctx.fillStyle = lit;
          ctx.fill(tile);
        }
        break;
      }
      case 'dot': {
        ctx.fillStyle = base;
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2);
        ctx.fill();
        if (v > 0.01) {
          ctx.globalAlpha = Math.min(1, v * 1.4);
          ctx.fillStyle = lit;
          ctx.beginPath();
          ctx.arc(0, 0, s * (0.2 + 0.3 * v), 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      default: {
        ctx.rotate((v * Math.PI) / 4);
        ctx.lineCap = 'round';
        ctx.lineWidth = 1.5;
        const arm = s * (0.28 + 0.12 * v);
        const cross = () => {
          ctx.beginPath();
          ctx.moveTo(-arm, 0);
          ctx.lineTo(arm, 0);
          ctx.moveTo(0, -arm);
          ctx.lineTo(0, arm);
          ctx.stroke();
        };
        ctx.strokeStyle = base;
        cross();
        if (v > 0.01) {
          ctx.globalAlpha = v;
          ctx.strokeStyle = lit;
          cross();
        }
      }
    }
    ctx.restore();
  }
}
