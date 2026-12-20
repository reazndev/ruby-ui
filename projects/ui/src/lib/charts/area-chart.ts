import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  ViewEncapsulation,
} from '@angular/core';

import { chartColor, RubyCartesianChart, RubyChartBase } from './chart';
import { RubyChartFrame } from './frame';
import { lineMarks } from './paths';
import { RubyAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';

let uid = 0;

/**
 * An area chart: each series is a soft wash from its line down to the baseline, overlapping the
 * others. Hover or arrow keys move a crosshair that snaps to the nearest point; the legend toggles
 * series.
 *
 *   <ruby-area-chart [labels]="days" [series]="byModel" aria-label="Tokens by model" />
 */
@Component({
  selector: 'ruby-area-chart',
  imports: [RubyChartFrame, RubyAutoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: RubyChartBase, useExisting: forwardRef(() => RubyAreaChart) }],
  host: { class: 'ruby-chart', '[attr.data-mini]': 'mini() || null' },
  template: `
    <ruby-chart-frame [rubySkeleton]="bones()">
      <svg:g
        rubyChartMarks
        class="ruby-chart-marks"
        [attr.clip-path]="'url(#' + id + '-clip)'"
      >
        <svg:defs>
          <svg:clipPath [attr.id]="id + '-clip'">
            <svg:rect
              [attr.x]="drawIn().x"
              y="0"
              [attr.width]="drawIn().w"
              [attr.height]="drawIn().h"
            />
          </svg:clipPath>
          @for (s of bands(); track $index) {
            <svg:linearGradient
              [attr.id]="id + '-fill-' + s.slot"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <svg:stop
                offset="0"
                [style.stop-color]="s.color"
                stop-opacity="0.22"
              />
              <svg:stop
                offset="1"
                [style.stop-color]="s.color"
                stop-opacity="0.02"
              />
            </svg:linearGradient>
          }
        </svg:defs>
        @for (s of bands(); track $index) {
          <svg:path
            class="ruby-chart-band-fill"
            [attr.d]="s.area"
            [attr.fill]="'url(#' + id + '-fill-' + s.slot + ')'"
            [style.opacity]="s.alpha"
          />
        }
        @for (s of bands(); track $index) {
          <svg:path
            class="ruby-chart-line"
            [attr.d]="s.line"
            [style.--c]="s.color"
            [style.opacity]="s.alpha"
          />
        }
      </svg:g>
      <ng-content />
    </ruby-chart-frame>
  `,
})
export class RubyAreaChart extends RubyCartesianChart {
  get kind(): string {
    return this.t.areaChart;
  }
  readonly key = 'box';
  readonly hover = 'x';
  protected readonly grow = false;
  protected readonly banded = false;
  readonly stacked = computed(() => false);
  protected readonly id = `ruby-area-${++uid}`;

  protected readonly bands = computed(() =>
    this.lines().map((l) => ({
      name: l.name,
      slot: l.slot,
      color: chartColor(l.slot),
      alpha: l.alpha,
      ...lineMarks(l.top, l.bottom),
    })),
  );
}
