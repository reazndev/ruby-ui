import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  LOCALE_ID,
  model,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { transformToFirstDayOfWeekNumber } from 'ng-primitives/date-picker';
import { NgpFormControl } from 'ng-primitives/form-field';
import { NgpPopoverTrigger } from 'ng-primitives/popover';
import type { NgpPlacement } from 'ng-primitives/portal';

import { RubyCalendar } from './calendar';
import { blocked, formDate, narrowScreen, OVERLAY_IMPORTS } from './date-picker-shared';
import { addDays, appFirstDayOfWeek, sameDay, startOfDay } from './dates';
import { RubySegments, type RubySegmentSpec } from './segments';
import { RubyButton } from '../actions/button';
import { provideValueAccessor, RubyFormControl } from '../choice/form-control';
import { RubyField } from '../fields/field';
import { type RubyLabels } from '../foundations/config/labels';
import { RubyInteractive } from '../foundations/interactions/interactive';
import { isNonZero } from '../foundations/numeric';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { relatedNode } from '../foundations/targets';
import { nonEmpty } from '../foundations/text';
import { rubyCalendar } from '../icons/icons';
import { injectRubyLabels } from '../services/labels';

/** A preset in the date picker's side list. */
export interface RubyDatePreset {
  readonly label: string;
  readonly date: Date | undefined;
}

interface Preset {
  readonly label: string;
  readonly date: () => Date | undefined;
}

const presets = (labels: RubyLabels): readonly Preset[] => [
  { label: labels.presetToday, date: () => startOfDay(new Date()) },
  { label: labels.presetTomorrow, date: () => addDays(new Date(), 1) },
  { label: labels.presetNextWeek, date: () => addDays(new Date(), 7) },
  { label: labels.presetNoDate, date: () => undefined },
];

/**
 * - `presets`: a button that opens quick presets next to the calendar.
 * - `field`: a −1 field that opens the calendar.
 * - `segments`: day, month and year typed in place; the calendar button sits at the end.
 */
export type RubyDatePickerLook = 'presets' | 'field' | 'segments';

/**
 * A field that opens a calendar in a popover, or in a centered dialog on narrow screens. Picking a
 * day closes it and returns focus to the trigger.
 *
 *   <ruby-date-picker [(date)]="due" aria-label="Due date" />   presets: today, tomorrow, next week
 *   <ruby-date-picker look="field" [(date)]="due" />
 *   <ruby-date-picker look="segments" [(date)]="due" />      type the date or pick it
 *   <ruby-date-picker formControlName="due" />                 reactive and template forms
 */
