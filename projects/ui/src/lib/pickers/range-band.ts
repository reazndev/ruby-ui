import {
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  ElementRef,
  inject,
  InjectionToken,
  input,
  type Signal,
  signal,
  ViewEncapsulation,
  type WritableSignal,
} from '@angular/core';
import {
  injectDatePickerWeek,
  injectDateRangePickerState,
  type NgpDatePickerDateButtonState,
  NgpDateRangePickerStateToken,
} from 'ng-primitives/date-picker';

import { dayKey } from './dates';
import { isRtl } from '../foundations/dom';
import { isNonZero } from '../foundations/numeric';
import { stackOutline } from '../foundations/shape/joins';
import { type ShapeBox, type ShapeKind } from '../foundations/shape/kinds';
import { RubyShape } from '../foundations/shape/shape';

/** The day under the pointer in a calendar, provided by the month view for the range preview. */
export const RUBY_CALENDAR_HOVER = new InjectionToken<WritableSignal<Date | null>>(
  'RUBY_CALENDAR_HOVER',
);

/**
 * The months a range calendar shows side by side. Provided by `ruby-range-calendar`; absent when a
 * month view stands alone.
 */
export interface RubyRangePages {
  /** How many months are shown. */
  readonly count: Signal<number>;
  /** The first month shown, as `year * 12 + month`. */
  readonly first: Signal<number>;
  /** The focused day across all months: the day keys move and the preview reaches. */
  readonly focus: Signal<Date>;
}

export const RUBY_RANGE_PAGES = new InjectionToken<RubyRangePages>('RUBY_RANGE_PAGES');

/** `year * 12 + month`, so adjacent months differ by one across years. */
export function monthNumber(date: Date): number {
  return date.getFullYear() * 12 + date.getMonth();
}

/**
 * Which month comes first when the focused day moves to `page`. Focus inside the shown months
 * keeps them; stepping one month past the last slides them by one, so arrows, PageDown and the
 * next-month button page one month at a time; any other jump puts the focused month first.
 */
export function firstPage(page: number, count: number, previous: number | undefined): number {
  if (previous === undefined) {
    return page;
  }
  const last = previous + count - 1;
  if (page >= previous && page <= last) {
    return previous;
  }
  return page === last + 1 ? previous + 1 : page;
}

/**
 * One month of a multi-month range calendar. It gives the month view inside it its own date range
 * picker state: selection, preview, limits and the focused day are the calendar's, shared by every
 * month, while this month renders `first + index`. The grid keeps its own label, and the day
 * buttons take focus only while the focused day is in this month.
 */
@Directive({
  selector: '[rubyRangeMonth]',
  providers: [
    {
      provide: NgpDateRangePickerStateToken,
      useFactory: () => inject(RubyRangeMonth).state,
    },
  ],
})
export class RubyRangeMonth {
  /** Where this month sits, from 0. */
  readonly index = input.required<number>({ alias: 'rubyRangeMonth' });

  private readonly pages = inject(RUBY_RANGE_PAGES);
  private readonly main = inject(NgpDateRangePickerStateToken, { skipSelf: true });

  readonly count = this.pages.count;
  readonly month = computed(() => this.pages.first() + this.index());
  /** The calendar's focused day is in this month: this grid holds the keyboard. */
  readonly active = computed(() => monthNumber(this.pages.focus()) === this.month());
  /** The focused day if it is here, else the same day of this month, as the grid's tab stop. */
  private readonly focusedDate = computed(() => {
    const focus = this.pages.focus();
    if (this.active()) {
      return focus;
    }
    const month = this.month();
    const [year, m] = [Math.floor(month / 12), month % 12];
    const last = new Date(year, m + 1, 0).getDate();
    return new Date(year, m, Math.min(focus.getDate(), last));
  });
  private readonly labelId = signal<string | undefined>(undefined);
  private readonly buttons = new Map<NgpDatePickerDateButtonState, NgpDatePickerDateButtonState>();

  readonly state = signal({
    ...this.main(),
    focusedDate: this.focusedDate,
    labelledBy: this.labelId.asReadonly(),
    setLabel: (id: string) => this.labelId.set(id),
    removeLabel: (id: string) => {
      if (this.labelId() === id) {
        this.labelId.set(undefined);
      }
    },
    registerButton: (button: NgpDatePickerDateButtonState) => {
      const held = {
        ...button,
        focus: () => {
          if (this.active()) {
            button.focus();
          }
        },
      };
      this.buttons.set(button, held);
      this.main().registerButton(held);
    },
    unregisterButton: (button: NgpDatePickerDateButtonState) => {
      const held = this.buttons.get(button);
      this.buttons.delete(button);
      if (held) {
        this.main().unregisterButton(held);
      }
    },
  });
}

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

const mirrorSpan = ({ from, to }: RangeSpan): RangeSpan => ({ from: 6 - to, to: 6 - from });

/** Marks a week row with its part of the range (or of the preview), for the band over the grid. */
@Directive({ selector: '[rubyRangeRow]' })
export class RubyRangeRow {
  readonly element: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly week = injectDatePickerWeek<Date>();
  private readonly range = injectDateRangePickerState<Date>({ optional: true });
  private readonly hover = inject(RUBY_CALENDAR_HOVER);
  private readonly pages = inject(RUBY_RANGE_PAGES, { optional: true });

  /**
   * The picked range, or while only the start is picked, the preview to the day under the pointer
   * (or, with the keyboard, to the focused day).
   */
  private readonly bounds = computed(() => {
    // oxlint-disable-next-line typescript/no-unnecessary-condition -- Optional ng-primitives state is absent outside a range picker despite its declared signal type.
    const range = this.range?.();
    const start = range?.startDate();
    const end = range?.endDate() ?? this.hover() ?? this.pages?.focus() ?? range?.focusedDate();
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
      // Side by side, each month hides the days of its neighbours, so the band skips them too.
      const month = (this.pages?.count() ?? 1) > 1 ? this.range()?.focusedDate() : undefined;
      const keys = this.week.map((d) =>
        month && monthNumber(d) !== monthNumber(month) ? Number.NaN : dayKey(d),
      );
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

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private readonly spanned = computed(() => this.rows().filter((row) => row.span()));
  protected readonly targets = computed(() => this.spanned().map((row) => row.element));
  protected readonly kind = computed(() => {
    const spans = this.spanned().map((row) => row.span()!);
    if (spans.length === 0) {
      return null;
    }
    const [ltr, rtl] = [rangeBandShape(spans), rangeBandShape(spans.map(mirrorSpan))];
    // Read while drawing: the first column sits at the right edge in a right-to-left page.
    const kind: ShapeKind = (ctx) => (isRtl(this.host) ? rtl : ltr)(ctx);
    return kind;
  });
}
