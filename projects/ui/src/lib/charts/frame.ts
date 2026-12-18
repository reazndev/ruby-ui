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
  linkedSignal,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { motionBlur } from '../foundations/motion/effects';
import { RubyShape } from '../foundations/shape';
import { RubyButton } from '../actions/button';
import { RubyIcon, rubyCircleAlert, rubyInbox } from '../icons';
import { RubyEmptyState } from '../feedback/empty-state';
import { ChartLegendItem, ChartRect, RubyChartBase, chartColor } from './chart';
import { textWidth } from './scale';
import { RubyMeasure, rubySizes } from '../foundations/layout/sizes';
import { injectRubyLabels } from '../services/labels';

let uid = 0;

/** Air between the anchor and the tooltip, in px (the `translate` in charts.scss). */
const TIP_GAP = 14;

/**
 * The parts every chart shares, around the marks the chart projects (`<svg:g rubyChartMarks>`):
 * legend, axes and hairline rows, crosshair and band, the tooltip, keyboard and pointer focus,
 * loading, empty and error states, and the visually hidden summary and data table. Used inside
 * the chart components; it reads them through `RubyChartBase`.
 */
@Component({
  selector: 'ruby-chart-frame',
  imports: [NgTemplateOutlet, RubyShape, RubyButton, RubyIcon, RubyEmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-chart-frame',
    '[attr.data-legend]': 'chart.legendPlace',
    '[attr.data-mini]': 'chart.mini() || null',
    '[attr.data-ruby-open]': 'tip() ? "" : null',
  },
  template: `
    @if (legendRows().length) {
      <div
        class="ruby-chart-legend"
        [style.visibility]="message() ? 'hidden' : null"
        role="group"
        [attr.aria-label]="labels.chartSeries">
        @for (item of legendRows(); track $index) {
          <button
            rubyButton
            variant="ghost"
            size="sm"
            class="ruby-chart-legend-item"
            [attr.aria-pressed]="!item.hidden"
            [attr.data-off]="item.hidden || null"
            (click)="chart.toggle(item.name)"
          >
            <span class="ruby-chart-key" [attr.data-key]="chart.key" [style.--c]="color(item.slot)"></span>
            @if (chart.legendTemplate(); as legend) {
              <ng-container [ngTemplateOutlet]="legend.template" [ngTemplateOutletContext]="{ $implicit: item }" />
            } @else {
              <span class="ruby-chart-legend-name">{{ item.name }}</span>
              @if (item.value) {
                <span class="ruby-chart-legend-value">{{ item.value }}</span>
              }
            }
          </button>
        }
      </div>
    }
    <div
      #body
      class="ruby-chart-body"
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
      <svg
        class="ruby-chart-svg"
        [attr.width]="size().w"
        [attr.height]="size().h"
        aria-hidden="true"
        focusable="false">
        @if (!chart.mini()) {
          <g class="ruby-chart-grid">
            @for (t of valueTicks(); track t.value) {
              @if (chart.horizontal()) {
                <line
                  [attr.x1]="t.pos"
                  [attr.x2]="t.pos"
                  [attr.y1]="plot().y"
                  [attr.y2]="plot().y + plot().h" />
                <text [attr.x]="t.pos" [attr.y]="plot().y + plot().h + 17" text-anchor="middle">{{ t.label }}</text>
              } @else {
                <line
                  [attr.x1]="plot().x"
                  [attr.x2]="plot().x + plot().w"
                  [attr.y1]="t.pos"
                  [attr.y2]="t.pos" />
                <text
                  [attr.x]="plot().x - 10"
                  [attr.y]="t.pos"
                  dy=".34em"
                  text-anchor="end">{{ t.label }}</text>
              }
            }
            @for (t of chart.categoryTicks(); track $index) {
              @if (chart.horizontal()) {
                <text
                  class="ruby-chart-cat"
                  [attr.x]="plot().x - 12"
                  [attr.y]="t.pos"
                  dy=".34em"
                  text-anchor="end">{{ t.label }}</text>
              } @else {
                <text [attr.x]="t.pos" [attr.y]="plot().y + plot().h + 17" [attr.text-anchor]="t.anchor">{{ t.label }}</text>
              }
            }
          </g>
        }
        @if (chart.band(); as b) {
          <rect
            class="ruby-chart-band"
            [attr.x]="b.x"
            [attr.y]="b.y"
            [attr.width]="b.w"
            [attr.height]="b.h"
            rx="8" />
        }
        <ng-content select="[rubyChartMarks]" />
        @if (chart.hover === 'x' && anchor(); as a) {
          <line
            class="ruby-chart-cross"
            x1="0"
            x2="0"
            [attr.y1]="plot().y"
            [attr.y2]="plot().y + plot().h"
            [style.translate]="a[0] + 'px 0'" />
        }
        @for (d of chart.cursor(); track $index) {
          <circle
            class="ruby-chart-cursor"
            r="4"
            [style.translate]="d.x + 'px ' + d.y + 'px'"
            [style.--c]="color(d.slot)" />
        }
      </svg>
      <ng-content select="[rubyChartOverlay]" />

      @if (tip(); as t) {
        <div
          #tipEl
          class="ruby-chart-tip"
          [class.flip]="t.flip"
          [style.transform]="'translate(' + t.x + 'px, ' + t.y + 'px)'"
          [style.--tip-nudge.px]="t.nudge"
          aria-hidden="true"
        >
          <div class="ruby-chart-tip-surface" rubyShape>
            @if (chart.tipTemplate(); as tip) {
              <ng-container [ngTemplateOutlet]="tip.template" [ngTemplateOutletContext]="{ $implicit: t }" />
            } @else {
              <div class="ruby-chart-tip-title">{{ t.title }}</div>
              @for (r of t.rows; track $index) {
                <div class="ruby-chart-tip-row">
                  <span class="ruby-chart-tip-key" [style.--c]="color(r.slot)"></span>
                  <b>{{ r.value }}</b>
                  <span>{{ r.name }}</span>
                </div>
              }
            }
          </div>
        </div>
      }

      @if (message()) {
        <div class="ruby-chart-state">
          <svg
            class="ruby-chart-rows"
            [attr.width]="size().w"
            [attr.height]="size().h"
            aria-hidden="true"
            focusable="false">
            @for (y of rows(); track $index) {
              <line
                [attr.x1]="empty().x"
                [attr.x2]="empty().x + empty().w"
                [attr.y1]="y"
                [attr.y2]="y" />
            }
          </svg>
          @if (chart.mini()) {
            @if (status() === 'error') {
              <ruby-icon class="ruby-chart-mini-alert" [icon]="icons.alert" />
            }
          } @else if (status() === 'empty') {
            <ruby-empty-state
              class="ruby-chart-message"
              [variant]="size().w < 300 ? 'badge' : 'row'"
              [icon]="icons.empty"
              [text]="labels.chartNoData" />
          } @else {
            <ruby-empty-state
              class="ruby-chart-message"
              data-error
              [variant]="size().w < 300 ? 'badge' : 'row'"
              [icon]="icons.alert"
              [text]="labels.chartLoadError"><ng-content /></ruby-empty-state>
          }
        </div>
      }
    </div>
    <div class="ruby-chart-sr" [id]="srId">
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
    <span class="ruby-chart-sr" aria-live="polite">{{ announcement() }}</span>
  `,
  styleUrl: './charts.scss',
})
export class RubyChartFrame {
  protected readonly labels = injectRubyLabels();
  protected readonly chart = inject(RubyChartBase);
  protected readonly color = chartColor;
  protected readonly icons = { alert: rubyCircleAlert, empty: rubyInbox };
  protected readonly srId = `ruby-chart-sr-${++uid}`;
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private readonly tipEl = viewChild<ElementRef<HTMLElement>>('tipEl');
  private readonly focused = signal(false);
  /** The tooltip's measured size, so it flips or slides before it would leave the chart. */
  private readonly tipSize = signal<{ w: number; h: number } | null>(null);

