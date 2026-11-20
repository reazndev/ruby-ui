import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { RU_DURATION, RuMotion } from '../foundations/motion/motion';
import { motionBlur } from '../foundations/motion/effects';
import { RuShape } from '../foundations/shape';
import { RuButton } from '../actions/button';
import { RuIcon, ruCircleAlert, ruInbox } from '../icons';
import { RuEmptyState } from '../feedback/empty-state';
import { ChartRect, RuChartBase, chartColor } from './chart';
import { linePath } from './paths';
import { textWidth } from './scale';

let uid = 0;

/** Skeleton heights (share of the plot) for loading placeholders. */
const WAVE = [0.42, 0.58, 0.47, 0.7, 0.55, 0.78, 0.64];

/**
 * The parts every chart shares, around the marks the chart projects (`<svg:g ruChartMarks>`):
 * legend, axes and hairline rows, crosshair and band, the tooltip, keyboard and pointer focus,
 * loading, empty and error states, and the visually hidden summary and data table. Used inside
 * the chart components; it reads them through `RuChartBase`.
 */
@Component({
  selector: 'ru-chart-frame',
  imports: [RuShape, RuButton, RuIcon, RuEmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-chart-frame',
    '[attr.data-legend]': 'chart.legendPlace',
    '[attr.data-mini]': 'chart.mini() || null',
    '[attr.data-ru-open]': 'tip() ? "" : null',
  },
  template: `
    @if (chart.legend().length && !cover()) {
      <div class="ru-chart-legend" role="group" aria-label="Series">
        @for (item of chart.legend(); track item.name) {
          <button
            ruButton
            variant="ghost"
            size="sm"
            class="ru-chart-legend-item"
            [attr.aria-pressed]="!item.hidden"
            [attr.data-off]="item.hidden || null"
            (click)="chart.toggle(item.name)"
          >
            <span class="ru-chart-key" [attr.data-key]="chart.key" [style.--c]="color(item.slot)"></span>
            <span class="ru-chart-legend-name">{{ item.name }}</span>
            @if (item.value) {
              <span class="ru-chart-legend-value">{{ item.value }}</span>
            }
          </button>
        }
      </div>
    }
    <div
      #body
      class="ru-chart-body"
      role="img"
      [attr.data-status]="status()"
      [attr.tabindex]="interactive() ? 0 : null"
      [attr.aria-label]="chart.ariaLabel() ?? chart.kind"
      [attr.aria-describedby]="srId"
      (pointermove)="point($event)"
      (pointerdown)="point($event)"
      (pointerleave)="leave()"
      (focus)="focus()"
      (blur)="blur()"
      (keydown)="key($event)"
    >
      <svg class="ru-chart-svg" [attr.width]="size().w" [attr.height]="size().h" aria-hidden="true" focusable="false">
        @if (!chart.mini()) {
          <g class="ru-chart-grid">
            @for (t of valueTicks(); track t.label) {
              @if (chart.horizontal()) {
                <line [attr.x1]="t.pos" [attr.x2]="t.pos" [attr.y1]="plot().y" [attr.y2]="plot().y + plot().h" />
                <text [attr.x]="t.pos" [attr.y]="plot().y + plot().h + 17" text-anchor="middle">{{ t.label }}</text>
              } @else {
                <line [attr.x1]="plot().x" [attr.x2]="plot().x + plot().w" [attr.y1]="t.pos" [attr.y2]="t.pos" />
                <text [attr.x]="plot().x - 10" [attr.y]="t.pos" dy=".34em" text-anchor="end">{{ t.label }}</text>
              }
            }
            @for (t of chart.categoryTicks(); track $index) {
              @if (chart.horizontal()) {
                <text class="ru-chart-cat" [attr.x]="plot().x - 12" [attr.y]="t.pos" dy=".34em" text-anchor="end">{{ t.label }}</text>
              } @else {
                <text [attr.x]="t.pos" [attr.y]="plot().y + plot().h + 17" [attr.text-anchor]="t.anchor">{{ t.label }}</text>
              }
            }
          </g>
        }
        @if (chart.band(); as b) {
          <rect class="ru-chart-band" [attr.x]="b.x" [attr.y]="b.y" [attr.width]="b.w" [attr.height]="b.h" rx="8" />
        }
        <ng-content select="[ruChartMarks]" />
        @if (chart.hover === 'x' && anchor(); as a) {
          <line class="ru-chart-cross" [attr.x1]="a[0]" [attr.x2]="a[0]" [attr.y1]="plot().y" [attr.y2]="plot().y + plot().h" />
        }
        @for (d of chart.cursor(); track $index) {
          <circle class="ru-chart-cursor" [attr.cx]="d.x" [attr.cy]="d.y" r="4" [style.--c]="color(d.slot)" />
        }
      </svg>
      <ng-content select="[ruChartOverlay]" />

      @if (tip(); as t) {
        <div #tipEl class="ru-chart-tip" [class.flip]="t.flip" [style.transform]="'translate(' + t.x + 'px, ' + t.y + 'px)'" aria-hidden="true">
          <div class="ru-chart-tip-surface" ruShape>
            <div class="ru-chart-tip-title">{{ t.title }}</div>
            @for (r of t.rows; track r.name) {
              <div class="ru-chart-tip-row">
                <span class="ru-chart-tip-key" [style.--c]="color(r.slot)"></span>
                <b>{{ r.value }}</b>
                <span>{{ r.name }}</span>
              </div>
            }
          </div>
        </div>
      }

      @if (cover()) {
        <div class="ru-chart-state">
          <svg class="ru-chart-skeleton" [attr.width]="size().w" [attr.height]="size().h" aria-hidden="true" focusable="false">
            @for (y of rows(); track $index) {
              <line [attr.x1]="ghost().x" [attr.x2]="ghost().x + ghost().w" [attr.y1]="y" [attr.y2]="y" />
            }
            @if (status() === 'loading') {
              @switch (chart.skeleton) {
                @case ('line') {
                  <path class="ru-chart-ghost-line" [attr.d]="ghostWave()" />
                }
                @case ('bars') {
                  @for (b of ghostBars(); track $index) {
                    <rect class="ru-chart-ghost-fill" [attr.x]="b.x" [attr.y]="b.y" [attr.width]="b.w" [attr.height]="b.h" rx="4" />
                  }
                }
                @case ('ring') {
                  <circle class="ru-chart-ghost-ring" [attr.cx]="size().w / 2" [attr.cy]="size().h / 2" [attr.r]="ghostRing()" />
                }
              }
            }
          </svg>
          @if (status() === 'empty' || status() === 'error') {
            @if (chart.mini()) {
              @if (status() === 'error') {
                <ru-icon class="ru-chart-mini-alert" [icon]="icons.alert" />
              }
            } @else if (status() === 'empty') {
              <ru-empty-state class="ru-chart-message" variant="row" [icon]="icons.empty" text="No data" />
            } @else {
              <ru-empty-state class="ru-chart-message" data-error variant="row" [icon]="icons.alert" text="Couldn't load data"><ng-content /></ru-empty-state>
            }
          }
        </div>
      }
    </div>
    <div class="ru-chart-sr" [id]="srId">
      <p>{{ chart.summary() }}</p>
      @if (!chart.empty()) {
        <table>
          <thead>
            <tr>
              @for (h of chart.table().head; track $index) {
                <th scope="col">{{ h }}</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of chart.table().rows; track $index) {
              <tr>
                @for (cell of row; track $index) {
                  @if ($first) {
                    <th scope="row">{{ cell }}</th>
                  } @else {
                    <td>{{ cell }}</td>
                  }
                }
              </tr>
            }
          </tbody>
        </table>
      }
    </div>
    <span class="ru-chart-sr" aria-live="polite">{{ announcement() }}</span>
  `,
  styleUrl: './charts.scss',
})
export class RuChartFrame {
  protected readonly chart = inject(RuChartBase);
  protected readonly color = chartColor;
  protected readonly icons = { alert: ruCircleAlert, empty: ruInbox };
  protected readonly srId = `ru-chart-sr-${++uid}`;
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private readonly tipEl = viewChild<ElementRef<HTMLElement>>('tipEl');
  private readonly focused = signal(false);
  /** The tooltip's measured width, so it flips before it would leave the chart. */
  private readonly tipWidth = signal(0);

