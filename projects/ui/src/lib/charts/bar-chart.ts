import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  ViewEncapsulation,
} from '@angular/core';

import { chartColor, type ChartRect, RubyCartesianChart, RubyChartBase } from './chart';
import { RubyChartFrame } from './frame';
import { barPath, type ChartPoint } from './paths';
import { textWidth } from './scale';
import { RubyAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';

export type RubyBarOrientation = 'vertical' | 'horizontal';
export type RubyBarLayout = 'grouped' | 'stacked';

const GAP = 2;

// Leave a surface gap at the start of each stacked segment after the first.
function withGap(box: ChartRect, horizontal: boolean, run: number, value: number): ChartRect {
  if (!(run > 0 && value > 0)) {
    return box;
  }
  return horizontal
    ? { ...box, x: box.x + GAP, w: Math.max(0, box.w - GAP) }
    : { ...box, h: Math.max(0, box.h - GAP) };
}

/**
 * A bar chart: columns or horizontal bars, several series grouped side by side or stacked.
 * Every bar is a quiet gray except the hovered (or `focus`) category, which takes its colors and
 * its value; horizontal bars show every value. Bars grow from the baseline in sequence on first view
 * and morph when the data changes. Hover or arrow keys move the focus to the nearest category.
 *
 *   <ruby-bar-chart [labels]="weekdays" [series]="[{ name: 'Sessions', values: sessions }]" aria-label="Sessions per weekday" />
 */
@Component({
  selector: 'ruby-bar-chart',
  imports: [RubyChartFrame, RubyAutoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: RubyChartBase, useExisting: forwardRef(() => RubyBarChart) }],
  host: {
    class: 'ruby-chart',
    '[attr.data-orientation]': 'orientation()',
    '[attr.data-mini]': 'mini() || null',
  },
  template: `
    <ruby-chart-frame [rubySkeleton]="bones()">
      <svg:g
        rubyChartMarks
        class="ruby-chart-marks"
      >
        @for (b of geometry().bars; track b.key) {
          <svg:path
            class="ruby-chart-bar"
            [attr.d]="b.d"
            [attr.data-muted]="b.muted || null"
            [attr.fill]="b.muted ? null : color(b.slot)"
          />
        }
        @for (l of geometry().labels; track $index) {
          <svg:text
            class="ruby-chart-value"
            [attr.x]="l.x"
            [attr.y]="l.y"
            [attr.text-anchor]="l.anchor"
            dy=".34em"
          >
            {{ l.text }}
          </svg:text>
        }
      </svg:g>
      <ng-content />
    </ruby-chart-frame>
  `,
})
export class RubyBarChart extends RubyCartesianChart {
  readonly orientation = input<RubyBarOrientation>('vertical');
  readonly layout = input<RubyBarLayout>('grouped');

  get kind(): string {
    return this.t.barChart;
  }
  readonly key = 'box';
  readonly hover = 'band';
  protected readonly grow = true;
  protected readonly banded = true;
  readonly stacked = computed(() => this.layout() === 'stacked' && this.series().length > 1);
  override readonly horizontal = computed(() => this.orientation() === 'horizontal');
  protected readonly color = chartColor;

  /**
   * The category that carries color and its value while nothing is hovered or selected. By default
   * the last column (the latest on a time axis) or, on horizontal ranked bars, the largest.
   */
  readonly focus = input<number>();

  private readonly restIndex = computed(() => {
    const focus = this.selected() ?? this.focus();
    if (focus !== undefined) {
      return focus;
    }
    if (!this.horizontal()) {
      return this.labels().length - 1;
    }
    const vis = this.visible();
    const totals = this.labels().map((_, i) =>
      this.target().reduce((n, row, k) => n + (vis[k] ? row[i] : 0), 0),
    );
    return totals.indexOf(totals.reduce((max, v) => Math.max(max, v), -Infinity));
  });

  /** The category whose bars carry color and a value: the hovered one, else the resting focus. */
  private readonly focusIndex = computed(() => this.active() ?? this.restIndex());

  /** Values at the bar ends: on horizontal single or stacked bars, and on the focused column. */
  private readonly labelled = computed(
    () => !this.mini() && (this.series().length === 1 || this.stacked()),
  );

  /** Thickness of one bar. */
  private readonly thickness = computed(() => {
    const bw = this.bandwidth();
    if (this.mini()) {
      return bw * 0.62;
    }
    const n = this.stacked() ? 1 : Math.max(1, this.series().length);
    const fit = (bw * 0.72 - (n - 1) * GAP) / n;
    return Math.max(1, Math.min(24, fit));
  });

