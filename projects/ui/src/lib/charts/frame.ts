import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  linkedSignal,
  signal,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';

import { chartColor, type ChartLegendItem, type ChartRect, RubyChartBase } from './chart';
import { textWidth } from './scale';
import { RubyButton } from '../actions/button';
import { RubyEmptyState } from '../feedback/empty-state';
import { type RubyMeasure, rubySizes } from '../foundations/layout/sizes';
import { motionBlur } from '../foundations/motion/effects';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { RubyShape } from '../foundations/shape/shape';
import { rubyCircleAlert, RubyIcon, rubyInbox } from '../icons';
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
  templateUrl: './frame.html',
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
  /** Keyboard focus. A press focuses the plot too, but then the pointer picks the point. */
  private readonly focused = signal(false);
  /** A press is under way: the browser focuses the plot between `mousedown` and `click`. */
  protected pressed = false;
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
    if (state === 'loading') {
      return empty ? 'loading' : 'busy';
    }
    if (state === 'ready' && empty) {
      return 'empty';
    }
    return state;
  });
  protected readonly message = computed(
    () => this.status() === 'empty' || this.status() === 'error',
  );
  // Keep the last legend's wrapping and height if a request clears the series.
  protected readonly legendRows = linkedSignal<
    readonly ChartLegendItem[],
    readonly ChartLegendItem[]
  >({
    source: this.chart.legendItems,
    computation: (items, previous) =>
      items.length === 0 && this.message() && !this.chart.mini() && this.chart.legend() === 'auto'
        ? (previous?.value ?? items)
        : items,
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
    if (!a || i === null || this.chart.hover === 'none') {
      return null;
    }
    const { title, rows } = this.chart.tip(i);
    const { w, h } = this.size();
    const measured = this.tipSize();
    const width =
      measured?.w ??
      28 +
        rows.reduce(
          (max, r) => Math.max(max, textWidth(`${r.value} ${r.name}`, 12) + 18),
          textWidth(title, 12),
        );
    const height = measured?.h ?? 35 + rows.length * 20;
    if (height + 4 > h || width > w) {
      return {
        title,
        rows,
        flip: false,
        nudge: -TIP_GAP - width / 2,
        x: w / 2,
        y: -TIP_GAP - height / 2,
      };
    }
    const right = a[0] + TIP_GAP + width;
    const flip = right > w && a[0] - TIP_GAP - width >= 0;
    // Too wide for either side (a narrow chart): it slides back in from the right edge.
    const nudge = flip ? 0 : Math.min(0, w - 2 - right);
    const y = Math.min(Math.max(a[1], height / 2 + 2), h - height / 2 - 2);
    return { title, rows, flip, nudge, x: a[0], y };
  });

  /** What each `rubyChartPoint` template gets, while the chart shows data. */
  protected readonly points = computed(() => {
    if (!this.chart.pointTemplate() || this.cover()) {
      return [];
    }
    const active = this.chart.active();
    const selected = this.chart.selected();
    return this.chart.anchors().map(([x, y], index) => ({
      $implicit: {
        index,
        title: this.chart.tip(index).title,
        x,
        y,
        active: index === active,
        selected: index === selected,
      },
    }));
  });

  protected readonly announcement = computed(() => {
    const i = this.chart.active();
    if (i === null || !this.focused()) {
      return '';
    }
    const { title, rows } = this.chart.tip(i);
    const point = `${title}: ${rows.map((r) => `${r.name} ${r.value}`).join(', ')}`;
    return i === this.chart.selected() ? this.labels.chartSelected(point) : point;
  });

  // Behind an empty or error message: the hairline rows of a plot without its data.
  protected readonly empty = computed<ChartRect>(() => {
    const { w, h } = this.size();
    return { x: 8, y: 12, w: Math.max(0, w - 16), h: Math.max(0, h - 36) };
  });
  protected readonly rows = computed(() => {
    if (this.chart.mini() || !this.chart.grid) {
      return [];
    }
    const g = this.empty();
    return [0, 1, 2, 3].map((k) => g.y + (g.h * k) / 3);
  });

  constructor() {
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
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
      if (Number.isFinite(smooth)) {
        this.chart.smooth.set(smooth);
      }
      destroy.onDestroy(() => rubySizes.unobserve(body, resized));

      if (motion.instant() || typeof IntersectionObserver === 'undefined') {
        this.chart.seen.set(true);
        return;
      }
      const io = new IntersectionObserver(
        (entries) => {
          // A busy page can deliver several crossings at once.
          if (!entries.some((entry) => entry.isIntersecting)) {
            return;
          }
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
      const surface = this.tipEl()?.nativeElement.firstElementChild;
      const size = untracked(this.tipSize);
      if (
        surface instanceof HTMLElement &&
        (!size || surface.offsetWidth !== size.w || surface.offsetHeight !== size.h)
      ) {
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
          motionBlur(
            el,
            motion.ms(RUBY_DURATION.move),
            Math.min(1.2, Math.abs(t.x - lastX) / 40),
            'x',
          );
        }
        lastX = t?.x ?? null;
      });
    });
  }

  protected point(e: PointerEvent): void {
    if (!this.interactive()) {
      return;
    }
    const r = this.body().nativeElement.getBoundingClientRect();
    this.chart.active.set(this.chart.pick(e.clientX - r.left, e.clientY - r.top));
  }

  protected click(e: MouseEvent): void {
    this.pressed = false;
    if (!this.interactive()) {
      return;
    }
    const r = this.body().nativeElement.getBoundingClientRect();
    const i = this.chart.pick(e.clientX - r.left, e.clientY - r.top);
    if (i !== null) {
      // A finger has left the plot by now, which cleared the point it tapped.
      this.chart.active.set(i);
      this.chart.activate(i, 'pointer');
    }
  }

  protected leave(): void {
    if (!this.focused()) {
      this.chart.active.set(null);
    }
  }

  protected focus(): void {
    if (this.pressed) {
      return;
    }
    this.focused.set(true);
    if (this.chart.active() === null && this.chart.anchors().length > 0) {
      this.chart.active.set(0);
    }
  }

  protected blur(): void {
    this.pressed = false;
    this.focused.set(false);
    this.chart.active.set(null);
  }

  protected key(e: KeyboardEvent): void {
    const n = this.chart.anchors().length;
    if (n === 0) {
      return;
    }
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
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (i >= 0) {
        this.chart.activate(i, 'keyboard');
      }
      return;
    }
    if (!(e.key in next)) {
      return;
    }
    e.preventDefault();
    this.focused.set(true);
    this.chart.active.set(next[e.key]);
  }
}
