import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  LOCALE_ID,
  signal,
  untracked,
  viewChild,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';
import {
  injectDatePickerState,
  injectDatePickerWeek,
  injectDateRangePickerState,
  NgpDatePicker,
  NgpDatePickerCell,
  NgpDatePickerCellRender,
  NgpDatePickerDateButton,
  NgpDatePickerGrid,
  NgpDatePickerLabel,
  NgpDatePickerNextMonth,
  NgpDatePickerPreviousMonth,
  NgpDatePickerRowRender,
  NgpDateRangePicker,
} from 'ng-primitives/date-picker';

import { addDays, CALENDAR_CONFIG, sameDay, startOfWeek } from './dates';
import { RUBY_CALENDAR_HOVER, RubyRangeBand, RubyRangeRow } from './range-band';
import { RubyContentSwap } from '../effects/content-swap';
import { playSwap, snapshotSwap, type SwapSnapshot } from '../effects/swap';
import { listen } from '../foundations/dom';
import { RubyInteractive } from '../foundations/interactions/interactive';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { nonZeroOr } from '../foundations/numeric';
import { RubyShape } from '../foundations/shape/shape';
import { requireElement } from '../foundations/targets';
import { RubyIcon } from '../icons/icon';
import { rubyChevronLeft, rubyChevronRight } from '../icons/icons';
import { injectRubyLabels } from '../services/labels';

/**
 * - `month`: the whole month; the picked day is a raised ruby disc.
 * - `week`: one week at a time, a compact strip for tight spaces.
 */
export type RubyCalendarView = 'month' | 'week';

/** Marks the row that holds the focused day, so the week strip can show only that row. */
@Directive({
  selector: '[rubyCalendarRow]',
  host: { class: 'ruby-cal-row', role: 'row', '[attr.data-current]': 'current() ? "" : null' },
})
export class RubyCalendarRow {
  private readonly week = injectDatePickerWeek<Date>();
  private readonly month = inject(RubyCalendarMonth);
  protected readonly current = computed(() =>
    this.week.some((d) => sameDay(d, this.month.focused())),
  );
}

/**
 * The month view inside `ruby-calendar`, `ruby-range-calendar` and the date pickers: a header with
 * the month and arrows, weekday initials and the day grid. Behavior comes from the ng-primitives
 * date picker around it (arrows, Home/End, PageUp/PageDown, Enter). When the month changes, the old
 * grid leaves and the new one arrives in the direction of travel, with a motion blur.
 */
