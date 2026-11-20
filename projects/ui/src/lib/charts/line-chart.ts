import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, forwardRef } from '@angular/core';
import { RuCartesianChart, RuChartBase, chartColor } from './chart';
import { RuChartFrame } from './frame';
import { areaPath, linePath } from './paths';

let uid = 0;

/**
 * A line chart for trends over time: smooth 2px lines over a faint fill that fades to nothing,
 * each ending in a dot. Labels are categories or Dates (a time axis). Hover or arrow keys move a
 * crosshair that snaps to the nearest point; the legend toggles series.
 *
 *   <ru-line-chart [labels]="days" [series]="[{ name: 'Requests', values: requests }]" aria-label="Requests per day" />
 */
@Component({
  selector: 'ru-line-chart',
  imports: [RuChartFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: RuChartBase, useExisting: forwardRef(() => RuLineChart) }],
  host: { class: 'ru-chart', '[attr.data-mini]': 'mini() || null' },
  template: `
    <ru-chart-frame>
      <svg:g ruChartMarks class="ru-chart-marks" [attr.clip-path]="'url(#' + id + '-clip)'">
        <svg:defs>
          <svg:clipPath [attr.id]="id + '-clip'">
            <svg:rect x="0" y="0" [attr.width]="revealWidth()" [attr.height]="size().h" />
          </svg:clipPath>
          @for (s of marks(); track s.name) {
            <svg:linearGradient [attr.id]="id + '-wash-' + s.slot" x1="0" y1="0" x2="0" y2="1">
              <svg:stop offset="0" [style.stop-color]="s.color" stop-opacity="0.12" />
              <svg:stop offset="1" [style.stop-color]="s.color" stop-opacity="0" />
            </svg:linearGradient>
          }
        </svg:defs>
        @for (s of marks(); track s.name) {
          <svg:g class="ru-chart-series" [style.--c]="s.color" [style.opacity]="s.alpha">
            <svg:path class="ru-chart-wash" [attr.d]="s.area" [attr.fill]="'url(#' + id + '-wash-' + s.slot + ')'" />
            <svg:path class="ru-chart-line" [attr.d]="s.line" />
            @if (s.end; as d) {
              <svg:circle class="ru-chart-dot" [attr.cx]="d[0]" [attr.cy]="d[1]" r="4" />
            }
          </svg:g>
        }
      </svg:g>
      <ng-content />
    </ru-chart-frame>
  `,
})
export class RuLineChart extends RuCartesianChart {
  readonly kind = 'Line chart';
  readonly key = 'line';
  readonly hover = 'x';
  readonly skeleton = 'line';
  protected readonly grow = false;
  protected readonly banded = false;
  readonly stacked = computed(() => false);
  protected readonly id = `ru-line-${++uid}`;

  /** Room after the plot for the end dot on a sparkline. */
  protected override endRoom(): number {
    return this.mini() ? 4 : 0;
  }

  protected readonly marks = computed(() =>
    this.lines().map((l) => ({
      name: l.name,
      slot: l.slot,
      color: chartColor(l.slot),
      alpha: l.alpha,
      line: linePath(l.top),
      area: areaPath(l.top, l.bottom),
      end: l.top.at(-1),
    })),
  );
}
