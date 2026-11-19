import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  LOCALE_ID,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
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
  provideDatePickerConfig,
} from 'ng-primitives/date-picker';
import { RuContentSwap } from '../effects/content-swap';
import { SwapSnapshot, playSwap, snapshotSwap } from '../effects/swap';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { RuShape } from '../foundations/shape';
import { RuIcon } from '../icons/icon';
import { ruChevronLeft, ruChevronRight } from '../icons/icons';
import { RU_CALENDAR_HOVER, RuRangeBand, RuRangeLook } from './range-band';
import { addDays, sameDay, startOfWeek } from './dates';

/**
 * - `disc`: plain day numbers; the picked day is a raised ruby disc.
 * - `well`: every day sits in a soft −1 well; the picked one rises to a +1 cap with ruby text.
 * - `week`: one week at a time, a compact strip for tight spaces.
 */
export type RuCalendarLook = 'disc' | 'well' | 'week';

/** Monday first. Override with ng-primitives' `provideDatePickerConfig`. */
const CONFIG = provideDatePickerConfig({ firstDayOfWeek: 1 });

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
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: RU_CALENDAR_HOVER, useFactory: () => signal<Date | null>(null) }],
  host: { class: 'ru-cal', '[attr.data-look]': 'look()', '[attr.data-band]': 'isRange ? band() : null' },
  template: `
    <header class="ru-cal-head">
      <h2 class="ru-cal-title" ngpDatePickerLabel>
        <ru-content-swap [key]="title()" [direction]="dir()" distance="14px">{{ title() }}</ru-content-swap>
      </h2>
      @if (look() === 'week') {
        <button type="button" class="ru-cal-nav" aria-label="Previous week" (click)="shiftWeek(-1)"><ru-icon [icon]="prev" /></button>
        <button type="button" class="ru-cal-nav" aria-label="Next week" (click)="shiftWeek(1)"><ru-icon [icon]="next" /></button>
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
      <div class="ru-cal-grid" ngpDatePickerGrid #grid (pointerover)="hoverDay($event)" (pointerleave)="hover.set(null)">
        <div *ngpDatePickerRowRender ruCalendarRow>
          @if (isRange) {
            <ru-range-band [look]="band()" />
          }
          <div class="ru-cal-cell" *ngpDatePickerCellRender="let date" ngpDatePickerCell>
            <button type="button" class="ru-cal-day" ngpDatePickerDateButton [attr.data-date]="date.getTime()">{{ date.getDate() }}</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrl: './calendar.scss',
})
export class RuCalendarMonth {
  readonly look = input<RuCalendarLook>('disc');
  /** How a range calendar draws the days between the ends. */
  readonly band = input<RuRangeLook>('bridge');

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
  private readonly view = computed(() => {
    const d = this.focused();
    if (this.look() !== 'week') return d.getFullYear() * 12 + d.getMonth();
    return Math.round(startOfWeek(d, this.state().firstDayOfWeek()).getTime() / 864e5 / 7);
  });
  /** Direction of the last view change: 1 forward, -1 back. */
  protected readonly dir = linkedSignal<number, number>({
    source: this.view,
    computation: (view, prev) => (prev ? Math.sign(view - prev.source) || prev.value : 1),
  });

  private readonly viewport = viewChild.required<ElementRef<HTMLElement>>('viewport');
  private readonly grid = viewChild.required('grid', { read: ElementRef<HTMLElement> });

  constructor() {
    let shown: number | undefined;
    let snap: SwapSnapshot | null = null;
    afterRenderEffect({
      write: () => {
        const view = this.view();
        // Re-snapshot whenever what the grid draws changes, so the leaving copy is current.
        this.single()?.date();
        this.range()?.startDate();
        this.range()?.endDate();
        if (this.isRange) this.hover();
        untracked(() => {
          const viewport = this.viewport().nativeElement;
          const grid = this.grid().nativeElement;
          if (shown !== undefined && view !== shown && snap && !this.motion.instant()) {
            playSwap(viewport, grid, snap, {
              dir: this.dir(),
              axis: 'x',
              distance: '40%',
              duration: this.motion.ms(RU_DURATION.move),
              easing: RU_EASE.io,
            });
          }
          shown = view;
          snap = snapshotSwap(viewport, grid);
        });
      },
    });
  }

  protected shiftWeek(step: number): void {
    this.state().setFocusedDate(addDays(this.focused(), 7 * step), 'mouse', step > 0 ? 'forward' : 'backward');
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
 *   <ru-calendar look="well" [(date)]="due" />
 *   <ru-calendar look="week" [(date)]="due" />
 *
 * Today is marked with a dot; the picked day is ruby. `bare` drops the card, for use inside a
 * popover or sheet.
 */
@Component({
  selector: 'ru-calendar',
  imports: [RuCalendarMonth],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [CONFIG],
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
      ],
      outputs: ['ngpDatePickerDateChange: dateChange', 'ngpDatePickerFocusedDateChange: focusedDateChange'],
    },
    RuShape,
  ],
  host: { class: 'ru-calendar', '[attr.data-layer]': 'bare() ? null : 1' },
  template: `<ru-calendar-month [look]="look()" />`,
  styleUrl: './calendar.scss',
})
export class RuCalendar {
  readonly look = input<RuCalendarLook>('disc');
  readonly bare = input(false, { transform: booleanAttribute });
}

/**
 * A month grid for picking a start and an end, on ng-primitives date range picker. The days between
 * are joined by a band; with `band="bridge"` it narrows into a neck between the two ruby ends with
 * concave joins (shape engine `bridgeShape`). While only the start is picked, the band previews
 * the range to the day under the pointer.
 *
 *   <ru-range-calendar [(startDate)]="from" [(endDate)]="to" />
 */
@Component({
  selector: 'ru-range-calendar',
  imports: [RuCalendarMonth],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [CONFIG],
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
      ],
      outputs: [
        'ngpDateRangePickerStartDateChange: startDateChange',
        'ngpDateRangePickerEndDateChange: endDateChange',
        'ngpDateRangePickerFocusedDateChange: focusedDateChange',
      ],
    },
    RuShape,
  ],
  host: { class: 'ru-calendar', '[attr.data-layer]': 'bare() ? null : 1' },
  template: `<ru-calendar-month [band]="band()" />`,
  styleUrl: './calendar.scss',
})
export class RuRangeCalendar {
  readonly band = input<RuRangeLook>('bridge');
  readonly bare = input(false, { transform: booleanAttribute });
}
