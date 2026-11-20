import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, forwardRef, input } from '@angular/core';
import { ChartRect, RuCartesianChart, RuChartBase, chartColor } from './chart';
import { RuChartFrame } from './frame';
import { ChartPoint, barPath } from './paths';
import { textWidth } from './scale';

/**
 * - `soft`: bars with a lit gradient cap and 4px G2 corners on the data end.
 * - `track`: capsules in recessed tracks that run the full length of the axis.
 * - `focus`: every bar quiet gray except the hovered (or last) category, which takes its colors and value.
 */
export type RuBarChartLook = 'soft' | 'track' | 'focus';
export type RuBarOrientation = 'vertical' | 'horizontal';
export type RuBarLayout = 'grouped' | 'stacked';

const GAP = 2;
let uid = 0;

/**
 * A bar chart: columns or horizontal bars, several series grouped side by side or stacked.
 * Bars grow from the baseline in sequence on first view and morph when the data changes. Hover
 * or arrow keys highlight the nearest category.
 *
 *   <ru-bar-chart [labels]="weekdays" [series]="[{ name: 'Sessions', values: sessions }]" aria-label="Sessions per weekday" />
 */
@Component({
  selector: 'ru-bar-chart',
  imports: [RuChartFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: RuChartBase, useExisting: forwardRef(() => RuBarChart) }],
  host: {
    class: 'ru-chart',
    '[attr.data-look]': 'look()',
    '[attr.data-orientation]': 'orientation()',
    '[attr.data-mini]': 'mini() || null',
  },
  template: `
    <ru-chart-frame>
      <svg:g ruChartMarks class="ru-chart-marks">
        <svg:defs>
          @for (slot of slots(); track $index) {
            <svg:linearGradient [attr.id]="id + '-cap-' + slot" x1="0" y1="0" x2="0" y2="1">
              <svg:stop offset="0" [style.stop-color]="'color-mix(in oklab, ' + color(slot) + ', #fff 16%)'" />
              <svg:stop offset="1" [style.stop-color]="color(slot)" />
            </svg:linearGradient>
          }
        </svg:defs>
        @for (t of geometry().tracks; track $index) {
          <svg:path class="ru-chart-track" [attr.d]="t" />
        }
        @for (b of geometry().bars; track b.key) {
          <svg:path
            class="ru-chart-bar"
            [attr.d]="b.d"
            [attr.data-muted]="b.muted || null"
            [attr.fill]="b.muted ? null : look() === 'soft' ? 'url(#' + id + '-cap-' + b.slot + ')' : color(b.slot)"
          />
        }
        @for (l of geometry().labels; track $index) {
          <svg:text class="ru-chart-value" [attr.x]="l.x" [attr.y]="l.y" [attr.text-anchor]="l.anchor" dy=".34em">{{ l.text }}</svg:text>
        }
      </svg:g>
      <ng-content />
    </ru-chart-frame>
  `,
})
export class RuBarChart extends RuCartesianChart {
  readonly look = input<RuBarChartLook>('soft');
  readonly orientation = input<RuBarOrientation>('vertical');
  readonly layout = input<RuBarLayout>('grouped');

  readonly kind = 'Bar chart';
  readonly key = 'box';
  readonly hover = 'band';
  readonly skeleton = 'bars';
  protected readonly grow = true;
  protected readonly banded = true;
  readonly stacked = computed(() => this.layout() === 'stacked' && this.series().length > 1);
  override readonly horizontal = computed(() => this.orientation() === 'horizontal');
  protected readonly color = chartColor;
  protected readonly id = `ru-bar-${++uid}`;

  /** The category whose bars carry color and a value in the focus look: the hovered one, else the last. */
  private readonly focusIndex = computed(() => this.active() ?? this.labels().length - 1);

  /** Values at the bar ends: on horizontal single or stacked bars, and on the focused column. */
  private readonly labelled = computed(() => !this.mini() && (this.series().length === 1 || this.stacked()));

  protected override endRoom(): number {
    if (!this.horizontal() || !this.labelled()) return 0;
    const fmt = this.fmt();
    const totals = this.labels().map((_, i) => this.series().reduce((n, s) => n + (s.values[i] ?? 0), 0));
    return 8 + Math.max(0, ...totals.map((t) => textWidth(fmt(t))));
  }

  /** Thickness of one bar. */
  private readonly thickness = computed(() => {
    const bw = this.bandwidth();
    if (this.mini()) return bw * 0.62;
    const n = this.stacked() ? 1 : Math.max(1, this.series().length);
    const fit = (bw * 0.72 - (n - 1) * GAP) / n;
    return Math.max(1, Math.min(this.look() === 'track' ? 12 : 24, fit));
  });

