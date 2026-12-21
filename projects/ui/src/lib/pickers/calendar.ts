import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  forwardRef,
  inject,
  Injector,
  input,
  linkedSignal,
  type Signal,
  signal,
  TemplateRef,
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
  NgpDatePickerStateToken,
  NgpDateRangePicker,
  NgpDateRangePickerStateToken,
} from 'ng-primitives/date-picker';
import { NgpRovingFocusGroup, NgpRovingFocusItem } from 'ng-primitives/roving-focus';

import { addDays, CALENDAR_CONFIG, dayKey, sameDay, startOfDay, startOfWeek } from './dates';
import {
  firstPage,
  monthNumber,
  RUBY_CALENDAR_HOVER,
  RUBY_RANGE_PAGES,
  RubyRangeBand,
  RubyRangeMonth,
  type RubyRangePages,
  RubyRangeRow,
} from './range-band';
import { RubyContentSwap } from '../effects/content-swap';
import { animateHostSize, playSwap, snapshotSwap, type SwapSnapshot } from '../effects/swap';
import { injectRubyLocale, rubyDateFormat, rubyNumberFormat } from '../foundations/config/locale';
import { cancelAnimations, isRtl, listen } from '../foundations/dom';
import { RubyInteractive } from '../foundations/interactions/interactive';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { nonZeroOr } from '../foundations/numeric';
import { layoutSize } from '../foundations/shape/box';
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

/** How many months a range calendar shows side by side. */
export type RubyCalendarMonths = 1 | 2;

/** What a `rubyCalendarDay` template receives for each day of the grid. */
export interface RubyCalendarDayContext {
  /** The day, at local midnight. */
  readonly $implicit: Date;
  /** The day of the month in the locale's digits, as the button shows it by default. */
  readonly day: string;
  readonly today: boolean;
  /** The picked day, or either end of a range. */
  readonly selected: boolean;
  /** Outside `min` and `max`, excluded by `dateDisabled`, or the calendar is disabled. */
  readonly disabled: boolean;
  /** The day belongs to the month before or after the one shown. */
  readonly outside: boolean;
}

/**
 * Custom content for each day button of a calendar, range calendar or date picker. The button
 * itself, its focus, keys and selection stay the calendar's.
 *
 *   <ng-template rubyCalendarDay let-date let-day="day">{{ day }}<i [class.busy]="busy(date)"></i></ng-template>
 */
@Directive({ selector: 'ng-template[rubyCalendarDay]' })
export class RubyCalendarDayTemplate {
  static ngTemplateContextGuard(
    _dir: RubyCalendarDayTemplate,
    _ctx: unknown,
  ): _ctx is RubyCalendarDayContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyCalendarDayContext>>(TemplateRef);
}

/** What the month view shows: the days, or the month or year grid that `jumps` opens. */
type CalendarLevel = 'days' | 'months' | 'years';

/** One button of the month or year grid. */
interface JumpCell {
  readonly value: number;
  readonly label: string;
  readonly selected: boolean;
  readonly disabled: boolean;
}

/** Years the year grid lists around today when `min` or `max` is unset. */
const YEAR_SPAN = 100;

