import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { DOT_ORDER } from '../../dot-matrix/dot-engine';
import { cubicBezier, dotHash } from '../../dot-matrix/dot-frame';
import { RuDotLoader } from '../../dot-matrix/dot-loader';
import { RuThemeWatch } from '../../dot-matrix/dot-matrix';
import { RU_DURATION } from '../../foundations/motion/motion';
import { RuPreloader } from './preloader';

/**
 * - `radial`: square cells shrink away outward from the origin (where the user acted), with jitter.
 * - `dots`: a ruby panel whose cells round into dots, then shrink, on a diagonal wave.
 * - `dither`: an inverse panel wiped top to bottom in a 4×4 ordered-dither pattern; cells blink out.
 */
export type RuPixelPreloaderVariant = 'radial' | 'dots' | 'dither';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Cell size in px per variant. */
const CELL: Record<RuPixelPreloaderVariant, number> = { radial: 28, dots: 22, dither: 16 };
/** Share of the exit each cell takes to vanish; the rest is spread across the grid. */
const CELL_SHARE = 0.38;
const easeOut = cubicBezier(0.23, 1, 0.32, 1);

/**
 * A full-cover preloader made of pixels: a dot-matrix loader holds the centre, then the panel
 * dissolves cell by cell to reveal the page.
 *
 *   <ru-pixel-preloader variant="radial" [origin]="clickPoint()" (done)="ready.set(true)" />
 */
@Component({
  selector: 'ru-pixel-preloader',
  imports: [RuDotLoader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './pixel-preloader.scss',
  template: `
    <canvas #canvas aria-hidden="true"></canvas>
    <div class="center" aria-hidden="true"><ru-dot-loader [variant]="variant() === 'dither' ? 'sweep' : 'pulse'" [dot]="5" /></div>
  `,
  host: { class: 'ru-pixel-preloader', '[attr.data-variant]': 'variant()' },
})
export class RuPixelPreloader extends RuPreloader {
  readonly variant = input<RuPixelPreloaderVariant>('radial');
  /** Where the dissolve starts, in px from the host's top-left. Defaults to the centre. */
  readonly origin = input<{ x: number; y: number } | null>(null);

  protected readonly introBase = RU_DURATION.morph * 3.4;
  protected readonly exitBase = RU_DURATION.morph * 1.8;

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private color = '#000';
  private raf = 0;

  constructor() {
    super();
    const destroyRef = inject(DestroyRef);
    const theme = inject(RuThemeWatch);
    afterNextRender(() => {
      const ro = new ResizeObserver(() => this.phase() !== 'exit' && this.draw(0));
      ro.observe(this.host);
      destroyRef.onDestroy(() => {
        ro.disconnect();
        cancelAnimationFrame(this.raf);
      });
    });
    effect(() => {
      theme.version();
      this.variant();
      if (this.phase() !== 'exit') queueMicrotask(() => this.draw(0));
    });
  }

  protected override onIntro(): void {
    this.draw(0);
  }

  protected override onStill(): void {
    this.draw(0);
  }

  protected override onExit(duration: number): void {
    cancelAnimationFrame(this.raf);
    if (!duration) return this.draw(1);
    const start = performance.now();
    const frame = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      this.draw(p);
      if (p < 1) this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }

  /** Draws the panel at exit progress `p`, 0 (whole) to 1 (gone). */
  private draw(p: number): void {
    const canvas = this.canvasRef().nativeElement;
    const W = this.host.clientWidth;
    const H = this.host.clientHeight;
    if (!W || !H) return;
    const dpr = Math.max(1, devicePixelRatio || 1);
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    if (p === 0) this.color = getComputedStyle(canvas).color;
    const ctx = canvas.getContext('2d')!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = this.color;
    if (p === 0) return ctx.fillRect(0, 0, W, H);

    const variant = this.variant();
    const s = CELL[variant];
    const cols = Math.ceil(W / s);
    const rows = Math.ceil(H / s);
    const at = this.origin() ?? { x: W / 2, y: H / 2 };
    const radial = DOT_ORDER.radial(Math.floor(at.x / s), Math.floor(at.y / s));
    const spread = 1 - CELL_SHARE;
    ctx.beginPath();
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const px = x * s;
        const py = y * s;
        if (variant === 'dither') {
          const order = (y / Math.max(1, rows - 1)) * 0.62 + (BAYER[(y % 4) * 4 + (x % 4)] / 16) * 0.38;
          if (p < order * 0.96) ctx.rect(px, py, s, s);
          continue;
        }
        const order =
          variant === 'radial'
            ? radial(x, y, cols, rows) * 0.88 + dotHash(x, y) * 0.12
            : ((x + y) / Math.max(1, cols + rows - 2)) * 0.9 + dotHash(x, y) * 0.1;
        const q = Math.min(1, Math.max(0, (p - order * spread) / CELL_SHARE));
        if (q >= 1) continue;
        if (q <= 0) {
          ctx.rect(px, py, s, s);
          continue;
        }
        if (variant === 'radial') {
          const k = 1 - easeOut(q);
          ctx.rect(px + (s * (1 - k)) / 2, py + (s * (1 - k)) / 2, s * k, s * k);
        } else {
          // Round into a dot over the first half, then shrink it away.
          const round = Math.min(1, q * 2);
          const k = q < 0.5 ? 1 - q * 0.3 : 0.85 * (1 - easeOut((q - 0.5) * 2));
          const size = s * k;
          const off = (s - size) / 2;
          ctx.roundRect(px + off, py + off, size, size, (size / 2) * round);
        }
      }
    }
    ctx.fill();
  }
}
