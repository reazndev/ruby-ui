import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  ElementRef,
  inject,
  input,
  linkedSignal,
  model,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { transformToFirstDayOfWeekNumber } from 'ng-primitives/date-picker';
import { NgpFormControl } from 'ng-primitives/form-field';
import type { NgpPlacement } from 'ng-primitives/portal';

import { RubyCalendarDayTemplate, type RubyCalendarMonths, RubyRangeCalendar } from './calendar';
import {
  blocked,
  dateDirection,
  dateParts,
  dateSpecs,
  displayFormat,
  formDate,
  narrowScreen,
  OVERLAY_IMPORTS,
  RubyPickSheet,
  segmentsDate,
  syncOpen,
} from './date-picker-shared';
import { addDays, appFirstDayOfWeek, dayKey, sameDay, startOfDay } from './dates';
import { RubySegments } from './segments';
import { RubyButton } from '../actions/button';
import { provideValueAccessor, RubyFormControl } from '../choice/form-control';
import { RubyField } from '../fields/field';
import { injectRubyDefaults } from '../foundations/config/defaults';
import { type RubyLabels } from '../foundations/config/labels';
import { injectRubyLocale, rubyDateFormat } from '../foundations/config/locale';
import { RubyInteractive } from '../foundations/interactions/interactive';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { relatedNode } from '../foundations/targets';
import { rubyCalendar, rubyX } from '../icons/icons';
import { RubyDialogTrigger } from '../overlays/dialog';
import { RubyPopoverTrigger } from '../overlays/popover';
import { injectLabelOr, injectRubyLabels } from '../services/labels';

export interface RubyRangePreset {
  readonly label: string;
  readonly start: Date;
  readonly end: Date;
}

export interface RubyDateRange {
  readonly start: Date;
  readonly end: Date;
}

/** A preset in the range picker's side list. */
interface RangePreset {
  readonly label: string;
  readonly range: () => [Date, Date];
}

const rangePresets = (labels: RubyLabels): readonly RangePreset[] => [
  {
    label: labels.presetLast7Days,
    range: () => [addDays(new Date(), -6), startOfDay(new Date())],
  },
  {
    label: labels.presetLast30Days,
    range: () => [addDays(new Date(), -29), startOfDay(new Date())],
  },
  {
    label: labels.presetThisMonth,
    range: () => {
      const now = new Date();
      return [
        new Date(now.getFullYear(), now.getMonth(), 1),
        new Date(now.getFullYear(), now.getMonth() + 1, 0),
      ];
    },
  },
  {
    label: labels.presetNext2Weeks,
    range: () => [startOfDay(new Date()), addDays(new Date(), 13)],
  },
];

/**
 * - `presets`: a button; the popover adds common ranges next to the calendar.
 * - `field`: a −1 field showing the range; the popover holds the range calendar.
 * - `segments`: start and end typed in place as day, month and year; the calendar button sits at the end.
 */
export type RubyDateRangePickerLook = 'presets' | 'field' | 'segments';

/**
 * A field that opens a range calendar: pick the start, then the end. The band previews the range
 * under the pointer. Closes once both ends are picked. A bottom sheet on narrow screens.
 *
 *   <ruby-date-range-picker [(start)]="from" [(end)]="to" aria-label="Dates" />
 *   <ruby-date-range-picker look="segments" [(start)]="from" [(end)]="to" />   type both ends
 *   <ruby-date-range-picker [months]="2" [(start)]="from" [(end)]="to" />       two months side by side
 */