@Component({
  selector: 'ruby-calendar-month',
  imports: [
    NgpDatePickerLabel,
    NgpDatePickerNextMonth,
    NgpDatePickerPreviousMonth,
    NgpDatePickerGrid,
    NgpDatePickerRowRender,
    NgpDatePickerCellRender,
    NgpDatePickerCell,
    NgpDatePickerDateButton,
    RubyCalendarRow,
    RubyRangeBand,
    RubyRangeRow,
    RubyIcon,
    RubyContentSwap,
    RubyInteractive,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: RUBY_CALENDAR_HOVER, useFactory: () => signal<Date | null>(null) }],
  host: { class: 'ruby-cal', '[attr.data-view]': 'view()' },
  template: `
    <header class="ruby-cal-head">
      <h2
        class="ruby-cal-title"
        ngpDatePickerLabel
      >
        <ruby-content-swap
          [key]="title()"
          [direction]="dir()"
          distance="14px"
          >{{ title() }}</ruby-content-swap
        >
      </h2>
      @if (view() === 'week') {
        <button
          type="button"
          class="ruby-cal-nav"
          rubyInteractive
          [attr.aria-label]="labels.previousWeek"
          (click)="shiftWeek(-1)"
          ><ruby-icon [icon]="prev"
        /></button>
        <button
          type="button"
          class="ruby-cal-nav"
          rubyInteractive
          [attr.aria-label]="labels.nextWeek"
          (click)="shiftWeek(1)"
          ><ruby-icon [icon]="next"
        /></button>
      } @else {
        <button
          type="button"
          class="ruby-cal-nav"
          ngpDatePickerPreviousMonth
          [attr.aria-label]="labels.previousMonth"
          ><ruby-icon [icon]="prev"
        /></button>
        <button
          type="button"
          class="ruby-cal-nav"
          ngpDatePickerNextMonth
          [attr.aria-label]="labels.nextMonth"
          ><ruby-icon [icon]="next"
        /></button>
      }
    </header>
    <div
      class="ruby-cal-weekdays"
      aria-hidden="true"
    >
      @for (day of weekdays(); track $index) {
        <span>{{ day }}</span>
      }
    </div>
    <div
      class="ruby-cal-viewport"
      #viewport
    >
      <!-- template-disable-next-line click-events-have-key-events, interactive-supports-focus -- delegated clicks from the day buttons; ng-primitives handles their keys -->
      <div
        class="ruby-cal-grid"
        ngpDatePickerGrid
        #grid
        (pointerover)="hoverDay($event)"
        (pointerleave)="hover.set(null)"
        (click)="pick($event)"
        (animationend)="picked($event)"
      >
        @if (isRange) {
          <ruby-range-band [rows]="rangeRows()" />
        }
        <div
          *ngpDatePickerRowRender
          rubyCalendarRow
          rubyRangeRow
        >
          <div
            class="ruby-cal-cell"
            *ngpDatePickerCellRender="let date"
            ngpDatePickerCell
          >
            <!-- template-disable no-autofocus -- the user opened a focus trap on the selected day -->
            <button
              type="button"
              class="ruby-cal-day"
              ngpDatePickerDateButton
              [attr.autofocus]="autofocus() && isFocused(date) ? '' : null"
              [attr.data-date]="date.getTime()"
              >{{ digits.format(date.getDate()) }}</button
            >
            <!-- template-enable no-autofocus -->
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrl: './calendar.scss',
})
export class RubyCalendarMonth {
  protected readonly labels = injectRubyLabels();
  readonly view = input<RubyCalendarView>('month');
  /** Marks the focused day `autofocus`, so a popover or dialog that opens the calendar focuses it. */
  readonly autofocus = input(false, { transform: booleanAttribute });

  private readonly single = injectDatePickerState<Date>({ optional: true });
  private readonly range = injectDateRangePickerState<Date>({ optional: true });
  private readonly state = computed(() => (this.single() ?? this.range())!);
  readonly isRange = !!this.range();

  readonly focused = computed(() => this.state().focusedDate());
  /** The day under the pointer, for the range preview. */
  readonly hover = inject(RUBY_CALENDAR_HOVER);

  private readonly locale = inject(LOCALE_ID);
  protected readonly digits = new Intl.NumberFormat(this.locale);
  private readonly motion = inject(RubyMotion);
  protected readonly prev = rubyChevronLeft;
  protected readonly next = rubyChevronRight;

  protected readonly title = computed(() =>
    new Intl.DateTimeFormat(this.locale, { month: 'long', year: 'numeric' }).format(this.focused()),
  );
  protected readonly weekdays = computed(() => {
    const first = this.state().firstDayOfWeek() % 7;
    const format = new Intl.DateTimeFormat(this.locale, { weekday: 'narrow' });
    // 2026-01-04 is a Sunday.
    return Array.from({ length: 7 }, (_, i) =>
      format.format(new Date(2026, 0, 4 + ((first + i) % 7))),
    );
  });

  /** What the grid shows: a month, or one week in the strip. Changes play the swap. */
  private readonly page = computed(() => {
    const d = this.focused();
    if (this.view() !== 'week') {
      return d.getFullYear() * 12 + d.getMonth();
    }
    return Math.round(startOfWeek(d, this.state().firstDayOfWeek()).getTime() / 864e5 / 7);
  });
  /** Direction of the last view change: 1 forward, -1 back. */
  protected readonly dir = linkedSignal<number, number>({
    source: this.page,
    computation: (view, prev) => (prev ? nonZeroOr(Math.sign(view - prev.source), prev.value) : 1),
  });

  private readonly viewport = viewChild.required<ElementRef<HTMLElement>>('viewport');
  private readonly grid = viewChild.required<unknown, ElementRef<HTMLElement>>('grid', {
    read: ElementRef,
  });
  protected readonly rangeRows = viewChildren(RubyRangeRow);

  constructor() {
    const destroyRef = inject(DestroyRef);
    // ng-primitives' day button handles Enter and Space itself and stops them, so they are caught
    // on the way down to mark the day the keyboard picked.
    afterNextRender(() =>
      listen<KeyboardEvent>(
        this.grid().nativeElement,
        'keydown',
        (e) => {
          if (
            (e.key === 'Enter' || e.key === ' ') &&
            !(e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)
          ) {
            this.mark(e.target);
          }
        },
        { capture: true, destroyRef },
      ),
    );
    // The picked day (or the range start), not today, is the grid's tab stop (ARIA date grid).
    // Only the uncontrolled default: a bound `focusedDate` still wins.
    effect(() => {
      const picked = this.single()?.date() ?? this.range()?.startDate();
      if (picked) {
        untracked(() => this.state().setDefaultFocusedDate(picked));
      }
    });
    let shown: number | undefined;
    let snap: SwapSnapshot | null = null;
    afterRenderEffect({
      write: () => {
        const page = this.page();
        // Re-snapshot whenever what the grid draws changes, so the leaving copy is current. Not on
        // hover: the pointer leaves the grid (clearing the preview) before it reaches an arrow.
        this.single()?.date();
        this.range()?.startDate();
        this.range()?.endDate();
        if (this.isRange) {
          this.focused();
        }
        untracked(() => {
          const viewport = this.viewport().nativeElement;
          const grid = this.grid().nativeElement;
          if (shown !== undefined && page !== shown && snap && !this.motion.instant()) {
            playSwap(viewport, grid, snap, {
              dir: this.dir(),
              axis: 'x',
              distance: '40%',
              duration: this.motion.ms(RUBY_DURATION.move),
              easing: RUBY_EASE.io,
            });
          }
          shown = page;
          snap = snapshotSwap(viewport, grid);
        });
      },
    });
  }

  protected shiftWeek(step: number): void {
    this.state().setFocusedDate(
      addDays(this.focused(), 7 * step),
      'mouse',
      step > 0 ? 'forward' : 'backward',
    );
  }

  protected isFocused(date: Date): boolean {
    return sameDay(date, this.focused());
  }

  protected pick(event: MouseEvent): void {
    this.mark(event.target);
  }

  /** Marks a day the user picked (click, Enter or Space), so only that day plays the pick. */
  private mark(target: EventTarget | null): void {
    const day =
      target instanceof Element ? target.closest('.ruby-cal-day:not([data-disabled])') : null;
    if (!day) {
      return;
    }
    this.grid()
      .nativeElement.querySelectorAll('[data-picked]')
      .forEach((d: Element) => d.removeAttribute('data-picked'));
    day.setAttribute('data-picked', '');
  }

  protected picked(event: AnimationEvent): void {
    if (event.animationName === 'ruby-cal-pick') {
      requireElement(event.target, Element).removeAttribute('data-picked');
    }
  }

  protected hoverDay(event: PointerEvent): void {
    const day = requireElement(event.target, Element).closest<HTMLElement>('.ruby-cal-day');
    if (day?.dataset['date'] !== undefined && day.dataset['date'] !== '') {
      this.hover.set(new Date(+day.dataset['date']));
    }
  }
}

/**
 * A month grid for picking one date, on ng-primitives date picker.
 *
 *   <ruby-calendar [(date)]="due" />
 *   <ruby-calendar view="week" [(date)]="due" />
 *   <ruby-calendar firstDayOfWeek="7" [(date)]="due" />   Sunday first (default Monday, or the app's
 *                                                         `provideDatePickerConfig`)
 *
 * Today is marked with a dot; the picked day is ruby. `bare` drops the card and `autofocus`
 * focuses the day, for use inside a popover or dialog.
 */
@Component({
  selector: 'ruby-calendar',
  imports: [RubyCalendarMonth],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [CALENDAR_CONFIG],
  hostDirectives: [
    {
      directive: NgpDatePicker,
      inputs: [
        'ngpDatePickerDate: date',
        'ngpDatePickerMin: min',
        'ngpDatePickerMax: max',
        'ngpDatePickerDisabled: disabled',
        'ngpDatePickerDateDisabled: dateDisabled',
        'ngpDatePickerFocusedDate: focusedDate',
        'ngpDatePickerFirstDayOfWeek: firstDayOfWeek',
      ],
      outputs: [
        'ngpDatePickerDateChange: dateChange',
        'ngpDatePickerFocusedDateChange: focusedDateChange',
      ],
    },
    RubyShape,
  ],
  host: { class: 'ruby-calendar', '[attr.data-layer]': 'bare() ? null : -1' },
  template: `<ruby-calendar-month
    [view]="view()"
    [autofocus]="autofocus()"
  />`,
  styleUrl: './calendar.scss',
})
export class RubyCalendar {
  readonly view = input<RubyCalendarView>('month');
  readonly bare = input(false, { transform: booleanAttribute });
  /** Focuses the picked (or focused) day when the calendar opens in a popover or dialog. */
  readonly autofocus = input(false, { transform: booleanAttribute });
}

/**
 * A month grid for picking a start and an end, on ng-primitives date range picker. The ends are
 * ruby discs and a tinted pill band joins them. While only the start is picked, the band previews
 * the range to the day under the pointer.
 *
 *   <ruby-range-calendar [(startDate)]="from" [(endDate)]="to" />
 */
@Component({
  selector: 'ruby-range-calendar',
  imports: [RubyCalendarMonth],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [CALENDAR_CONFIG],
  hostDirectives: [
    {
      directive: NgpDateRangePicker,
      inputs: [
        'ngpDateRangePickerStartDate: startDate',
        'ngpDateRangePickerEndDate: endDate',
        'ngpDateRangePickerMin: min',
        'ngpDateRangePickerMax: max',
        'ngpDateRangePickerDisabled: disabled',
        'ngpDateRangePickerDateDisabled: dateDisabled',
        'ngpDateRangePickerFocusedDate: focusedDate',
        'ngpDateRangePickerFirstDayOfWeek: firstDayOfWeek',
      ],
      outputs: [
        'ngpDateRangePickerStartDateChange: startDateChange',
        'ngpDateRangePickerEndDateChange: endDateChange',
        'ngpDateRangePickerFocusedDateChange: focusedDateChange',
      ],
    },
    RubyShape,
  ],
  host: { class: 'ruby-calendar', '[attr.data-layer]': 'bare() ? null : -1' },
  template: `<ruby-calendar-month [autofocus]="autofocus()" />`,
  styleUrl: './calendar.scss',
})
export class RubyRangeCalendar {
  readonly bare = input(false, { transform: booleanAttribute });
  /** Focuses the start (or focused) day when the calendar opens in a popover or dialog. */
  readonly autofocus = input(false, { transform: booleanAttribute });
}

export const RubyCalendarImports = [RubyCalendar, RubyRangeCalendar] as const;