  protected readonly geometry = computed(() => {
    const { values, lo, hi } = this.frame();
    const scale = this.valueScale();
    const pos = this.positions();
    const horiz = this.horizontal();
    const t = this.thickness();
    const look = this.look();
    const smooth = this.smooth();
    const fmt = this.fmt();
    const stacked = this.stacked();
    const n = stacked ? 1 : values.length;
    const r = look === 'track' ? t / 2 : this.mini() ? Math.min(2, t / 2) : 4;
    const zero = scale(Math.max(lo, Math.min(0, hi)));
    const far = scale(hi);
    const focus = look === 'focus' ? this.focusIndex() : -1;
    const slots = this.slots();

    // A bar from value a to value b at offset `off` from the category centre.
    const rect = (c: number, off: number, a: number, b: number): ChartRect => {
      const [p0, p1] = [scale(a), scale(b)];
      return horiz
        ? { x: Math.min(p0, p1), y: c + off - t / 2, w: Math.abs(p1 - p0), h: t }
        : { x: c + off - t / 2, y: Math.min(p0, p1), w: t, h: Math.abs(p1 - p0) };
    };
    const end = (v: number) => (horiz ? (v >= 0 ? 'right' : 'left') : v >= 0 ? 'top' : 'bottom');

    const bars: { key: string; d: string; slot: number; muted: boolean }[] = [];
    const tracks: string[] = [];
    const labels: { x: number; y: number; text: string; anchor: string }[] = [];
    const anchors: ChartPoint[] = [];

    pos.forEach((c, i) => {
      const muted = focus >= 0 && i !== focus;
      let run = 0;
      let reach = zero;
      const top = values.reduce((last, row, k) => ((row[i] ?? 0) > 0.0001 ? k : last), -1);
      values.forEach((row, k) => {
        const v = row[i] ?? 0;
        const off = stacked ? 0 : (k - (n - 1) / 2) * (t + GAP);
        if (look === 'track' && (!stacked || k === 0)) {
          const tr = horiz ? { x: zero, y: c + off - t / 2, w: far - zero, h: t } : { x: c + off - t / 2, y: far, w: t, h: zero - far };
          tracks.push(barPath(tr.x, tr.y, tr.w, tr.h, 'both', t / 2, smooth));
        }
        let box = rect(c, off, stacked ? run : 0, stacked ? run + Math.max(0, v) : v);
        if (stacked) {
          // A 2px surface gap between segments: each segment above the first gives up its start.
          if (run > 0 && v > 0) box = horiz ? { ...box, x: box.x + GAP, w: Math.max(0, box.w - GAP) } : { ...box, h: Math.max(0, box.h - GAP) };
          run += Math.max(0, v);
        }
        const isEnd = !stacked || k === top;
        const shape = look === 'track' ? 'both' : isEnd ? end(v) : 'none';
        // A stacked segment thinner than its gap reads as a stray line, so it is left out.
        const thin = stacked && (horiz ? box.w : box.h) < GAP;
        bars.push({ key: `${k}-${i}`, d: thin ? '' : barPath(box.x, box.y, box.w, box.h, shape, r, smooth), slot: slots[k], muted });
        reach = horiz ? Math.max(reach, box.x + box.w) : Math.min(reach, box.y);
      });

      const total = this.series().reduce((sum, s, k) => sum + (this.visible()[k] ? (s.values[i] ?? 0) : 0), 0);
      const showLabel = this.labelled() && (horiz || i === focus);
      // In tracks, values line up after the track ends instead of sitting on it.
      if (look === 'track') reach = horiz ? Math.max(reach, far) : Math.min(reach, far);
      if (showLabel) {
        labels.push(horiz ? { x: reach + 8, y: c, text: fmt(total), anchor: 'start' } : { x: c, y: reach - 12, text: fmt(total), anchor: 'middle' });
      }
      const group = stacked ? t : n * t + (n - 1) * GAP;
      const tip = horiz && showLabel ? reach + 8 + textWidth(fmt(total)) : reach;
      anchors.push(horiz ? [tip, c] : [c + group / 2, reach]);
    });
    return { bars, tracks, labels, anchors };
  });

  override readonly anchors = computed(() => this.geometry().anchors);

  override readonly band = computed<ChartRect | null>(() => {
    const i = this.active();
    if (i === null || this.mini()) return null;
    const c = this.positions()[i];
    const bw = this.bandwidth();
    const p = this.plot();
    const pad = Math.min(4, bw * 0.08);
    return this.horizontal()
      ? { x: p.x - 6, y: c - bw / 2 + pad, w: p.w + 12, h: bw - 2 * pad }
      : { x: c - bw / 2 + pad, y: p.y - 6, w: bw - 2 * pad, h: p.h + 12 };
  });
}