/** Marks the row that holds the focused day, so the week strip can show only that row. */
@Directive({
  selector: '[rubyCalendarRow]',
  host: {
    class: 'ruby-cal-row',
    role: 'row',
    '[attr.data-current]': 'current() ? "" : null',
  },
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
    NgTemplateOutlet,
    NgpRovingFocusGroup,
    NgpRovingFocusItem,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    {
      // Months side by side share one preview, so the band follows the pointer across them.
      provide: RUBY_CALENDAR_HOVER,
      useFactory: () => {
        const shared = inject(RUBY_CALENDAR_HOVER, { optional: true, skipSelf: true });
        if (shared !== null) {
          return shared;
        }
        return signal<Date | null>(null);
      },
    },
  ],
  host: {
    class: 'ruby-cal',
    '[attr.data-view]': 'view()',
    '[attr.data-level]': 'level()',
    '[attr.data-page]': 'page?.index() ?? null',
  },
  template: `
    <ng-template #titleText>
      <ruby-content-swap
        [key]="title()"
        [direction]="dir()"
        distance="14px"
        >{{ title() }}</ruby-content-swap
      >
    </ng-template>
    <ng-template #previousMonth>
      <button
        type="button"
        class="ruby-cal-nav"
        ngpDatePickerPreviousMonth
        [attr.aria-label]="labels.previousMonth"
      >
        <ruby-icon [icon]="prev" />
      </button>
    </ng-template>
    <ng-template #nextMonth>
      <button
        type="button"
        class="ruby-cal-nav"
        ngpDatePickerNextMonth
        [attr.aria-label]="labels.nextMonth"
      >
        <ruby-icon [icon]="next" />
      </button>
    </ng-template>
    <header class="ruby-cal-head">
      <!-- Side by side, the arrows sit on the outer edges: back on the first month, on on the last. -->
      @if (level() === 'days' && page?.index() === 0) {
        <ng-container [ngTemplateOutlet]="previousMonth" />
      }
      <h2
        class="ruby-cal-title"
        ngpDatePickerLabel
      >
        @if (jumps() && level() !== 'years') {
          <button
            type="button"
            class="ruby-cal-title-btn"
            rubyInteractive
            [attr.aria-label]="titleAction()"
            [attr.aria-expanded]="level() !== 'days'"
            (click)="zoomOut()"
          >
            <ng-container [ngTemplateOutlet]="titleText" />
          </button>
        } @else {
          <ng-container [ngTemplateOutlet]="titleText" />
        }
      </h2>
      @if (level() === 'days' && showToday()) {
        <button
          type="button"
          class="ruby-cal-today"
          rubyInteractive
          (click)="goToday($event)"
        >
          {{ labels.today }}
        </button>
      }
      @if (level() !== 'days') {
        <!-- The month and year grids step back in through the title, so they have no arrows. -->
      } @else if (view() === 'week') {
        <button
          type="button"
          class="ruby-cal-nav"
          rubyInteractive
          [attr.aria-label]="labels.previousWeek"
          (click)="shiftWeek(-1)"
        >
          <ruby-icon [icon]="prev" />
        </button>
        <button
          type="button"
          class="ruby-cal-nav"
          rubyInteractive
          [attr.aria-label]="labels.nextWeek"
          (click)="shiftWeek(1)"
        >
          <ruby-icon [icon]="next" />
        </button>
      } @else if (!page) {
        <ng-container [ngTemplateOutlet]="previousMonth" />
        <ng-container [ngTemplateOutlet]="nextMonth" />
      } @else if (page.index() === page.count() - 1) {
        <ng-container [ngTemplateOutlet]="nextMonth" />
      }
    </header>
    @if (level() !== 'days') {
      <div
        class="ruby-cal-jump"
        role="group"
        ngpRovingFocusGroup
        ngpRovingFocusGroupOrientation="horizontal"
        [attr.data-level]="level()"
        [attr.aria-label]="level() === 'months' ? labels.month : labels.year"
        (keydown)="jumpKey($event)"
      >
        @for (cell of jumpCells(); track cell.value) {
          <button
            type="button"
            class="ruby-cal-jump-cell"
            ngpRovingFocusItem
            [ngpRovingFocusItemDisabled]="cell.disabled"
            [disabled]="cell.disabled"
            [attr.aria-pressed]="cell.selected"
            [attr.data-selected]="cell.selected ? '' : null"
            (click)="jumpTo(cell.value, $event)"
          >
            {{ cell.label }}
          </button>
        }
      </div>
    }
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
        (pointerleave)="leaveGrid($event)"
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
            >
              @if (dayTemplate(); as day) {
                <ng-container
                  [ngTemplateOutlet]="day"
                  [ngTemplateOutletContext]="dayContext(date)"
                />
              } @else {
                {{ digits().format(date.getDate()) }}
              }
            </button>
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
  /** Marks the focused day `autofocus`, so a popover or sheet that opens the calendar focuses it. */
  readonly autofocus = input(false, { transform: booleanAttribute });
  /** Custom content for each day button. */
  readonly dayTemplate = input<TemplateRef<RubyCalendarDayContext>>();
  /** The title opens a month grid, and from there a year grid, to jump far. */
  readonly jumps = input(false, { transform: booleanAttribute });

  private readonly single = injectDatePickerState<Date>({ optional: true });
  private readonly range = injectDateRangePickerState<Date>({ optional: true });
  private readonly state = computed(() => (this.single() ?? this.range())!);
  readonly isRange = !!this.range();
  /** This month's place among months shown side by side, if it is one of them. */
  protected readonly page = inject(RubyRangeMonth, { self: true, optional: true });
  private readonly pages = inject(RUBY_RANGE_PAGES, { optional: true });

  readonly focused = computed(() => this.state().focusedDate());
  /** The day under the pointer, for the range preview. */
  readonly hover = inject(RUBY_CALENDAR_HOVER);

  private readonly locale = injectRubyLocale();
  protected readonly digits = computed(() => rubyNumberFormat(this.locale()));
  private readonly motion = inject(RubyMotion);
  private readonly injector = inject(Injector);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly prev = rubyChevronLeft;
  protected readonly next = rubyChevronRight;

  protected readonly level = signal<CalendarLevel>('days');
  protected readonly title = computed(() => {
    const focused = this.focused();
    switch (this.level()) {
      case 'months':
        return rubyDateFormat(this.locale(), { year: 'numeric' }).format(focused);
      case 'years': {
        const years = this.yearRange();
        return rubyDateFormat(this.locale(), { year: 'numeric' }).formatRange(
          new Date(years[0], 0, 1),
          new Date(years[1], 0, 1),
        );
      }
      case 'days':
        return rubyDateFormat(this.locale(), {
          month: 'long',
          year: 'numeric',
        }).format(focused);
    }
  });
  /** The title button's name: what it shows, then what it opens. */
  protected readonly titleAction = computed(() => {
    const action = this.level() === 'days' ? this.labels.chooseMonth : this.labels.chooseYear;
    return `${this.title()}, ${action}`;
  });
  protected readonly weekdays = computed(() => {
    const first = this.state().firstDayOfWeek() % 7;
    const format = rubyDateFormat(this.locale(), { weekday: 'narrow' });
    // 2026-01-04 is a Sunday.
    return Array.from({ length: 7 }, (_, i) =>
      format.format(new Date(2026, 0, 4 + ((first + i) % 7))),
    );
  });

  /** What the grid shows: a month, or one week in the strip. Changes play the swap. */
  private readonly shown = computed(() =>
    periodOf(this.focused(), this.view(), this.state().firstDayOfWeek()),
  );
  /** Shows a shortcut back to today when the user has navigated to another month or week. */
  protected readonly showToday = computed(() => {
    const state = this.state();
    if (state.disabled()) {
      return false;
    }
    const view = this.view();
    const first = state.firstDayOfWeek();
    const todayPage = periodOf(startOfDay(new Date()), view, first);
    if (this.shown() === todayPage) {
      return false;
    }
    // Side by side, only the first month offers it, and only while today is in none of them.
    if (this.page && this.pages) {
      const shownFirst = this.pages.first();
      if (
        this.page.index() > 0 ||
        (todayPage >= shownFirst && todayPage < shownFirst + this.pages.count())
      ) {
        return false;
      }
    }
    const min = state.min();
    if (min && periodOf(min, view, first) > todayPage) {
      return false;
    }
    const max = state.max();
    if (max && periodOf(max, view, first) < todayPage) {
      return false;
    }
    return true;
  });
  /** Where the last view change arrives from on screen: 1 the right, -1 the left. */
  protected readonly dir = linkedSignal<number, number>({
    source: this.shown,
    computation: (view, prev) => {
      if (!prev) {
        return 1;
      }
      const time = Math.sign(view - prev.source);
      return nonZeroOr(isRtl(this.host) ? -time : time, prev.value);
    },
  });

  private readonly viewport = viewChild.required<ElementRef<HTMLElement>>('viewport');
  private readonly grid = viewChild.required<unknown, ElementRef<HTMLElement>>('grid', {
    read: ElementRef,
  });
  protected readonly rangeRows = viewChildren(RubyRangeRow);

  /** The first and last year the year grid lists. */
  private readonly yearRange = computed((): [number, number] => {
    const state = this.state();
    const now = new Date().getFullYear();
    return [
      state.min()?.getFullYear() ?? now - YEAR_SPAN,
      state.max()?.getFullYear() ?? now + YEAR_SPAN,
    ];
  });
  protected readonly jumpCells = computed((): readonly JumpCell[] => {
    const focused = this.focused();
    const state = this.state();
    const [min, max] = [state.min(), state.max()];
    if (this.level() === 'months') {
      const year = focused.getFullYear();
      const format = rubyDateFormat(this.locale(), { month: 'short' });
      return Array.from({ length: 12 }, (_, month) => ({
        value: month,
        label: format.format(new Date(year, month, 1)),
        selected: month === focused.getMonth(),
        disabled:
          (!!min && year * 12 + month < min.getFullYear() * 12 + min.getMonth()) ||
          (!!max && year * 12 + month > max.getFullYear() * 12 + max.getMonth()),
      }));
    }
    const [first, last] = this.yearRange();
    const format = rubyDateFormat(this.locale(), { year: 'numeric' });
    return Array.from({ length: last - first + 1 }, (_, i) => ({
      value: first + i,
      label: format.format(new Date(first + i, 0, 1)),
      selected: first + i === focused.getFullYear(),
      disabled: false,
    }));
  });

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
        const page = this.shown();
        // Re-snapshot whenever what the grid draws changes, so the leaving copy is current. Not on
        // hover: the pointer leaves the grid (clearing the preview) before it reaches an arrow.
        this.single()?.date();
        this.range()?.startDate();
        this.range()?.endDate();
        if (this.isRange) {
          this.focused();
        }
        const days = this.level() === 'days';
        untracked(() => {
          const viewport = this.viewport().nativeElement;
          const grid = this.grid().nativeElement;
          const fromHeight =
            viewport.getAnimations().length > 0 ? layoutSize(viewport)[1] : snap?.hostHeight;
          cancelAnimations(viewport);
          const nextSnap = snapshotSwap(viewport, grid);
          if (snap && fromHeight !== undefined && !this.motion.instant()) {
            const from = { ...snap, hostHeight: fromHeight };
            const duration = this.motion.ms(RUBY_DURATION.move);
            if (days && page !== shown) {
              playSwap(viewport, grid, from, {
                dir: this.dir(),
                axis: 'x',
                distance: '40%',
                duration,
                easing: RUBY_EASE.io,
                animateHeight: true,
              });
            } else {
              // Another year in the jump grid, or a pick while the last swap still resizes.
              animateHostSize(viewport, from, duration, true);
            }
          }
          shown = page;
          snap = nextSnap;
        });
      },
    });
  }

  /** The title steps out: days to months, months to years. */
  protected zoomOut(): void {
    this.showLevel(this.level() === 'days' ? 'months' : 'years');
  }

  /** A month or year from the grid: focus moves there and the view steps back in. */
  protected jumpTo(value: number, event: MouseEvent): void {
    const focused = this.focused();
    const months = this.level() === 'months';
    const [year, month] = months ? [focused.getFullYear(), value] : [value, focused.getMonth()];
    const lastDay = new Date(year, month + 1, 0).getDate();
    const target = this.clamp(new Date(year, month, Math.min(focused.getDate(), lastDay)));
    this.state().setFocusedDate(
      target,
      event.detail === 0 ? 'keyboard' : 'mouse',
      dayKey(target) < dayKey(focused) ? 'backward' : 'forward',
    );
    this.showLevel(months ? 'days' : 'months');
  }

  /** Up and Down move a row in the month and year grids; Escape returns to the days. */
  protected jumpKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.showLevel('days');
      return;
    }
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') {
      return;
    }
    event.preventDefault();
    const cells = [...requireElement(event.currentTarget, Element).children];
    const columns = this.level() === 'months' ? 3 : 4;
    const from = cells.indexOf(requireElement(event.target, Element));
    const next = cells[from + (event.key === 'ArrowDown' ? columns : -columns)];
    if (next instanceof HTMLButtonElement && !next.disabled) {
      next.focus();
    }
  }

  private showLevel(level: CalendarLevel): void {
    this.level.set(level);
    afterNextRender(
      () => {
        const selector =
          level === 'days'
            ? '.ruby-cal-day[tabindex="0"]'
            : '.ruby-cal-jump-cell[data-selected], .ruby-cal-jump-cell:not(:disabled)';
        const target = this.host.querySelector<HTMLElement>(selector);
        target?.focus();
        // Centres the picked year in the scrolling list without scrolling the page around it.
        const list = target?.parentElement;
        if (level === 'years' && target && list) {
          list.scrollTop = target.offsetTop - (list.clientHeight - target.offsetHeight) / 2;
        }
      },
      { injector: this.injector },
    );
  }

  /** Keeps a jump inside `min` and `max`. */
  private clamp(date: Date): Date {
    const state = this.state();
    const [min, max] = [state.min(), state.max()];
    if (min && dayKey(date) < dayKey(min)) {
      return startOfDay(min);
    }
    if (max && dayKey(date) > dayKey(max)) {
      return startOfDay(max);
    }
    return date;
  }

  protected dayContext(date: Date): RubyCalendarDayContext {
    const state = this.state();
    const min = state.min();
    const max = state.max();
    return {
      $implicit: date,
      day: this.digits().format(date.getDate()),
      today: sameDay(date, new Date()),
      selected: state.isSelected(date),
      disabled:
        state.disabled() ||
        (!!min && dayKey(date) < dayKey(min)) ||
        (!!max && dayKey(date) > dayKey(max)) ||
        state.dateDisabled()(date),
      outside:
        this.view() === 'month' &&
        (date.getMonth() !== this.focused().getMonth() ||
          date.getFullYear() !== this.focused().getFullYear()),
    };
  }

  protected goToday(event: MouseEvent): void {
    const today = startOfDay(new Date());
    const todayPage = periodOf(today, this.view(), this.state().firstDayOfWeek());
    this.state().setFocusedDate(
      today,
      event.detail === 0 ? 'keyboard' : 'mouse',
      this.shown() < todayPage ? 'forward' : 'backward',
    );
  }

  protected shiftWeek(step: number): void {
    this.state().setFocusedDate(
      addDays(this.focused(), 7 * step),
      'mouse',
      step > 0 ? 'forward' : 'backward',
    );
  }

  /** The day the keyboard is on; side by side, only in the month that holds it. */
  protected isFocused(date: Date): boolean {
    return sameDay(date, this.focused()) && (this.page?.active() ?? true);
  }

  /**
   * The preview clears when the pointer leaves the grid, except across the gap to the next month
   * side by side: that row clears it when the pointer leaves all months.
   */
  protected leaveGrid(event: PointerEvent): void {
    const to = event.relatedTarget;
    if (
      to instanceof Element &&
      to.classList.contains('ruby-cal-months') &&
      to.contains(this.host)
    ) {
      return;
    }
    this.hover.set(null);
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
 * focuses the day, for use inside a popover or sheet.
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
    [dayTemplate]="day()"
    [jumps]="jumps()"
  />`,
  styleUrl: './calendar.scss',
})
export class RubyCalendar {
  readonly view = input<RubyCalendarView>('month');
  readonly bare = input(false, { transform: booleanAttribute });
  /** Focuses the picked (or focused) day when the calendar opens in a popover or sheet. */
  readonly autofocus = input(false, { transform: booleanAttribute });
  /** Custom content for each day button; a projected `ng-template[rubyCalendarDay]` does the same. */
  readonly dayTemplate = input<TemplateRef<RubyCalendarDayContext>>();
  /** The month title opens month and year grids for jumping far. */
  readonly jumps = input(false, { transform: booleanAttribute });
  private readonly projectedDay = contentChild(RubyCalendarDayTemplate);
  protected readonly day = computed(() => this.dayTemplate() ?? this.projectedDay()?.template);

