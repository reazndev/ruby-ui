import {
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  ElementRef,
  inject,
  InjectionToken,
  input,
  ViewEncapsulation,
  type WritableSignal,
} from '@angular/core';
import { injectDatePickerWeek, injectDateRangePickerState } from 'ng-primitives/date-picker';

import { dayKey } from './dates';
import { isNonZero } from '../foundations/numeric';
import { stackOutline } from '../foundations/shape/joins';
import { type ShapeBox, type ShapeKind } from '../foundations/shape/kinds';
import { RubyShape } from '../foundations/shape/shape';

/** The day under the pointer in a calendar, provided by the month view for the range preview. */
export const RUBY_CALENDAR_HOVER = new InjectionToken<WritableSignal<Date | null>>(
  'RUBY_CALENDAR_HOVER',
);

/** The part of the range inside one week row, as column indices 0–6. */
export interface RangeSpan {
  readonly from: number;
  readonly to: number;
}

/**
 * The range band over the whole grid. `rows` are the measured week rows (7 equal columns, row
 * height = disc size), one per span in the same order. Each row's band runs flush with the discs
 * of its first and last day. Rows that share at least one column join across the gap into one
 * outline, with concave `--join-radius` corners where they step; rows that don't stay apart.
 */
export function rangeBandShape(spans: readonly RangeSpan[]): ShapeKind {
  return (ctx) => {
    const boxes = ctx.targets
      .map((row, i): ShapeBox | null => {
        const span = spans.at(i);
        if (!span || !isNonZero(row.height)) {
          return null;
        }
        const col = row.width / 7;
        const d = row.height;
        return {
          x: row.x + (span.from + 0.5) * col - d / 2,
          y: row.y,
          width: (span.to - span.from) * col + d,
          height: d,
          radius: d / 2,
        };
      })
      .filter((b): b is ShapeBox => !!b)
      .sort((a, b) => a.y - b.y);
    if (boxes.length === 0) {
      return null;
    }
    // Joined rows meet halfway across the gap, so the outline has no seam.
    const chains: ShapeBox[][] = [];
    for (const box of boxes) {
      const chain = chains.at(-1);
      const prev = chain?.at(-1);
      const shared = prev
        ? Math.min(prev.x + prev.width, box.x + box.width) - Math.max(prev.x, box.x)
        : 0;
      if (!chain || !prev || shared < box.height - 0.5) {
        chains.push([box]);
        continue;
      }
      const mid = (prev.y + prev.height + box.y) / 2;
      chain[chain.length - 1] = { ...prev, height: mid - prev.y };
      chain.push({ ...box, y: mid, height: box.y + box.height - mid });
    }
    const join = ctx.length('--join-radius', 8);
    return chains.map((chain) => stackOutline(chain, join));
  };
}

/** Marks a week row with its part of the range (or of the preview), for the band over the grid. */
@Directive({ selector: '[rubyRangeRow]' })
export class RubyRangeRow {
  readonly element: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly week = injectDatePickerWeek<Date>();
  private readonly range = injectDateRangePickerState<Date>({ optional: true });
  private readonly hover = inject(RUBY_CALENDAR_HOVER);

  /**
   * The picked range, or while only the start is picked, the preview to the day under the pointer
   * (or, with the keyboard, to the focused day).
   */
  private readonly bounds = computed(() => {
    // oxlint-disable-next-line typescript/no-unnecessary-condition -- Optional ng-primitives state is absent outside a range picker despite its declared signal type.
    const range = this.range?.();
    const start = range?.startDate();
    const end = range?.endDate() ?? this.hover() ?? range?.focusedDate();
    if (!start || !end) {
      return null;
    }
    const [a, b] = [dayKey(start), dayKey(end)].sort((x, y) => x - y);
    return a === b ? null : { a, b };
  });

  readonly span = computed<RangeSpan | null>(
    () => {
      const bounds = this.bounds();
      if (!bounds) {
        return null;
      }
      const keys = this.week.map(dayKey);
      const from = keys.findIndex((k) => k >= bounds.a);
      const to = keys.reduce((last, k, i) => (k <= bounds.b ? i : last), -1);
      return from < 0 || to < 0 || from > to ? null : { from, to };
    },
    { equal: (p, q) => p?.from === q?.from && p?.to === q?.to },
  );
}

/** The range band, drawn once over the grid behind the day buttons. */
@Component({
  selector: 'ruby-range-band',
  imports: [RubyShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-cal-band-host', 'aria-hidden': 'true' },
  template: `
    @if (kind(); as kind) {
      <span
        class="ruby-cal-band"
        [rubyShape]="kind"
        [rubyShapeTargets]="targets()"
      ></span>
    }
  `,
})
export class RubyRangeBand {
  readonly rows = input.required<readonly RubyRangeRow[]>();

  private readonly spanned = computed(() => this.rows().filter((row) => row.span()));
  protected readonly targets = computed(() => this.spanned().map((row) => row.element));
  protected readonly kind = computed(() => {
    const spans = this.spanned().map((row) => row.span()!);
    return spans.length > 0 ? rangeBandShape(spans) : null;
  });
}