@Component({
  selector: 'ruby-date-range-picker',
  imports: [
    OVERLAY_IMPORTS,
    NgpFormControl,
    RubyButton,
    RubyShape,
    RubyLayer,
    RubyInteractive,
    RubyRangeCalendar,
    RubyField,
    RubySegments,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideValueAccessor(() => RubyDateRangePicker)],
  host: {
    class: 'ruby-date-picker ruby-date-range-picker',
    '[attr.data-look]': 'look()',
    '[attr.data-clearable]': 'showClear() ? "" : null',
  },
  template: `
    <ng-template #face>
      <ruby-icon [icon]="calendarIcon" />
      @if (look() !== 'segments') {
        <span
          class="ruby-date-text"
          [class.ruby-date-placeholder]="!start()"
          >{{ text() || placeholder() }}</span
        >
      }
    </ng-template>
    <ng-template #clearButton>
      @if (showClear()) {
        <button
          rubyIconButton
          type="button"
          size="sm"
          round
          class="ruby-date-clear"
          [icon]="clearIcon"
          [attr.data-empty]="hasValue() ? null : ''"
          [attr.tabindex]="hasValue() ? 0 : -1"
          [attr.aria-hidden]="!hasValue() || null"
          [aria-label]="labels.clear"
          (click)="clear()"
        ></button>
      }
    </ng-template>

    @if (look() === 'segments') {
      <ruby-field
        class="ruby-date-segments"
        ngpFormControl
        role="group"
        [ngpFormControlDisabled]="isDisabled()"
        [attr.aria-label]="label()"
        [attr.aria-required]="formRequired()"
        [attr.aria-invalid]="showInvalid() || null"
      >
        <ruby-segments
          [attr.aria-label]="labels.startDate"
          [attr.dir]="direction()"
          [specs]="specs()"
          [values]="startParts()"
          (valuesChange)="typedStart($event)"
          [disabled]="isDisabled()"
          [readonly]="readonly()"
        />
        <span
          class="ruby-date-range-sep"
          aria-hidden="true"
          >–</span
        >
        <span class="ruby-date-end">
          <ruby-segments
            [attr.aria-label]="labels.endDate"
            [attr.dir]="direction()"
            [specs]="specs()"
            [values]="endParts()"
            (valuesChange)="typedEnd($event)"
            [disabled]="isDisabled()"
            [readonly]="readonly()"
          />
          <ng-container [ngTemplateOutlet]="clearButton" />
          @if (narrow()) {
            <button
              type="button"
              class="ruby-date-open"
              rubyInteractive
              [rubyInteractiveDisabled]="isDisabled()"
              [attr.aria-label]="calendarLabel()"
              [disabled]="isDisabled()"
              [rubyDialogTrigger]="sheet"
              (rubyDialogTriggerOpened)="setShown(true)"
              (rubyDialogTriggerClosed)="setShown(false)"
            >
              <ng-container [ngTemplateOutlet]="face" />
            </button>
          } @else {
            <button
              type="button"
              class="ruby-date-open"
              rubyInteractive
              [rubyInteractiveDisabled]="isDisabled()"
              [attr.aria-label]="calendarLabel()"
              [disabled]="isDisabled()"
              [rubyPopoverTrigger]="pop"
              (rubyPopoverTriggerOpenChange)="setShown($event)"
              [rubyPopoverTriggerPlacement]="placement() ?? 'bottom-end'"
            >
              <ng-container [ngTemplateOutlet]="face" />
            </button>
          }
        </span>
      </ruby-field>
    } @else if (look() === 'presets') {
      @if (narrow()) {
        <button
          rubyButton
          ngpFormControl
          [ngpFormControlDisabled]="isDisabled()"
          [disabled]="isDisabled()"
          [attr.aria-label]="label()"
          [attr.aria-required]="formRequired()"
          [attr.aria-invalid]="showInvalid() || null"
          [rubyDialogTrigger]="sheet"
          (rubyDialogTriggerOpened)="setShown(true)"
          (rubyDialogTriggerClosed)="setShown(false)"
        >
          <ng-container [ngTemplateOutlet]="face" />
        </button>
      } @else {
        <button
          rubyButton
          ngpFormControl
          [ngpFormControlDisabled]="isDisabled()"
          [disabled]="isDisabled()"
          [attr.aria-label]="label()"
          [attr.aria-required]="formRequired()"
          [attr.aria-invalid]="showInvalid() || null"
          [rubyPopoverTrigger]="pop"
          (rubyPopoverTriggerOpenChange)="setShown($event)"
          [rubyPopoverTriggerPlacement]="placement() ?? 'bottom-start'"
        >
          <ng-container [ngTemplateOutlet]="face" />
        </button>
      }
    } @else {
      @if (narrow()) {
        <button
          type="button"
          class="ruby-date-field"
          rubyShape
          rubyInteractive
          rubyLayer="-1"
          ngpFormControl
          [ngpFormControlDisabled]="isDisabled()"
          [disabled]="isDisabled()"
          [attr.aria-label]="label()"
          [attr.aria-required]="formRequired()"
          [attr.aria-invalid]="showInvalid() || null"
          [rubyDialogTrigger]="sheet"
          (rubyDialogTriggerOpened)="setShown(true)"
          (rubyDialogTriggerClosed)="setShown(false)"
        >
          <ng-container [ngTemplateOutlet]="face" />
        </button>
      } @else {
        <button
          type="button"
          class="ruby-date-field"
          rubyShape
          rubyInteractive
          rubyLayer="-1"
          ngpFormControl
          [ngpFormControlDisabled]="isDisabled()"
          [disabled]="isDisabled()"
          [attr.aria-label]="label()"
          [attr.aria-required]="formRequired()"
          [attr.aria-invalid]="showInvalid() || null"
          [rubyPopoverTrigger]="pop"
          (rubyPopoverTriggerOpenChange)="setShown($event)"
          [rubyPopoverTriggerPlacement]="placement() ?? 'bottom-start'"
        >
          <ng-container [ngTemplateOutlet]="face" />
        </button>
      }
    }
    @if (look() !== 'segments') {
      <ng-container [ngTemplateOutlet]="clearButton" />
    }

    <ng-template
      #body
      let-done="done"
    >
      <div
        #panel
        class="ruby-date-panel"
        (focusout)="focusLeft($event)"
      >
        @if (look() === 'presets') {
          <ruby-list
            class="ruby-date-presets"
            role="group"
            [attr.aria-label]="labels.quickRanges"
          >
            @for (p of quickPicks(); track p.label) {
              <button
                type="button"
                rubyListItem
                [selected]="isPicked(p)"
                [disabled]="isBlocked(p)"
                (click)="preset(p); done()"
              >
                {{ p.label }}
              </button>
            }
          </ruby-list>
        }
        <ruby-range-calendar
          bare
          autofocus
          [firstDayOfWeek]="firstDayOfWeek()"
          [min]="min()"
          [max]="max()"
          [dateDisabled]="dateDisabled()"
          [startDate]="start()"
          [endDate]="end()"
          [dayTemplate]="dayTemplate()?.template"
          [jumps]="jumps()"
          [months]="months()"
          (startDateChange)="started($event)"
          (endDateChange)="ended($event, done)"
        />
      </div>
    </ng-template>
    <ng-template #pop>
      <ruby-popover class="ruby-date-pop"
        ><ng-container
          [ngTemplateOutlet]="body"
          [ngTemplateOutletContext]="{ done: hide }"
      /></ruby-popover>
    </ng-template>
    <ng-template
      #sheet
      let-close="close"
    >
      <ruby-drawer
        rubyPickSheet
        class="ruby-date-sheet"
        [label]="label() || labels.pickDates"
        ><ng-container
          [ngTemplateOutlet]="body"
          [ngTemplateOutletContext]="{ done: close }"
      /></ruby-drawer>
    </ng-template>
  `,
  styleUrl: './date-picker.scss',
})
export class RubyDateRangePicker extends RubyFormControl<RubyDateRange | null> {
  protected readonly empty = null;
  protected readonly control = signal<RubyDateRange | null>(null);