  constructor() {
    inject(NgpDatePickerStateToken).update(wholeDayMin);
  }
}

/**
 * A month grid for picking a start and an end, on ng-primitives date range picker. The ends are
 * ruby discs and a tinted pill band joins them. While only the start is picked, the band previews
 * the range to the day under the pointer.
 *
 *   <ruby-range-calendar [(startDate)]="from" [(endDate)]="to" />
 *   <ruby-range-calendar [months]="2" [(startDate)]="from" [(endDate)]="to" />   two months side by side
 */
@Component({
  selector: 'ruby-range-calendar',
  imports: [RubyCalendarMonth, RubyRangeMonth],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    CALENDAR_CONFIG,
    { provide: RUBY_RANGE_PAGES, useExisting: forwardRef(() => RubyRangeCalendar) },
    { provide: RUBY_CALENDAR_HOVER, useFactory: () => signal<Date | null>(null) },
  ],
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
  template: `
    @if (months() === 1) {
      <ruby-calendar-month
        [autofocus]="autofocus()"
        [dayTemplate]="day()"
        [jumps]="jumps()"
      />
    } @else {
      <div
        class="ruby-cal-months"
        (pointerleave)="hover.set(null)"
      >
        @for (index of pageIndexes(); track index) {
          <ruby-calendar-month
            [rubyRangeMonth]="index"
            [autofocus]="autofocus()"
            [dayTemplate]="day()"
            [jumps]="jumps()"
          />
        }
      </div>
    }
  `,
  styleUrl: './calendar.scss',
})
export class RubyRangeCalendar implements RubyRangePages {
  readonly bare = input(false, { transform: booleanAttribute });
  /** Focuses the start (or focused) day when the calendar opens in a popover or sheet. */
  readonly autofocus = input(false, { transform: booleanAttribute });
  /** Custom content for each day button; a projected `ng-template[rubyCalendarDay]` does the same. */
  readonly dayTemplate = input<TemplateRef<RubyCalendarDayContext>>();
  /** The month title opens month and year grids for jumping far. */
  readonly jumps = input(false, { transform: booleanAttribute });
  /**
   * Months side by side. With 2, both are live: a range can start in one and end in the other,
   * and the arrows on the outer edges move both a month. They stack when there is no room.
   */
  readonly months = input<RubyCalendarMonths>(1);
  private readonly projectedDay = contentChild(RubyCalendarDayTemplate);
  protected readonly day = computed(() => this.dayTemplate() ?? this.projectedDay()?.template);