@Component({
  selector: 'ruby-date-picker',
  imports: [
    OVERLAY_IMPORTS,
    NgpFormControl,
    RubyButton,
    RubyField,
    RubyShape,
    RubyLayer,
    RubyInteractive,
    RubyCalendar,
    RubySegments,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideValueAccessor(() => RubyDatePicker)],
  host: { class: 'ruby-date-picker', '[attr.data-look]': 'look()' },
  template: `
    <ng-template #face>
      @if (look() !== 'segments') {
        <ruby-icon [icon]="calendarIcon" />
        <span
          class="ruby-date-text"
          [class.ruby-date-placeholder]="!validDate()"
          >{{ text() || placeholder() }}</span
        >
      } @else {
        <ruby-icon [icon]="calendarIcon" />
      }
    </ng-template>

    @if (look() === 'segments') {
      <ruby-field class="ruby-date-segments">
        <ruby-segments
          ngpFormControl
          [attr.aria-label]="label()"
          [attr.aria-required]="formRequired()"
          [attr.aria-invalid]="showInvalid() || null"
          [specs]="specs()"
          [values]="parts()"
          (valuesChange)="typed($event)"
          [disabled]="isDisabled()"
        />
        @if (narrow()) {
          <button
            type="button"
            class="ruby-date-open"
            rubyInteractive
            [rubyInteractiveDisabled]="isDisabled()"
            [attr.aria-label]="calendarLabel()"
            [disabled]="isDisabled()"
            [rubyDialogTrigger]="dialog"
            ><ng-container [ngTemplateOutlet]="face"
          /></button>
        } @else {
          <button
            type="button"
            class="ruby-date-open"
            rubyInteractive
            [rubyInteractiveDisabled]="isDisabled()"
            [attr.aria-label]="calendarLabel()"
            [disabled]="isDisabled()"
            [rubyPopoverTrigger]="pop"
            [rubyPopoverTriggerPlacement]="placement() ?? 'bottom-end'"
            ><ng-container [ngTemplateOutlet]="face"
          /></button>
        }
      </ruby-field>
    } @else if (look() === 'presets') {
      @if (narrow()) {
        <button
          rubyButton
          ngpFormControl
          [ngpFormControlDisabled]="isDisabled()"
          [attr.aria-label]="label()"
          [attr.aria-required]="formRequired()"
          [attr.aria-invalid]="showInvalid() || null"
          [disabled]="isDisabled()"
          [rubyDialogTrigger]="dialog"
          ><ng-container [ngTemplateOutlet]="face"
        /></button>
      } @else {
        <button
          rubyButton
          ngpFormControl
          [ngpFormControlDisabled]="isDisabled()"
          [attr.aria-label]="label()"
          [attr.aria-required]="formRequired()"
          [attr.aria-invalid]="showInvalid() || null"
          [disabled]="isDisabled()"
          [rubyPopoverTrigger]="pop"
          [rubyPopoverTriggerPlacement]="placement() ?? 'bottom-start'"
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
          [rubyInteractiveDisabled]="isDisabled()"
          ngpFormControl
          [ngpFormControlDisabled]="isDisabled()"
          [attr.aria-label]="label()"
          [attr.aria-required]="formRequired()"
          [attr.aria-invalid]="showInvalid() || null"
          [disabled]="isDisabled()"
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
          [rubyInteractiveDisabled]="isDisabled()"
          ngpFormControl
          [ngpFormControlDisabled]="isDisabled()"
          [attr.aria-label]="label()"
          [attr.aria-required]="formRequired()"
          [attr.aria-invalid]="showInvalid() || null"
          [disabled]="isDisabled()"
          [rubyPopoverTrigger]="pop"
          [rubyPopoverTriggerPlacement]="placement() ?? 'bottom-start'"
          ><ng-container [ngTemplateOutlet]="face"
        /></button>
      }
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
            [attr.aria-label]="labels.quickPicks"
          >
            @for (p of quickPicks(); track p.label) {
              <button
                type="button"
                rubyListItem
                [selected]="isPicked(p)"
                [disabled]="isBlocked(p)"
                (click)="pick(p.date()); done()"
                >{{ p.label }}</button
              >
            }
          </ruby-list>
        }
        <ruby-calendar
          bare
          autofocus
          [firstDayOfWeek]="firstDayOfWeek()"
          [min]="min()"
          [max]="max()"
          [dateDisabled]="dateDisabled()"
          [date]="validDate()"
          (dateChange)="pick($event); done()"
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
        [attr.aria-label]="label() || labels.pickDate"
        ><ng-container
          [ngTemplateOutlet]="body"
          [ngTemplateOutletContext]="{ done: close }"
      /></ruby-dialog>
    </ng-template>
  `,
  styleUrl: './date-picker.scss',
})
export class RubyDatePicker extends RubyFormControl<Date | undefined> {
  protected readonly labels = injectRubyLabels();
  readonly date = model<Date | undefined>(undefined);
  readonly look = input<RubyDatePickerLook>('presets');
  /**
   * Where the calendar opens: a side, plus `-start` or `-end` to align it there (centred without).
   * Unset, it opens below, lined up with the calendar button in the `segments` look and the start otherwise.
   */
  readonly placement = input<NgpPlacement>();
  readonly placeholder = input(this.labels.pickDate);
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
  readonly presets = input<readonly RubyDatePreset[]>();
  protected readonly quickPicks = computed<readonly Preset[]>(
    () =>
      this.presets()?.map(({ label, date }) => ({ label, date: () => date })) ??
      presets(this.labels),
  );
  private readonly locale = inject(LOCALE_ID);
  private readonly trigger = viewChild(NgpPopoverTrigger);

