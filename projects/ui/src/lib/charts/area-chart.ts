import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, forwardRef, input } from '@angular/core';
import { ChartTip, RuCartesianChart, RuChartBase, chartColor } from './chart';
import { RuChartFrame } from './frame';
import { areaPath, linePath } from './paths';
import { percentFormat } from './scale';
import { Matrix } from './tween';

/**
 * - `none`: each series is a wash from its own line down to the baseline, overlapping.
 * - `stack`: series sit on each other as bands, each with its line on top.
 * - `percent`: the bands fill the height, each showing its share of the total.
 */
export type RuAreaStack = 'none' | 'stack' | 'percent';

let uid = 0;

/**
 * An area chart: one series as a soft wash, or several stacked into bands. Hover or arrow keys
 * move a crosshair that snaps to the nearest point; the legend toggles series, and the bands
 * above close the gap.
 *
 *   <ru-area-chart [labels]="days" [series]="byModel" stack="stack" aria-label="Tokens by model" />
 */
@Component({
  selector: 'ru-area-chart',
  imports: [RuChartFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: RuChartBase, useExisting: forwardRef(() => RuAreaChart) }],
  host: { class: 'ru-chart', '[attr.data-stack]': 'stack()', '[attr.data-mini]': 'mini() || null' },
  template: `
    <ru-chart-frame>
      <svg:g ruChartMarks class="ru-chart-marks" [attr.clip-path]="'url(#' + id + '-clip)'">
        <svg:defs>
          <svg:clipPath [attr.id]="id + '-clip'">
            <svg:rect x="0" y="0" [attr.width]="revealWidth()" [attr.height]="size().h" />
          </svg:clipPath>
          @for (s of bands(); track s.name) {
            <svg:linearGradient [attr.id]="id + '-fill-' + s.slot" x1="0" y1="0" x2="0" y2="1">
              <svg:stop offset="0" [style.stop-color]="s.color" [attr.stop-opacity]="stacked() ? 0.3 : 0.22" />
              <svg:stop offset="1" [style.stop-color]="s.color" [attr.stop-opacity]="stacked() ? 0.18 : 0.02" />
            </svg:linearGradient>
          }
        </svg:defs>
        @for (s of bands(); track s.name) {
          <svg:path class="ru-chart-band-fill" [attr.d]="s.area" [attr.fill]="'url(#' + id + '-fill-' + s.slot + ')'" [style.opacity]="s.alpha" />
        }
        @for (s of bands(); track s.name) {
          <svg:path class="ru-chart-line" [attr.d]="s.line" [style.--c]="s.color" [style.opacity]="s.alpha" />
        }
      </svg:g>
      <ng-content />
    </ru-chart-frame>
  `,
})
export class RuAreaChart extends RuCartesianChart {
  readonly stack = input<RuAreaStack>('none');

  readonly kind = 'Area chart';
  readonly key = 'box';
  readonly hover = 'x';
  readonly skeleton = 'line';
  protected readonly grow = false;
  protected readonly banded = false;
  readonly stacked = computed(() => this.stack() !== 'none');
  protected readonly id = `ru-area-${++uid}`;

  private readonly percent = computed(() => this.stack() === 'percent');

  protected override reshape(values: Matrix): Matrix {
    if (!this.percent()) return values;
    const sums = (values[0] ?? []).map((_, i) => values.reduce((n, r) => n + Math.max(0, r[i]), 0));
    return values.map((r) => r.map((v, i) => (sums[i] ? (Math.max(0, v) / sums[i]) * 100 : 0)));
  }

  protected override extent(values: Matrix, visible: readonly boolean[]): [number, number] {
    return this.percent() ? [0, 100] : super.extent(values, visible);
  }

  protected override tickText(v: number): string {
    return this.percent() ? percentFormat(v) : super.tickText(v);
  }

  override tip(i: number): ChartTip {
    const tip = super.tip(i);
    if (!this.percent()) return tip;
    const shares = this.target().map((r) => r[i] ?? 0);
    const vis = this.visible();
    const shown = shares.filter((_, k) => vis[k]);
    return { ...tip, rows: tip.rows.map((r, k) => ({ ...r, name: `${r.name} · ${percentFormat(shown[k])}` })) };
  }

  protected readonly revealWidth = computed(() => {
    const r = this.frame().reveal;
    const p = this.plot();
    return r >= 1 ? this.size().w : p.x + p.w * r + 4;
  });

  protected readonly bands = computed(() =>
    this.lines().map((l) => ({
      name: l.name,
      slot: l.slot,
      color: chartColor(l.slot),
      alpha: l.alpha,
      area: areaPath(l.top, l.bottom, 'smooth'),
      line: linePath(l.top, 'smooth'),
    })),
  );
}