  protected readonly labels = injectRubyLabels();
  readonly start = model<Date | undefined>(undefined);
  readonly end = model<Date | undefined>(undefined);
  readonly look = input<RubyDateRangePickerLook>('presets');
  /**
   * Where the popup opens: a side, plus `-start` or `-end` to align it there (centred without).
   * Unset, it opens below, lined up with the calendar button in the `segments` look and the start otherwise.
   */
  readonly placement = input<NgpPlacement>();
  /** Shown while no range is set. Default "Pick dates". */
  readonly placeholderOverride = input<string>(undefined, { alias: 'placeholder' });
  readonly label = input<string | undefined>(undefined, {
    alias: 'aria-label',
  });
  readonly min = input<Date>();
  readonly max = input<Date>();
  readonly dateDisabled = input<(date: Date) => boolean>(() => false);
  /** 1 (Monday) … 7 (Sunday). Default Monday, or the app's `provideDatePickerConfig`. */
  readonly firstDayOfWeek = input(appFirstDayOfWeek(), {
    transform: transformToFirstDayOfWeekNumber,
  });
  /**
   * How the trigger shows each end, as `Intl.DateTimeFormat` options in the current locale.
   * Default `provideRuby({ dates: { displayFormat } })`, else month and day ("Nov 19 – 24").
   */
  readonly displayFormat = input<Intl.DateTimeFormatOptions>();
  /** A button at the end of the trigger that empties the range. */
  readonly clearable = input(injectRubyDefaults('dateRangePicker').clearable ?? false, {
    transform: booleanAttribute,
  });
  /** Whether the calendar is open. Bind `[(open)]` to open or close it from code. */
  readonly open = model(false);
  /** The calendar's month title opens month and year grids for jumping far. */
  readonly jumps = input(false, { transform: booleanAttribute });
  /** Months side by side in the calendar; with 2 they stack where the popup or sheet is narrow. */
  readonly months = input<RubyCalendarMonths>(1);

  protected readonly narrow = narrowScreen();
  protected readonly calendarIcon = rubyCalendar;
  protected readonly clearIcon = rubyX;
  readonly presets = input<readonly RubyRangePreset[]>();
  protected readonly quickPicks = computed<readonly RangePreset[]>(
    () =>
      this.presets()?.map(({ label, start, end }) => ({
        label,
        range: (): [Date, Date] => [start, end],
      })) ?? rangePresets(this.labels),
  );
  protected readonly dayTemplate = contentChild(RubyCalendarDayTemplate);
  readonly placeholder = injectLabelOr(this.placeholderOverride, 'pickDates');
  private readonly locale = injectRubyLocale();
  private readonly popover = viewChild(RubyPopoverTrigger);
  private readonly sheetTrigger = viewChild(RubyDialogTrigger);
  private readonly sheet = viewChild(RubyPickSheet);
  protected readonly setShown = syncOpen(this.open, this.isDisabled, () => {
    const sheetTrigger = this.sheetTrigger();
    return (
      this.popover() ??
      (sheetTrigger && {
        show: () => sheetTrigger.show(),
        hide: () => this.sheet()?.close(),
      })
    );
  });
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly calendarLabel = computed(() =>
    [this.labels.openCalendar, this.label()].filter(Boolean).join(', '),
  );