  protected readonly calendarLabel = computed(() =>
    [this.labels.openCalendar, this.label()].filter(Boolean).join(', '),
  );

  protected readonly validDate = computed(() => formDate(this.date()));
  protected readonly text = computed(() => {
    const d = this.validDate();
    return d
      ? new Intl.DateTimeFormat(this.locale, {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        }).format(d)
      : '';
  });

  /** Day, month and year segments in the locale's order. */
  protected readonly specs = computed(() => dateSpecs(this.locale, this.labels));
  protected readonly parts = linkedSignal(() => this.dateParts(this.validDate()));
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly control = this.date;
  protected readonly empty = undefined;

  protected isBlocked(p: Preset): boolean {
    return blocked(this, p.date());
  }

  private dateParts(value: Date | undefined): Array<number | null> {
    return this.specs().map((s) => (value ? partOf(value, s.key) : null));
  }

  protected override focusLeft(event: FocusEvent): void {
    const next = relatedNode(event.relatedTarget);
    // Removing the dialog briefly leaves focus on the document before the trigger regains it.
    if (!next && this.narrow() && event.currentTarget !== this.host) {
      return;
    }
    if (this.host.contains(next) || this.panel()?.nativeElement.contains(next) === true) {
      return;
    }
    super.focusLeft(event);
  }

  protected readonly hide = (): undefined => void this.trigger()?.hide();

  /** The preset that gives the current date is the selected row. */
  protected isPicked(p: Preset): boolean {
    const [a, b] = [p.date(), this.validDate()];
    return a && b ? sameDay(a, b) : a === b;
  }

  override writeValue(value: Date | string | null | undefined): void {
    super.writeValue(formDate(value));
    this.parts.set(this.dateParts(this.validDate()));
  }

  protected pick(date: Date | undefined): void {
    this.commit(date);
    this.parts.set(this.dateParts(date));
  }

  /** Typing in the segments sets the date once day, month and year are all there and valid. */
  protected typed(parts: Array<number | null>): void {
    const get = (key: string) => parts[this.specs().findIndex((s) => s.key === key)];
    const [d, m, y] = [get('d'), get('m'), get('y')];
    const date = segmentDate(d, m, y);
    const valid = !!date && date.getDate() === d && !blocked(this, date);
    if (valid || this.date()) {
      this.commit(valid ? date : undefined);
    }
    this.parts.set(parts);
  }
}

function partOf(d: Date, key: string): number {
  if (key === 'd') {
    return d.getDate();
  }
  if (key === 'm') {
    return d.getMonth() + 1;
  }
  return d.getFullYear();
}

function dateSpecs(locale: string, labels: RubyLabels): RubySegmentSpec[] {
  const parts = new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).formatToParts(new Date(2026, 10, 19));
  const order = parts
    .filter((p) => p.type === 'day' || p.type === 'month' || p.type === 'year')
    .map((p) => p.type);
  const sep = nonEmpty(parts.find((p) => p.type === 'literal')?.value.trim()) ?? '/';
  const spec: Record<string, RubySegmentSpec> = {
    day: {
      key: 'd',
      label: labels.day,
      min: 1,
      max: 31,
      digits: 2,
      placeholder: labels.dayPlaceholder,
    },
    month: {
      key: 'm',
      label: labels.month,
      min: 1,
      max: 12,
      digits: 2,
      placeholder: labels.monthPlaceholder,
    },
    year: {
      key: 'y',
      label: labels.year,
      min: 1,
      max: 9999,
      digits: 4,
      placeholder: labels.yearPlaceholder,
    },
  };
  return order.map((type, i) => ({
    ...spec[type],
    separator: i < order.length - 1 ? sep : undefined,
  }));
}

function segmentDate(
  day: number | null,
  month: number | null,
  year: number | null,
): Date | undefined {
  if (
    year === null ||
    year < 1000 ||
    day === null ||
    month === null ||
    !isNonZero(day) ||
    !isNonZero(month)
  ) {
    return undefined;
  }
  return new Date(year, month - 1, day);
}
