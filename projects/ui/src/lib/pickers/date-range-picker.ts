import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  LOCALE_ID,
  model,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { transformToFirstDayOfWeekNumber } from 'ng-primitives/date-picker';
import { NgpFormControl } from 'ng-primitives/form-field';
import { NgpPopoverTrigger } from 'ng-primitives/popover';
import type { NgpPlacement } from 'ng-primitives/portal';

import { RubyRangeCalendar } from './calendar';
import { blocked, formDate, narrowScreen, OVERLAY_IMPORTS } from './date-picker-shared';
import { addDays, appFirstDayOfWeek, dayKey, sameDay, startOfDay } from './dates';
import { RubyButton } from '../actions/button';
import { provideValueAccessor, RubyFormControl } from '../choice/form-control';
import { type RubyLabels } from '../foundations/config/labels';
import { RubyInteractive } from '../foundations/interactions/interactive';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { rubyCalendar } from '../icons/icons';
import { injectRubyLabels } from '../services/labels';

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
  { label: labels.presetLast7Days, range: () => [addDays(new Date(), -6), startOfDay(new Date())] },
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
 */
export type RubyDateRangePickerLook = 'presets' | 'field';

/**
 * A field that opens a range calendar: pick the start, then the end. The band previews the range
 * under the pointer. The calendar opens in a centered dialog on narrow screens.
 *
 *   <ruby-date-range-picker [(start)]="from" [(end)]="to" aria-label="Dates" />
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
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideValueAccessor(() => RubyDateRangePicker)],
  host: { class: 'ruby-date-picker ruby-date-range-picker', '[attr.data-look]': 'look()' },
  template: `
    <ng-template #face>
      <ruby-icon [icon]="calendarIcon" />
      <span
        class="ruby-date-text"
        [class.ruby-date-placeholder]="!start()"
        >{{ text() || placeholder() }}</span
      >
    </ng-template>

    @if (look() === 'presets') {
      @if (narrow()) {
        <button
          rubyButton
          ngpFormControl
          [ngpFormControlDisabled]="isDisabled()"
          [disabled]="isDisabled()"
          [attr.aria-label]="label()"
          [attr.aria-required]="formRequired()"
          [attr.aria-invalid]="showInvalid() || null"
          [rubyDialogTrigger]="dialog"
          ><ng-container [ngTemplateOutlet]="face"
        /></button>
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
          [rubyPopoverTriggerPlacement]="placement()"
          ><ng-container [ngTemplateOutlet]="face"
        /></button>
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
          [rubyDialogTrigger]="dialog"
          ><ng-container [ngTemplateOutlet]="face"
        /></button>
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
          [rubyPopoverTriggerPlacement]="placement()"
          ><ng-container [ngTemplateOutlet]="face"
        /></button>
      }
    }

    <ng-template
      #body
      let-done="done"
    >
      <div class="ruby-date-panel">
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
                >{{ p.label }}</button
              >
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
      #dialog
      let-close="close"
    >
      <ruby-dialog
        class="ruby-date-dialog"
        [attr.aria-label]="label() || labels.pickDates"
        ><ng-container
          [ngTemplateOutlet]="body"
          [ngTemplateOutletContext]="{ done: close }"
      /></ruby-dialog>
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
  /** Where the popup opens: a side, plus `-start` or `-end` to align it there (centred without). */
  readonly placement = input<NgpPlacement>('bottom-start');
  readonly placeholder = input(this.labels.pickDates);
  readonly label = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly min = input<Date>();
  readonly max = input<Date>();
  readonly dateDisabled = input<(date: Date) => boolean>(() => false);
  /** 1 (Monday) … 7 (Sunday). Default Monday, or the app's `provideDatePickerConfig`. */
  readonly firstDayOfWeek = input(appFirstDayOfWeek(), {
    transform: transformToFirstDayOfWeekNumber,
  });

  protected readonly narrow = narrowScreen();
  protected readonly calendarIcon = rubyCalendar;
  readonly presets = input<readonly RubyRangePreset[]>();
  protected readonly quickPicks = computed<readonly RangePreset[]>(
    () =>
      this.presets()?.map(({ label, start, end }) => ({
        label,
        range: (): [Date, Date] => [start, end],
      })) ?? rangePresets(this.labels),
  );
  private readonly locale = inject(LOCALE_ID);
  private readonly trigger = viewChild(NgpPopoverTrigger);

  protected readonly text = computed(() => {
    const [a, b] = [formDate(this.start()), formDate(this.end())];
    if (!a) {
      return '';
    }
    const format = new Intl.DateTimeFormat(this.locale, { month: 'short', day: 'numeric' });
    if (!b || dayKey(a) === dayKey(b)) {
      return format.format(a);
    }
    return a <= b ? format.formatRange(a, b) : '';
  });
  override writeValue(value: RubyDateRange | null | undefined): void {
    super.writeValue(value);
    this.start.set(formDate(value?.start));
    this.end.set(formDate(value?.end));
  }

  protected started(start: Date | undefined): void {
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

  protected readonly hide = (): undefined => void this.trigger()?.hide();

  /** Both ends picked: done. */
  protected ended(end: Date | undefined, done: () => void): void {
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
    const [a, b] = p.range();
    this.start.set(a);
    this.end.set(b);
    this.commit({ start: a, end: b });
  }
}
