import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, model, numberAttribute, viewChild } from '@angular/core';
import { RU_DURATION } from '../foundations/motion/motion';
import { DOT_ORDER, DotOrder, DotShape } from './dot-engine';
import { DotFrame } from './dot-frame';
import { RuDotMatrix } from './dot-matrix';

/** Level of the columns that are not hovered, while one is. */
const DIM = 0.3;

/**
 * A bar chart of dots: one column per value. It builds in column by column, bottom up. Hovering
 * picks the nearest column and dims the rest.
 */
@Component({
  selector: 'ru-dot-chart',
  imports: [RuDotMatrix],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-dot-matrix
      [cols]="values().length"
      [rows]="rows()"
      [dot]="dot()"
      [gap]="gap()"
      [shape]="shape()"
      [frame]="scene().frame"
      [order]="scene().order"
      [duration]="scene().duration"
      [stagger]="scene().stagger"
    />
  `,
  host: {
    role: 'img',
    '[attr.aria-label]': 'values().join(", ")',
    style: 'display: inline-flex; touch-action: pan-y',
    '(pointermove)': 'point($event)',
    '(pointerdown)': 'point($event)',
    '(pointerleave)': 'active.set(null)',
  },
})
export class RuDotChart {
  readonly values = input.required<readonly number[]>();
  readonly rows = input(6, { transform: numberAttribute });
  /** The value of a full column. Defaults to the largest value. */
  readonly max = input<number | undefined>(undefined);
  readonly dot = input(12, { transform: numberAttribute });
  readonly gap = input<number | undefined>(undefined);
  readonly shape = input<DotShape>('round');
  /** Palette index of the bars. */
  readonly color = input(1, { transform: numberAttribute });
  /** A column drawn in color 2, such as today. */
  readonly accent = input<number | null>(null);
  /** The hovered column. */
  readonly active = model<number | null>(null);

  private readonly matrix = viewChild.required(RuDotMatrix);

  /** The hovered column and the one hovered before, so un-hover spreads from where it was. */
  private readonly hover = linkedSignal<number | null, { now: number | null; was: number | null }>({
    source: this.active,
    computation: (now, prev) => ({ now, was: prev?.value.now ?? null }),
  });

  protected readonly scene = computed(() => {
    const values = this.values();
    const rows = this.rows();
    const max = this.max() ?? Math.max(1, ...values);
    const { now, was } = this.hover();
    const frame = DotFrame.of(values.length, rows, (x, y) => {
      const lit = Math.round((Math.max(0, values[x]) / max) * rows) >= rows - y;
      const level = now === null || now === x ? 1 : DIM;
      return [lit ? level : 0, x === this.accent() ? 2 : this.color()];
    });
    const from = now ?? was;
    if (from !== null) {
      return { frame, order: DOT_ORDER.radial(from, rows - 1), duration: RU_DURATION.hover, stagger: RU_DURATION.hover };
    }
    const build: DotOrder = (x, y, cols) => (x + (rows - 1 - y) * 0.4) / (cols - 1 + (rows - 1) * 0.4 || 1);
    return { frame, order: build, duration: RU_DURATION.enter, stagger: 50 * values.length + 40 * rows };
  });

  protected point(event: PointerEvent): void {
    this.active.set(this.matrix().cellAt(event).x);
  }
}
