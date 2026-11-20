import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, forwardRef } from '@angular/core';
import { RuCartesianChart, RuChartBase, chartColor } from './chart';
import { RuAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';
import { RuChartFrame } from './frame';
import { areaPath, linePath } from './paths';

let uid = 0;

/**
 * An area chart: each series is a soft wash from its line down to the baseline, overlapping the
 * others. Hover or arrow keys move a crosshair that snaps to the nearest point; the legend toggles
 * series.
 *
 *   <ru-area-chart [labels]="days" [series]="byModel" aria-label="Tokens by model" />
 */
@Component({
  selector: 'ru-area-chart',
  imports: [RuChartFrame, RuAutoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: RuChartBase, useExisting: forwardRef(() => RuAreaChart) }],
  host: { class: 'ru-chart', '[attr.data-mini]': 'mini() || null' },
  template: `
    <ru-chart-frame [ruSkeleton]="bones()">
      <svg:g ruChartMarks class="ru-chart-marks" [attr.clip-path]="'url(#' + id + '-clip)'">
        <svg:defs>
          <svg:clipPath [attr.id]="id + '-clip'">
            <svg:rect [attr.x]="plot().x - 6" y="0" [attr.width]="revealWidth() - plot().x + 6" [attr.height]="size().h" />
          </svg:clipPath>
          @for (s of bands(); track s.name) {
            <svg:linearGradient [attr.id]="id + '-fill-' + s.slot" x1="0" y1="0" x2="0" y2="1">
              <svg:stop offset="0" [style.stop-color]="s.color" stop-opacity="0.22" />
              <svg:stop offset="1" [style.stop-color]="s.color" stop-opacity="0.02" />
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
  readonly kind = 'Area chart';
  readonly key = 'box';
  readonly hover = 'x';
  protected readonly grow = false;
  protected readonly banded = false;
  readonly stacked = computed(() => false);
  protected readonly id = `ru-area-${++uid}`;

  protected readonly bands = computed(() =>
    this.lines().map((l) => ({
      name: l.name,
      slot: l.slot,
      color: chartColor(l.slot),
      alpha: l.alpha,
      area: areaPath(l.top, l.bottom),
      line: linePath(l.top),
    })),
  );
}
