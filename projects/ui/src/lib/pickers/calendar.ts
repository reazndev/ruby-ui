import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  LOCALE_ID,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import {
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
  injectDatePickerState,
  injectDatePickerWeek,
  injectDateRangePickerState,
} from 'ng-primitives/date-picker';
import { RuContentSwap } from '../effects/content-swap';
import { SwapSnapshot, playSwap, snapshotSwap } from '../effects/swap';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { RuShape } from '../foundations/shape';
import { RuInteractive } from '../foundations/interactions/interactive';
import { RuIcon } from '../icons/icon';
import { ruChevronLeft, ruChevronRight } from '../icons/icons';
import { RU_CALENDAR_HOVER, RuRangeBand } from './range-band';
import { CALENDAR_CONFIG, addDays, sameDay, startOfWeek } from './dates';

/**
 * - `month`: the whole month; the picked day is a raised ruby disc.
 * - `week`: one week at a time, a compact strip for tight spaces.
 */
export type RuCalendarView = 'month' | 'week';


/** Marks the row that holds the focused day, so the week strip can show only that row. */
@Directive({
  selector: '[ruCalendarRow]',
  host: { class: 'ru-cal-row', role: 'row', '[attr.data-current]': 'current() ? "" : null' },
})
export class RuCalendarRow {
  private readonly week = injectDatePickerWeek<Date>();
  private readonly month = inject(RuCalendarMonth);
  protected readonly current = computed(() => this.week.some((d) => sameDay(d, this.month.focused())));
}

/**
 * The month view inside `ru-calendar`, `ru-range-calendar` and the date pickers: a header with
 * the month and arrows, weekday initials and the day grid. Behavior comes from the ng-primitives
 * date picker around it (arrows, Home/End, PageUp/PageDown, Enter). When the month changes, the old
 * grid leaves and the new one arrives in the direction of travel, with a motion blur.
 */