  protected readonly hover = inject(RUBY_CALENDAR_HOVER);
  private readonly state = injectDateRangePickerState<Date>();
  readonly count = computed(() => this.months());
  readonly focus = computed(() => this.state().focusedDate());
  readonly first = linkedSignal<{ page: number; count: number }, number>({
    source: () => ({ page: monthNumber(this.focus()), count: this.count() }),
    computation: ({ page, count }, previous) => firstPage(page, count, previous?.value),
  });
  protected readonly pageIndexes = computed(() =>
    Array.from({ length: this.count() }, (_, i) => i),
  );

  constructor() {
    inject(NgpDateRangePickerStateToken).update(wholeDayMin);
  }
}

export const RubyCalendarImports = [
  RubyCalendar,
  RubyRangeCalendar,
  RubyCalendarDayTemplate,
] as const;

/**
 * ng-primitives compares `min` with each day's midnight, so a `min` with a time of day, such as
 * `new Date()`, would block its own day.
 */
function wholeDayMin<S extends { readonly min: Signal<unknown> }>(state: S): S {
  const { min } = state;
  return {
    ...state,
    min: computed(() => {
      const date = min();
      return date instanceof Date ? startOfDay(date) : date;
    }),
  };
}

function periodOf(d: Date, view: RubyCalendarView, firstDayOfWeek: number): number {
  if (view !== 'week') {
    return d.getFullYear() * 12 + d.getMonth();
  }
  // Counted in UTC days, which are all 24 hours long; a local week that changes the clocks is not.
  const start = startOfWeek(d, firstDayOfWeek);
  return Math.floor(Date.UTC(start.getFullYear(), start.getMonth(), start.getDate()) / 864e5 / 7);
}