  protected readonly geometry = computed(() => {
    const { values, lo, hi } = this.frame();
    const scale = this.valueScale();
    const pos = this.positions();
    const horiz = this.horizontal();
    const t = this.thickness();
    const smooth = this.smooth();
    const fmt = this.fmt();
    const stacked = this.stacked();
    const n = stacked ? 1 : values.length;
    const r = this.mini() ? Math.min(2, t / 2) : 4;
    const zero = scale(Math.max(lo, Math.min(0, hi)));
    const focus = this.focusIndex();
    const slots = this.slots();

    // A bar from value a to value b at offset `off` from the category centre.
    const rect = (c: number, off: number, a: number, b: number): ChartRect => {
      const [p0, p1] = [scale(a), scale(b)];
      return horiz
        ? { x: Math.min(p0, p1), y: c + off - t / 2, w: Math.abs(p1 - p0), h: t }
        : { x: c + off - t / 2, y: Math.min(p0, p1), w: t, h: Math.abs(p1 - p0) };
    };
    const end = (v: number) => {
      if (horiz) {
        if (v >= 0) {
          return 'right';
        }
        return 'left';
      }
      if (v >= 0) {
        return 'top';
      }
      return 'bottom';
    };

    const bars: Array<{ key: string; d: string; slot: number; muted: boolean }> = [];
    const labels: Array<{ x: number; y: number; text: string; anchor: string }> = [];
    const anchors: ChartPoint[] = [];

    pos.forEach((c, i) => {
      const muted = !stacked && i !== focus;
      let run = 0;
      let reach = zero;
      const top = values.reduce((last, row, k) => ((row[i] ?? 0) > 0.0001 ? k : last), -1);
      values.forEach((row, k) => {
        const v = row[i] ?? 0;
        const off = stacked ? 0 : (k - (n - 1) / 2) * (t + GAP);
        let box = rect(c, off, stacked ? run : 0, stacked ? run + Math.max(0, v) : v);
        if (stacked) {
          box = withGap(box, horiz, run, v);
          run += Math.max(0, v);
        }
        const isEnd = !stacked || k === top;
        const shape = isEnd ? end(v) : 'none';
        // A stacked segment thinner than its gap reads as a stray line, so it is left out.
        const thin = stacked && (horiz ? box.w : box.h) < GAP;
        bars.push({
          key: `${k}-${i}`,
          d: thin ? '' : barPath(box.x, box.y, box.w, box.h, shape, r, smooth),
          slot: slots[k],
          muted,
        });
        reach = horiz ? Math.max(reach, box.x + box.w) : Math.min(reach, box.y);
      });

      const total = this.target().reduce((sum, row) => sum + row[i], 0);
      const showLabel =
        this.labelled() &&
        (horiz || i === focus) &&
        this.series().some((s, k) => this.visible()[k] && Number.isFinite(s.values[i]));
      if (showLabel) {
        labels.push(
          horiz
            ? { x: reach + 8, y: c, text: fmt(total), anchor: 'start' }
            : { x: c, y: reach - 12, text: fmt(total), anchor: 'middle' },
        );
      }
      const group = stacked ? t : n * t + (n - 1) * GAP;
      const tip = horiz && showLabel ? reach + 8 + textWidth(fmt(total)) : reach;
      anchors.push(horiz ? [tip, c] : [c + group / 2, reach]);
    });
    return { bars, labels, anchors };
  });

  override readonly anchors = computed(() => this.geometry().anchors);

  override readonly band = computed<ChartRect | null>(() => {
    const i = this.active();
    if (i === null || this.mini()) {
      return null;
    }
    const c = this.positions()[i];
    const bw = this.bandwidth();
    const p = this.plot();
    const pad = Math.min(4, bw * 0.08);
    return this.horizontal()
      ? { x: p.x - 6, y: c - bw / 2 + pad, w: p.w + 12, h: bw - 2 * pad }
      : { x: c - bw / 2 + pad, y: p.y - 6, w: bw - 2 * pad, h: p.h + 12 };
  });

  protected override endRoom(): number {
    if (!this.horizontal() || !this.labelled()) {
      return 0;
    }
    const fmt = this.fmt();
    const totals = this.labels().map((_, i) => this.target().reduce((n, row) => n + row[i], 0));
    return 8 + totals.reduce((max, t) => Math.max(max, textWidth(fmt(t))), 0);
  }
}