@Component({
  selector: 'ru-calendar-month',
  imports: [
    NgpDatePickerLabel,
    NgpDatePickerNextMonth,
    NgpDatePickerPreviousMonth,
    NgpDatePickerGrid,
    NgpDatePickerRowRender,
    NgpDatePickerCellRender,
    NgpDatePickerCell,
    NgpDatePickerDateButton,
    RuCalendarRow,
    RuRangeBand,
    RuIcon,
    RuContentSwap,
    RuInteractive,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: RU_CALENDAR_HOVER, useFactory: () => signal<Date | null>(null) }],
  host: { class: 'ru-cal', '[attr.data-view]': 'view()' },
  template: `
    <header class="ru-cal-head">
      <h2 class="ru-cal-title" ngpDatePickerLabel>
        <ru-content-swap [key]="title()" [direction]="dir()" distance="14px">{{ title() }}</ru-content-swap>
      </h2>
      @if (view() === 'week') {
        <button type="button" class="ru-cal-nav" ruInteractive aria-label="Previous week" (click)="shiftWeek(-1)"><ru-icon [icon]="prev" /></button>
        <button type="button" class="ru-cal-nav" ruInteractive aria-label="Next week" (click)="shiftWeek(1)"><ru-icon [icon]="next" /></button>
      } @else {
        <button type="button" class="ru-cal-nav" ngpDatePickerPreviousMonth aria-label="Previous month"><ru-icon [icon]="prev" /></button>
        <button type="button" class="ru-cal-nav" ngpDatePickerNextMonth aria-label="Next month"><ru-icon [icon]="next" /></button>
      }
    </header>
    <div class="ru-cal-weekdays" aria-hidden="true">
      @for (day of weekdays(); track $index) {
        <span>{{ day }}</span>
      }
    </div>
    <div class="ru-cal-viewport" #viewport>
      <div class="ru-cal-grid" ngpDatePickerGrid #grid (pointerover)="hoverDay($event)" (pointerleave)="hover.set(null)" (click)="pick($event)" (animationend)="picked($event)">
        <div *ngpDatePickerRowRender ruCalendarRow>
          @if (isRange) {
            <ru-range-band />
          }
          <div class="ru-cal-cell" *ngpDatePickerCellRender="let date" ngpDatePickerCell>
            <button type="button" class="ru-cal-day" ngpDatePickerDateButton [attr.data-date]="date.getTime()" [attr.autofocus]="autofocus() && isFocused(date) ? '' : null">{{ date.getDate() }}</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrl: './calendar.scss',
})
export class RuCalendarMonth {
  readonly view = input<RuCalendarView>('month');
  /** Marks the focused day `autofocus`, so a popover or sheet that opens the calendar focuses it. */
  readonly autofocus = input(false, { transform: booleanAttribute });

  private readonly single = injectDatePickerState<Date>({ optional: true });
  private readonly range = injectDateRangePickerState<Date>({ optional: true });
  private readonly state = computed(() => (this.single() ?? this.range())!);
  readonly isRange = !!this.range();

  readonly focused = computed(() => this.state().focusedDate());
  /** The day under the pointer, for the range preview. */
  readonly hover = inject(RU_CALENDAR_HOVER);

  private readonly locale = inject(LOCALE_ID);
  private readonly motion = inject(RuMotion);
  protected readonly prev = ruChevronLeft;
  protected readonly next = ruChevronRight;

  protected readonly title = computed(() =>
    new Intl.DateTimeFormat(this.locale, { month: 'long', year: 'numeric' }).format(this.focused()),
  );
  protected readonly weekdays = computed(() => {
    const first = this.state().firstDayOfWeek() % 7;
    const format = new Intl.DateTimeFormat(this.locale, { weekday: 'narrow' });
    // 2026-01-04 is a Sunday.
    return Array.from({ length: 7 }, (_, i) => format.format(new Date(2026, 0, 4 + ((first + i) % 7))));
  });

  /** What the grid shows: a month, or one week in the strip. Changes play the swap. */
  private readonly page = computed(() => {
    const d = this.focused();
    if (this.view() !== 'week') return d.getFullYear() * 12 + d.getMonth();
    return Math.round(startOfWeek(d, this.state().firstDayOfWeek()).getTime() / 864e5 / 7);
  });
  /** Direction of the last view change: 1 forward, -1 back. */
  protected readonly dir = linkedSignal<number, number>({
    source: this.page,
    computation: (view, prev) => (prev ? Math.sign(view - prev.source) || prev.value : 1),
  });

  private readonly viewport = viewChild.required<ElementRef<HTMLElement>>('viewport');
  private readonly grid = viewChild.required('grid', { read: ElementRef<HTMLElement> });

  constructor() {
    // ng-primitives' day button handles Enter and Space itself and stops them, so they are caught
    // on the way down to mark the day the keyboard picked.
    afterNextRender(() =>
      this.grid().nativeElement.addEventListener(
        'keydown',
        (e: KeyboardEvent) => {
          if ((e.key === 'Enter' || e.key === ' ') && !(e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)) this.mark(e.target);
        },
        { capture: true },
      ),
    );
    // The picked day (or the range start), not today, is the grid's tab stop (ARIA date grid).
    // Only the uncontrolled default: a bound `focusedDate` still wins.
    effect(() => {
      const picked = this.single()?.date() ?? this.range()?.startDate();
      if (picked) untracked(() => this.state().setDefaultFocusedDate(picked));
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
        if (this.isRange) this.focused();
        untracked(() => {
          const viewport = this.viewport().nativeElement;
          const grid = this.grid().nativeElement;
          if (shown !== undefined && page !== shown && snap && !this.motion.instant()) {
            playSwap(viewport, grid, snap, {
              dir: this.dir(),
              axis: 'x',
              distance: '40%',
              duration: this.motion.ms(RU_DURATION.move),
              easing: RU_EASE.io,
            });
          }
          shown = page;
          snap = snapshotSwap(viewport, grid);
        });
      },
    });
  }

  protected shiftWeek(step: number): void {
    this.state().setFocusedDate(addDays(this.focused(), 7 * step), 'mouse', step > 0 ? 'forward' : 'backward');
  }

  protected isFocused(date: Date): boolean {
    return sameDay(date, this.focused());
  }

  protected pick(event: MouseEvent): void {
    this.mark(event.target);
  }

  /** Marks a day the user picked (click, Enter or Space), so only that day plays the pick. */
  private mark(target: EventTarget | null): void {
    const day = target instanceof Element ? target.closest('.ru-cal-day:not([data-disabled])') : null;
    if (!day) return;
    this.grid().nativeElement.querySelectorAll('[data-picked]').forEach((d: Element) => d.removeAttribute('data-picked'));
    day.setAttribute('data-picked', '');
  }

  protected picked(event: AnimationEvent): void {
    if (event.animationName === 'ru-cal-pick') (event.target as HTMLElement).removeAttribute('data-picked');
  }

  protected hoverDay(event: PointerEvent): void {
    const day = (event.target as HTMLElement).closest<HTMLElement>('.ru-cal-day');
    if (day?.dataset['date']) this.hover.set(new Date(+day.dataset['date']));
  }
}

/**
 * A month grid for picking one date, on ng-primitives date picker.
 *
 *   <ru-calendar [(date)]="due" />
 *   <ru-calendar view="week" [(date)]="due" />
 *   <ru-calendar firstDayOfWeek="7" [(date)]="due" />   Sunday first (default Monday, or the app's
 *                                                         `provideDatePickerConfig`)
 *
 * Today is marked with a dot; the picked day is ruby. `bare` drops the card and `autofocus`
 * focuses the day, for use inside a popover or sheet.
 */
@Component({
  selector: 'ru-calendar',
  imports: [RuCalendarMonth],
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
      outputs: ['ngpDatePickerDateChange: dateChange', 'ngpDatePickerFocusedDateChange: focusedDateChange'],
    },
    RuShape,
  ],
  host: { class: 'ru-calendar', '[attr.data-layer]': 'bare() ? null : -1' },
  template: `<ru-calendar-month [view]="view()" [autofocus]="autofocus()" />`,
  styleUrl: './calendar.scss',
})
export class RuCalendar {
  readonly view = input<RuCalendarView>('month');
  readonly bare = input(false, { transform: booleanAttribute });
  /** Focuses the picked (or focused) day when the calendar opens in a popover or sheet. */
  readonly autofocus = input(false, { transform: booleanAttribute });
}

/**
 * A month grid for picking a start and an end, on ng-primitives date range picker. The ends are
 * ruby discs and a tinted pill band joins them. While only the start is picked, the band previews
 * the range to the day under the pointer.
 *
 *   <ru-range-calendar [(startDate)]="from" [(endDate)]="to" />
 */
@Component({
  selector: 'ru-range-calendar',
  imports: [RuCalendarMonth],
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
    RuShape,
  ],
  host: { class: 'ru-calendar', '[attr.data-layer]': 'bare() ? null : -1' },
  template: `<ru-calendar-month [autofocus]="autofocus()" />`,
  styleUrl: './calendar.scss',
})
export class RuRangeCalendar {
  readonly bare = input(false, { transform: booleanAttribute });
  /** Focuses the start (or focused) day when the calendar opens in a popover or sheet. */
  readonly autofocus = input(false, { transform: booleanAttribute });
}
