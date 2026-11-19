import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  ViewEncapsulation,
  WritableSignal,
  computed,
  inject,
  input,
} from '@angular/core';
import { injectDatePickerWeek, injectDateRangePickerState } from 'ng-primitives/date-picker';
import { Point, RuShape, ShapeGeometry, ShapeKind } from '../foundations/shape';
import { dayKey } from './dates';

/** The day under the pointer in a calendar, provided by the month view for the range preview. */
export const RU_CALENDAR_HOVER = new InjectionToken<WritableSignal<Date | null>>('RU_CALENDAR_HOVER');

/**
 * - `bridge`: the ends are ruby discs and the band between them narrows into a neck that flows
 *   out of each disc through a concave join (`rangeBandShape`).
 * - `pill`: a full-height tinted pill from end to end, behind the discs.
 * - `cells`: no band; each day in the range sits in a soft well.
 */
export type RuRangeLook = 'bridge' | 'pill' | 'cells';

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
 * The band of one week row, drawn over the whole row (7 equal columns, row height = disc size).
 * Where the range starts or ends, the band is a disc around that day; with `neck`, the band
 * between narrows to `--band-h` (42% of the disc) and leaves each disc through a 45° wall that
 * meets the neck in a concave `--band-join` (12px) corner, so the disc seems to pour into the
 * band. Where the range goes on into the next row, the band runs to the row edge and ends round.
 */
export function rangeBandShape(span: RangeSpan, neck: boolean): ShapeKind {
  return (ctx) => {
    const { width: W, height: D } = ctx;
    const col = W / 7;
    const h = neck ? Math.min(D, ctx.length('--band-h', D * 0.42)) : D;
    const y0 = (D - h) / 2;
    const y1 = y0 + h;
    const join = ctx.length('--band-join', 12);
    const cx = (i: number) => (i + 0.5) * col;
    const left = span.startCap ? cx(span.from) - D / 2 : span.from * col;
    const right = span.endCap ? cx(span.to) + D / 2 : (span.to + 1) * col;
    // The wall leaves the disc tangent at 45°: its top edge runs to where that tangent crosses
    // y = 0 (D/2 · √2 from the disc's left), and the corner there takes the disc's own radius, so
    // the outline follows the disc until the wall.
    const shoulder = D * Math.SQRT1_2;
    const room = right - left - (span.startCap ? shoulder + y0 : 0) - (span.endCap ? shoulder + y0 : 0);
    const pill = (top: number, bottom: number, r: number): ShapeGeometry => ({
      points: [
        [left, top],
        [right, top],
        [right, bottom],
        [left, bottom],
      ],
      radii: [r, r, r, r],
    });
    // No neck, or too little room for one: one pill (full height if a disc is involved).
    if (!neck || y0 < 1 || room < 2 * join) {
      return span.startCap || span.endCap || !neck ? pill(0, D, D / 2) : pill(y0, y1, h / 2);
    }
    const top: [Point, number][] = [];
    const bottom: [Point, number][] = [];
    if (span.startCap) {
      top.push([[left, 0], D / 2], [[left + shoulder, 0], D / 2], [[left + shoulder + y0, y0], join]);
      bottom.unshift([[left + shoulder + y0, y1], join], [[left + shoulder, D], D / 2], [[left, D], D / 2]);
    } else {
      top.push([[left, y0], h / 2]);
      bottom.unshift([[left, y1], h / 2]);
    }
    if (span.endCap) {
      top.push([[right - shoulder - y0, y0], join], [[right - shoulder, 0], D / 2], [[right, 0], D / 2]);
      bottom.unshift([[right, D], D / 2], [[right - shoulder, D], D / 2], [[right - shoulder - y0, y1], join]);
    } else {
      top.push([[right, y0], h / 2]);
      bottom.unshift([[right, y1], h / 2]);
    }
    const ring = [...top, ...bottom];
    return { points: ring.map(([p]) => p), radii: ring.map(([, r]) => r) };
  };
}

/**
 * The range band of one week row, drawn behind the day buttons. Rows only see their own seven
 * days, so a range over several weeks is one band per row.
 */
@Component({
  selector: 'ru-range-band',
  imports: [RuShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-cal-band-host', 'aria-hidden': 'true' },
  template: `
    @if (kind(); as kind) {
      <span class="ru-cal-band" [ruShape]="kind"></span>
    }
  `,
})
export class RuRangeBand {
  readonly look = input<RuRangeLook>('bridge');

  private readonly week = injectDatePickerWeek<Date>();
  private readonly range = injectDateRangePickerState<Date>();
  private readonly hover = inject(RU_CALENDAR_HOVER);

  /** The picked range, or the preview to the hovered day while only the start is picked. */
  private readonly bounds = computed(() => {
    const start = this.range().startDate();
    const end = this.range().endDate() ?? this.hover();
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
    const look = this.look();
    return span && look !== 'cells' ? rangeBandShape(span, look === 'bridge') : null;
  });
}