  protected readonly size = this.chart.size;
  protected readonly plot = this.chart.plot;

  /**
   * What the body shows: the data, the auto skeleton (the chart that hosts the frame binds
   * `rubySkeleton` to `chart.bones()`), the last render dimmed, or a message.
   */
  protected readonly status = computed(() => {
    const state = this.chart.state();
    const empty = this.chart.empty();
    if (state === 'loading') return empty ? 'loading' : 'busy';
    if (state === 'ready' && empty) return 'empty';
    return state;
  });
  protected readonly message = computed(() => this.status() === 'empty' || this.status() === 'error');
  // Keep the last legend's wrapping and height if a request clears the series.
  protected readonly legendRows = linkedSignal<readonly ChartLegendItem[], readonly ChartLegendItem[]>({
    source: this.chart.legendItems,
    computation: (items, previous) =>
      !items.length && this.message() && !this.chart.mini() && this.chart.legend() === 'auto' ? previous?.value ?? items : items,
  });
  protected readonly cover = computed(() => this.message() || this.status() === 'loading');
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
    const measured = this.tipSize();
    const width = measured?.w ?? 28 + rows.reduce((max, r) => Math.max(max, textWidth(`${r.value} ${r.name}`, 12) + 18), textWidth(title, 12));
    const height = measured?.h ?? 35 + rows.length * 20;
    if (height + 4 > h || width > w) {
      return { title, rows, flip: false, nudge: -TIP_GAP - width / 2, x: w / 2, y: -TIP_GAP - height / 2 };
    }
    const right = a[0] + TIP_GAP + width;
    const flip = right > w && a[0] - TIP_GAP - width >= 0;
    // Too wide for either side (a narrow chart): it slides back in from the right edge.
    const nudge = flip ? 0 : Math.min(0, w - 2 - right);
    const y = Math.min(Math.max(a[1], height / 2 + 2), h - height / 2 - 2);
    return { title, rows, flip, nudge, x: a[0], y };
  });

  protected readonly announcement = computed(() => {
    const i = this.chart.active();
    if (i === null || !this.focused()) return '';
    const { title, rows } = this.chart.tip(i);
    return `${title}: ${rows.map((r) => `${r.name} ${r.value}`).join(', ')}`;
  });

  // Behind an empty or error message: the hairline rows of a plot without its data.
  protected readonly empty = computed<ChartRect>(() => {
    const { w, h } = this.size();
    return { x: 8, y: 12, w: Math.max(0, w - 16), h: Math.max(0, h - 36) };
  });
  protected readonly rows = computed(() => {
    if (this.chart.mini() || !this.chart.grid) return [];
    const g = this.empty();
    return [0, 1, 2, 3].map((k) => g.y + (g.h * k) / 3);
  });

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    const motion = inject(RubyMotion);

    afterNextRender(() => {
      const body = this.body().nativeElement;
      const resized: RubyMeasure = ([entry]) => {
        const { width, height } = entry.contentRect;
        this.size.set({ w: Math.round(width), h: Math.round(height) });
      };
      rubySizes.observe(body, resized);
      const smooth = parseFloat(getComputedStyle(body).getPropertyValue('--smooth'));
      if (Number.isFinite(smooth)) this.chart.smooth.set(smooth);
      destroy.onDestroy(() => rubySizes.unobserve(body, resized));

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
      const size = untracked(this.tipSize);
      if (surface && (surface.offsetWidth !== size?.w || surface.offsetHeight !== size?.h)) {
        this.tipSize.set({ w: surface.offsetWidth, h: surface.offsetHeight });
      }
    });

    // Motion blur on the tooltip when it jumps between points.
    let lastX: number | null = null;
    effect(() => {
      const t = this.tip();
      const el = this.tipEl()?.nativeElement;
      untracked(() => {
        if (t && el && lastX !== null && Math.abs(t.x - lastX) > 12 && !motion.instant()) {
          motionBlur(el, motion.ms(RUBY_DURATION.move), Math.min(1.2, Math.abs(t.x - lastX) / 40), 'x');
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