  private readonly format = displayFormat(this.displayFormat, {
    month: 'short',
    day: 'numeric',
  });
  protected readonly text = computed(() => {
    const [a, b] = [formDate(this.start()), formDate(this.end())];
    if (!a) {
      return '';
    }
    const format = rubyDateFormat(this.locale(), this.format());
    if (!b || dayKey(a) === dayKey(b)) {
      return format.format(a);
    }
    return a <= b ? format.formatRange(a, b) : '';
  });

  /** Day, month and year segments in the locale's order, for each end. */
  protected readonly specs = computed(() => dateSpecs(this.locale(), this.labels));
  protected readonly direction = computed(() => dateDirection(this.locale()));
  protected readonly startParts = linkedSignal(() =>
    dateParts(this.specs(), formDate(this.start())),
  );
  protected readonly endParts = linkedSignal(() => dateParts(this.specs(), formDate(this.end())));
  protected readonly hasValue = computed(
    () =>
      !!this.start() ||
      !!this.end() ||
      [...this.startParts(), ...this.endParts()].some((p) => p !== null),
  );
  protected readonly showClear = computed(
    () => this.clearable() && !this.isDisabled() && !this.readonly(),
  );

  override writeValue(value: RubyDateRange | null | undefined): void {
    super.writeValue(value);
    this.start.set(formDate(value?.start));
    this.end.set(formDate(value?.end));
  }

  protected override focusLeft(event: FocusEvent): void {
    const next = relatedNode(event.relatedTarget);
    // Removing the sheet briefly leaves focus on the document before the trigger regains it.
    if (!next && this.narrow() && event.currentTarget !== this.host) {
      return;
    }
    if (this.host.contains(next) || this.panel()?.nativeElement.contains(next) === true) {
      return;
    }
    super.focusLeft(event);
  }

  protected started(start: Date | undefined): void {
    if (this.readonly()) {
      return;
    }
    this.start.set(start);
    this.end.set(undefined);
    if (this.control()) {
      this.commit(null);
    }
  }

  protected isBlocked(p: RangePreset): boolean {
    const [start, end] = p.range();
    return dayKey(start) > dayKey(end) || blocked(this, start) || blocked(this, end);
  }

  protected readonly hide = (): undefined => void this.popover()?.hide();

  /** Both ends picked: done. */
  protected ended(end: Date | undefined, done: () => void): void {
    if (this.readonly()) {
      return;
    }
    this.end.set(end);
    const start = this.start();
    if (start && end) {
      this.commit({ start, end });
      done();
    }
  }

  protected isPicked(p: RangePreset): boolean {
    const [a, b] = p.range();
    return sameDay(a, this.start()) && sameDay(b, this.end());
  }

  protected preset(p: RangePreset): void {
    if (this.readonly()) {
      return;
    }
    const [a, b] = p.range();
    this.start.set(a);
    this.end.set(b);
    this.commit({ start: a, end: b });
  }

  /** Empties both ends and any partly typed segments, then focuses the trigger again. */
  protected clear(): void {
    this.typedRange(
      this.startParts().map(() => null),
      this.endParts().map(() => null),
    );
    this.focus();
  }

  protected typedStart(parts: Array<number | null>): void {
    this.typedRange(parts, this.endParts());
  }

  protected typedEnd(parts: Array<number | null>): void {
    this.typedRange(this.startParts(), parts);
  }

  /**
   * Typed ends set the range once both are whole, valid dates and the end is not before the start.
   * Until then the form value is null; the segments keep what was typed.
   */
  private typedRange(startParts: Array<number | null>, endParts: Array<number | null>): void {
    if (this.readonly()) {
      return;
    }
    const specs = this.specs();
    const start = segmentsDate(specs, startParts, this);
    const typedEnd = segmentsDate(specs, endParts, this);
    const end = start && typedEnd && dayKey(typedEnd) >= dayKey(start) ? typedEnd : undefined;
    this.start.set(start);
    this.end.set(end);
    if (start && end) {
      this.commit({ start, end });
    } else if (this.control()) {
      this.commit(null);
    }
    this.startParts.set(startParts);
    this.endParts.set(endParts);
  }
}