  protected readonly size = this.chart.size;
  protected readonly plot = this.chart.plot;

  /** What the body shows: the data, a skeleton, the last render dimmed, or a message. */
  protected readonly status = computed(() => {
    const state = this.chart.state();
    const empty = this.chart.empty();
    if (state === 'loading') return empty ? 'loading' : 'busy';
    if (state === 'ready' && empty) return 'empty';
    return state;
  });
  protected readonly cover = computed(() => ['loading', 'empty', 'error'].includes(this.status()));
  protected readonly interactive = computed(() => !this.cover());

  /** Ticks inside the plot (during a morph some slide out of it). */
  protected readonly valueTicks = computed(() => {
    const p = this.plot();
    const [lo, hi] = this.chart.horizontal() ? [p.x, p.x + p.w] : [p.y, p.y + p.h];
    return this.chart.valueTicks().filter((t) => t.pos >= lo - 1 && t.pos <= hi + 1);
  });

  protected readonly anchor = computed(() => {
    const i = this.chart.active();
    return i === null || this.cover() ? null : (this.chart.anchors()[i] ?? null);
  });

  protected readonly tip = computed(() => {
    const a = this.anchor();
    const i = this.chart.active();
    if (!a || i === null || this.chart.hover === 'none') return null;
    const { title, rows } = this.chart.tip(i);
    const { w, h } = this.size();
    const width = Math.max(this.tipWidth(), 28 + Math.max(textWidth(title, 12), ...rows.map((r) => textWidth(`${r.value} ${r.name}`, 12) + 18)));
    const height = 26 + rows.length * 18;
    const flip = a[0] + 14 + width > w && a[0] - 14 - width >= 0;
    const y = Math.min(Math.max(a[1], height / 2 + 2), h - height / 2 - 2);
    return { title, rows, flip, x: a[0], y };
  });

