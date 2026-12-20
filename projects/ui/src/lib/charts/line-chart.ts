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
 * A line chart for trends over time: smooth 2px lines, each ending in a dot, the first over a
 * faint fill that fades to nothing. Labels are categories or Dates (a time axis). Hover or arrow keys move a
 * crosshair that snaps to the nearest point; the legend toggles series.
 *
 *   <ruby-line-chart [labels]="days" [series]="[{ name: 'Requests', values: requests }]" aria-label="Requests per day" />
 */
@Component({
  selector: 'ruby-line-chart',
  imports: [RubyChartFrame, RubyAutoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: RubyChartBase, useExisting: forwardRef(() => RubyLineChart) }],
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
          @for (s of marks(); track $index) {
            <svg:linearGradient
              [attr.id]="id + '-wash-' + s.slot"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <svg:stop
                offset="0"
                [style.stop-color]="s.color"
                stop-opacity="0.12"
              />
              <svg:stop
                offset="1"
                [style.stop-color]="s.color"
                stop-opacity="0"
              />
            </svg:linearGradient>
          }
        </svg:defs>
        @for (s of marks(); track $index) {
          <svg:g
            class="ruby-chart-series"
            [style.--c]="s.color"
            [style.opacity]="s.alpha"
          >
            <svg:path
              class="ruby-chart-wash"
              [attr.d]="s.area"
              [attr.fill]="'url(#' + id + '-wash-' + s.slot + ')'"
              [attr.data-off]="s.wash ? null : ''"
            />
            <svg:path
              class="ruby-chart-line"
              [attr.d]="s.line"
            />
            @if (s.end; as d) {
              <svg:circle
                class="ruby-chart-dot"
                [attr.cx]="d[0]"
                [attr.cy]="d[1]"
                r="4"
              />
            }
          </svg:g>
        }
      </svg:g>
      <ng-content />
    </ruby-chart-frame>
  `,
})
export class RubyLineChart extends RubyCartesianChart {
  get kind(): string {
    return this.t.lineChart;
  }
  readonly key = 'line';
  readonly hover = 'x';
  protected readonly grow = false;
  protected readonly banded = false;
  readonly stacked = computed(() => false);
  protected readonly id = `ruby-line-${++uid}`;

  /** Washes laid over each other turn muddy, so only the first visible series keeps its fill. */
  private readonly filled = computed(() => this.visible().indexOf(true));

  protected readonly marks = computed(() =>
    this.lines().map((l, k) => ({
      name: l.name,
      slot: l.slot,
      color: chartColor(l.slot),
      alpha: l.alpha,
      ...lineMarks(l.top, l.bottom),
      wash: k === this.filled(),
    })),
  );

  /** Room after the plot for the end dot on a sparkline. */
  protected override endRoom(): number {
    return this.mini() ? 4 : 0;
  }
}
