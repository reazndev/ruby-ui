import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  ViewEncapsulation,
  WritableSignal,
  computed,
  inject,
} from '@angular/core';
import { injectDatePickerWeek, injectDateRangePickerState } from 'ng-primitives/date-picker';
import { RubyShape, ShapeKind } from '../foundations/shape';
import { dayKey } from './dates';

/** The day under the pointer in a calendar, provided by the month view for the range preview. */
export const RUBY_CALENDAR_HOVER = new InjectionToken<WritableSignal<Date | null>>('RUBY_CALENDAR_HOVER');

/** The part of the range inside one week row, as column indices 0–6. */
export interface RangeSpan {
  readonly from: number;
  readonly to: number;
  /** The range starts in this row (else it continues from the row above). */
  readonly startCap: boolean;
  /** The range ends in this row (else it goes on in the row below). */
  readonly endCap: boolean;
}

/**
 * The band of one week row, drawn over the whole row (7 equal columns, row height = disc size):
 * a full-height pill that starts and ends flush with the ruby discs of the range's ends. Where
 * the range goes on into the next row, the band runs to the row edge and ends round.
 */
export function rangeBandShape(span: RangeSpan): ShapeKind {
  return (ctx) => {
    const { width: W, height: D } = ctx;
    const col = W / 7;
    const left = span.startCap ? (span.from + 0.5) * col - D / 2 : span.from * col;
    const right = span.endCap ? (span.to + 0.5) * col + D / 2 : (span.to + 1) * col;
    return {
      points: [
        [left, 0],
        [right, 0],
        [right, D],
        [left, D],
      ],
      radii: [D / 2, D / 2, D / 2, D / 2],
    };
  };
}

/**
 * The range band of one week row, drawn behind the day buttons. Rows only see their own seven
 * days, so a range over several weeks is one band per row.
 */
@Component({
  selector: 'ruby-range-band',
  imports: [RubyShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-cal-band-host', 'aria-hidden': 'true' },
  template: `
    @if (kind(); as kind) {
      <span class="ruby-cal-band" [rubyShape]="kind"></span>
    }
  `,
})
export class RubyRangeBand {
  private readonly week = injectDatePickerWeek<Date>();
  private readonly range = injectDateRangePickerState<Date>();
  private readonly hover = inject(RUBY_CALENDAR_HOVER);

  /**
   * The picked range, or while only the start is picked, the preview to the day under the pointer
   * (or, with the keyboard, to the focused day).
   */
  private readonly bounds = computed(() => {
    const start = this.range().startDate();
    const end = this.range().endDate() ?? this.hover() ?? this.range().focusedDate();
    if (!start || !end) return null;
    const [a, b] = [dayKey(start), dayKey(end)].sort((x, y) => x - y);
    return a === b ? null : { a, b };
  });

  private readonly span = computed<RangeSpan | null>(() => {
    const bounds = this.bounds();
    if (!bounds) return null;
    const keys = this.week.map(dayKey);
    const from = keys.findIndex((k) => k >= bounds.a);
    const to = keys.reduce((last, k, i) => (k <= bounds.b ? i : last), -1);
    if (from < 0 || to < 0 || from > to) return null;
    return { from, to, startCap: keys[from] === bounds.a, endCap: keys[to] === bounds.b };
  }, { equal: (p, q) => JSON.stringify(p) === JSON.stringify(q) });

  protected readonly kind = computed(() => {
    const span = this.span();
    return span ? rangeBandShape(span) : null;
  });
}