  protected readonly announcement = computed(() => {
    const i = this.chart.active();
    if (i === null || !this.focused()) return '';
    const { title, rows } = this.chart.tip(i);
    return `${title}: ${rows.map((r) => `${r.name} ${r.value}`).join(', ')}`;
  });

  // Loading and empty placeholders: the frame of a chart without its data.
  protected readonly ghost = computed<ChartRect>(() => {
    const { w, h } = this.size();
    const [x, y, dw, dh] = this.chart.mini() ? [2, 4, 4, 8] : [8, 12, 16, 36];
    return { x, y, w: Math.max(0, w - dw), h: Math.max(0, h - dh) };
  });
  protected readonly rows = computed(() => {
    if (this.chart.mini() || this.chart.skeleton === 'ring') return [];
    const g = this.ghost();
    return [0, 1, 2, 3].map((k) => g.y + (g.h * k) / 3);
  });
  protected readonly ghostWave = computed(() => {
    const g = this.ghost();
    return linePath(
      WAVE.map((v, i) => [g.x + (i / (WAVE.length - 1)) * g.w, g.y + g.h * (1 - v)] as const),
      'smooth',
    );
  });
  protected readonly ghostBars = computed(() => {
    const g = this.ghost();
    const slot = g.w / WAVE.length;
    const bw = Math.min(24, slot * 0.6);
    return WAVE.map((v, i) => ({ x: g.x + i * slot + (slot - bw) / 2, y: g.y + g.h * (1 - v), w: bw, h: g.h * v }));
  });
  protected readonly ghostRing = computed(() => Math.max(0, Math.min(this.size().w, this.size().h) / 2 - 16));

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    const motion = inject(RuMotion);

    afterNextRender(() => {
      const body = this.body().nativeElement;
      const ro = new ResizeObserver(([entry]) => {
        const { width, height } = entry.contentRect;
        this.size.set({ w: Math.round(width), h: Math.round(height) });
      });
      ro.observe(body);
      const smooth = parseFloat(getComputedStyle(body).getPropertyValue('--smooth'));
      if (Number.isFinite(smooth)) this.chart.smooth.set(smooth);
      destroy.onDestroy(() => ro.disconnect());

      if (motion.instant() || typeof IntersectionObserver === 'undefined') {
        this.chart.seen.set(true);
        return;
      }
      const io = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          io.disconnect();
          this.chart.seen.set(true);
        },
        { threshold: 0.2 },
      );
      io.observe(host);
      destroy.onDestroy(() => io.disconnect());
    });

    afterRenderEffect(() => {
      this.tip();
      const surface = this.tipEl()?.nativeElement.firstElementChild as HTMLElement | null | undefined;
      if (surface && surface.offsetWidth !== this.tipWidth()) this.tipWidth.set(surface.offsetWidth);
    });

    // Motion blur on the tooltip when it jumps between points.
    let lastX: number | null = null;
    effect(() => {
      const t = this.tip();
      const el = this.tipEl()?.nativeElement;
      untracked(() => {
        if (t && el && lastX !== null && Math.abs(t.x - lastX) > 12 && !motion.instant()) {
          motionBlur(el, motion.ms(RU_DURATION.move), Math.min(1.2, Math.abs(t.x - lastX) / 40), 'x');
        }
        lastX = t?.x ?? null;
      });
    });
  }

  protected point(e: PointerEvent): void {
    if (!this.interactive()) return;
    const r = this.body().nativeElement.getBoundingClientRect();
    this.chart.active.set(this.chart.pick(e.clientX - r.left, e.clientY - r.top));
  }

  protected leave(): void {
    if (!this.focused()) this.chart.active.set(null);
  }

  protected focus(): void {
    this.focused.set(true);
    if (this.chart.active() === null && this.chart.anchors().length) this.chart.active.set(0);
  }

  protected blur(): void {
    this.focused.set(false);
    this.chart.active.set(null);
  }

  protected key(e: KeyboardEvent): void {
    const n = this.chart.anchors().length;
    if (!n) return;
    const i = this.chart.active() ?? -1;
    const next: Record<string, number> = {
      ArrowRight: Math.min(n - 1, i + 1),
      ArrowDown: Math.min(n - 1, i + 1),
      ArrowLeft: Math.max(0, i - 1),
      ArrowUp: Math.max(0, i - 1),
      Home: 0,
      End: n - 1,
    };
    if (e.key === 'Escape') {
      this.chart.active.set(null);
      return;
    }
    if (!(e.key in next)) return;
    e.preventDefault();
    this.chart.active.set(next[e.key]);
  }
}
