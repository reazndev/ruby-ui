import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  LOCALE_ID,
  ViewEncapsulation,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { transformToFirstDayOfWeekNumber } from 'ng-primitives/date-picker';
import { NgpFormControl } from 'ng-primitives/form-field';
import { NgpPopoverTrigger } from 'ng-primitives/popover';
import type { NgpPlacement } from 'ng-primitives/portal';
import { RubyButton } from '../actions/button';
import { RubyList, RubyListItem } from '../display/list';
import { RubyFormControl, provideValueAccessor } from '../choice/form-control';
import { RubyField } from '../fields/field';
import { RubyInteractive } from '../foundations/interactions/interactive';
import { RubyLayer, RubyShape } from '../foundations/shape';
import { RubyIcon } from '../icons/icon';
import { rubyCalendar } from '../icons/icons';
import { RubyDialogTrigger } from '../overlays/dialog';
import { RubyDrawer } from '../overlays/drawer';
import { RubyPopover, RubyPopoverTrigger } from '../overlays/popover';
import { RubyCalendar, RubyRangeCalendar } from './calendar';
import { addDays, appFirstDayOfWeek, dayKey, sameDay, startOfDay } from './dates';
import { RubySegmentSpec, RubySegments } from './segments';
import { RubyLabels, injectRubyLabels } from '../services/labels';

/** True below `px` wide, where pickers open a bottom sheet instead of a popover. */
function narrowScreen(px = 560) {
  const query = typeof matchMedia === 'function' ? matchMedia(`(max-width: ${px}px)`) : null;
  const narrow = signal(!!query?.matches);
  const update = (e: MediaQueryListEvent) => narrow.set(e.matches);
  query?.addEventListener('change', update);
  inject(DestroyRef).onDestroy(() => query?.removeEventListener('change', update));
  return narrow.asReadonly();
}

/** A date-only ISO value means local midnight, as if the user had picked that day. */
function formDate(value: Date | string | null | undefined): Date | undefined {
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? value : undefined;
  if (typeof value !== 'string') return undefined;
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/.exec(value);
  if (!match) return undefined;
  const day = new Date(value.slice(0, 10) + 'T00:00:00');
  if (day.getDate() !== Number(match[3])) return undefined;
  return value.length === 10 ? day : formDate(new Date(value));
}

/** A preset in the date picker's side list. */
export interface RubyDatePreset {
  readonly label: string;
  readonly date: Date | undefined;
}

export interface RubyRangePreset {
  readonly label: string;
  readonly start: Date;
  readonly end: Date;
}

export interface RubyDateRange {
  readonly start: Date;
  readonly end: Date;
}

interface DateLimits {
  min(): Date | undefined;
  max(): Date | undefined;
  dateDisabled(): (date: Date) => boolean;
}

function blocked(limits: DateLimits, date: Date | undefined): boolean {
  if (!date) return false;
  const min = limits.min();
  const max = limits.max();
  return (!!min && dayKey(date) < dayKey(min)) || (!!max && dayKey(date) > dayKey(max)) || limits.dateDisabled()(date);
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

const OVERLAY_IMPORTS = [NgTemplateOutlet, RubyPopover, RubyPopoverTrigger, RubyDialogTrigger, RubyDrawer, RubyIcon, RubyList, RubyListItem] as const;

/**
 * - `presets`: a button that opens quick presets next to the calendar.
 * - `field`: a −1 field that opens the calendar.
 * - `segments`: day, month and year typed in place; the calendar button sits at the end.
 */
export type RubyDatePickerLook = 'presets' | 'field' | 'segments';

/**
 * A field that opens a calendar in a popover, or in a bottom sheet on narrow screens. Picking a
 * day closes it and returns focus to the trigger.
 *
 *   <ruby-date-picker [(date)]="due" aria-label="Due date" />   presets: today, tomorrow, next week
 *   <ruby-date-picker look="field" [(date)]="due" />
 *   <ruby-date-picker look="segments" [(date)]="due" />      type the date or pick it
 *   <ruby-date-picker formControlName="due" />                 reactive and template forms
 */
@Component({
  selector: 'ruby-date-picker',
  imports: [OVERLAY_IMPORTS, NgpFormControl, RubyButton, RubyField, RubyShape, RubyLayer, RubyInteractive, RubyCalendar, RubySegments],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideValueAccessor(() => RubyDatePicker)],
  host: { class: 'ruby-date-picker', '[attr.data-look]': 'look()' },
  template: `
    <ng-template #face>
      @if (look() !== 'segments') {
        <ruby-icon [icon]="calendarIcon" />
        <span class="ruby-date-text" [class.ruby-date-placeholder]="!validDate()">{{ text() || placeholder() }}</span>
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
          [disabled]="isDisabled()" />
        @if (narrow()) {
          <button
            type="button"
            class="ruby-date-open"
            rubyInteractive
            [rubyInteractiveDisabled]="isDisabled()"
            [attr.aria-label]="calendarLabel()"
            [disabled]="isDisabled()"
            [rubyDialogTrigger]="sheet"><ng-container [ngTemplateOutlet]="face" /></button>
        } @else {
          <button
            type="button"
            class="ruby-date-open"
            rubyInteractive
            [rubyInteractiveDisabled]="isDisabled()"
            [attr.aria-label]="calendarLabel()"
            [disabled]="isDisabled()"
            [rubyPopoverTrigger]="pop"
            [rubyPopoverTriggerPlacement]="placement() ?? 'bottom-end'"><ng-container [ngTemplateOutlet]="face" /></button>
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
          [rubyDialogTrigger]="sheet"><ng-container [ngTemplateOutlet]="face" /></button>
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
          [rubyPopoverTriggerPlacement]="placement() ?? 'bottom-start'"><ng-container [ngTemplateOutlet]="face" /></button>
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
          [rubyDialogTrigger]="sheet"><ng-container [ngTemplateOutlet]="face" /></button>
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
          [rubyPopoverTriggerPlacement]="placement() ?? 'bottom-start'"><ng-container [ngTemplateOutlet]="face" /></button>
      }
    }

    <ng-template #body let-done="done">
      <div #panel class="ruby-date-panel" (focusout)="focusLeft($event)">
        @if (look() === 'presets') {
          <ruby-list class="ruby-date-presets" role="group" [attr.aria-label]="labels.quickPicks">
            @for (p of quickPicks(); track p.label) {
              <button
                type="button"
                rubyListItem
                [selected]="isPicked(p)"
                [disabled]="isBlocked(p)"
                (click)="pick(p.date()); done()">{{ p.label }}</button>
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
          (dateChange)="pick($event); done()" />
      </div>
    </ng-template>
    <ng-template #pop>
      <ruby-popover class="ruby-date-pop"><ng-container [ngTemplateOutlet]="body" [ngTemplateOutletContext]="{ done: hide }" /></ruby-popover>
    </ng-template>
    <ng-template #sheet let-close="close">
      <ruby-drawer class="ruby-date-sheet" [label]="label() || labels.pickDate"><ng-container [ngTemplateOutlet]="body" [ngTemplateOutletContext]="{ done: close }" /></ruby-drawer>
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
  readonly firstDayOfWeek = input(appFirstDayOfWeek(), { transform: transformToFirstDayOfWeekNumber });

  protected readonly narrow = narrowScreen();
  protected readonly calendarIcon = rubyCalendar;
  readonly presets = input<readonly RubyDatePreset[]>();
  protected readonly quickPicks = computed<readonly Preset[]>(() =>
    this.presets()?.map(({ label, date }) => ({ label, date: () => date })) ?? presets(this.labels),
  );

  protected isBlocked(p: Preset): boolean {
    return blocked(this, p.date());
  }
  private readonly locale = inject(LOCALE_ID);
  private readonly trigger = viewChild(NgpPopoverTrigger);

  protected readonly calendarLabel = computed(() => [this.labels.openCalendar, this.label()].filter(Boolean).join(', '));

  protected readonly validDate = computed(() => formDate(this.date()));
  protected readonly text = computed(() => {
    const d = this.validDate();
    return d ? new Intl.DateTimeFormat(this.locale, { weekday: 'short', month: 'short', day: 'numeric' }).format(d) : '';
  });

  /** Day, month and year segments in the locale's order. */
  protected readonly specs = computed(() => dateSpecs(this.locale, this.labels));
  protected readonly parts = linkedSignal(() => this.dateParts(this.validDate()));
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  private dateParts(value: Date | undefined): (number | null)[] {
    return this.specs().map((s) => value ? partOf(value, s.key) : null);
  }

  protected override focusLeft(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    // Removing the sheet briefly leaves focus on the document before the trigger regains it.
    if (!next && this.narrow() && event.currentTarget !== this.host) return;
    if (this.host.contains(next) || this.panel()?.nativeElement.contains(next)) return;
    super.focusLeft(event);
  }

  protected readonly hide = () => void this.trigger()?.hide();
  protected readonly control = this.date;
  protected readonly empty = undefined;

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
  protected typed(parts: (number | null)[]): void {
    const get = (key: string) => parts[this.specs().findIndex((s) => s.key === key)];
    const [d, m, y] = [get('d'), get('m'), get('y')];
    const date = d && m && y && y >= 1000 ? new Date(y, m - 1, d) : undefined;
    const valid = !!date && date.getDate() === d && !blocked(this, date);
    if (valid || this.date()) this.commit(valid ? date : undefined);
    this.parts.set(parts);
  }
}

function partOf(d: Date, key: string): number {
  return key === 'd' ? d.getDate() : key === 'm' ? d.getMonth() + 1 : d.getFullYear();
}

function dateSpecs(locale: string, labels: RubyLabels): RubySegmentSpec[] {
  const parts = new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }).formatToParts(new Date(2026, 10, 19));
  const order = parts.filter((p) => p.type === 'day' || p.type === 'month' || p.type === 'year').map((p) => p.type);
  const sep = parts.find((p) => p.type === 'literal')?.value.trim() || '/';
  const spec: Record<string, RubySegmentSpec> = {
    day: { key: 'd', label: labels.day, min: 1, max: 31, digits: 2, placeholder: labels.dayPlaceholder },
    month: { key: 'm', label: labels.month, min: 1, max: 12, digits: 2, placeholder: labels.monthPlaceholder },
    year: { key: 'y', label: labels.year, min: 1, max: 9999, digits: 4, placeholder: labels.yearPlaceholder },
  };
  return order.map((type, i) => ({ ...spec[type], separator: i < order.length - 1 ? sep : undefined }));
}

/** A preset in the range picker's side list. */
interface RangePreset {
  readonly label: string;
  readonly range: () => [Date, Date];
}

const rangePresets = (labels: RubyLabels): readonly RangePreset[] => [
  { label: labels.presetLast7Days, range: () => [addDays(new Date(), -6), startOfDay(new Date())] },
  { label: labels.presetLast30Days, range: () => [addDays(new Date(), -29), startOfDay(new Date())] },
  {
    label: labels.presetThisMonth,
    range: () => {
      const now = new Date();
      return [new Date(now.getFullYear(), now.getMonth(), 1), new Date(now.getFullYear(), now.getMonth() + 1, 0)];
    },
  },
  { label: labels.presetNext2Weeks, range: () => [startOfDay(new Date()), addDays(new Date(), 13)] },
];

/**
 * - `presets`: a button; the popover adds common ranges next to the calendar.
 * - `field`: a −1 field showing the range; the popover holds the range calendar.
 */
export type RubyDateRangePickerLook = 'presets' | 'field';

/**
 * A field that opens a range calendar: pick the start, then the end. The band previews the range
 * under the pointer. Closes once both ends are picked. A bottom sheet on narrow screens.
 *
 *   <ruby-date-range-picker [(start)]="from" [(end)]="to" aria-label="Dates" />
 */
@Component({
  selector: 'ruby-date-range-picker',
  imports: [OVERLAY_IMPORTS, NgpFormControl, RubyButton, RubyShape, RubyLayer, RubyInteractive, RubyRangeCalendar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideValueAccessor(() => RubyDateRangePicker)],
  host: { class: 'ruby-date-picker ruby-date-range-picker', '[attr.data-look]': 'look()' },
  template: `
    <ng-template #face>
      <ruby-icon [icon]="calendarIcon" />
      <span class="ruby-date-text" [class.ruby-date-placeholder]="!start()">{{ text() || placeholder() }}</span>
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
          [rubyDialogTrigger]="sheet"><ng-container [ngTemplateOutlet]="face" /></button>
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
          [rubyPopoverTriggerPlacement]="placement()"><ng-container [ngTemplateOutlet]="face" /></button>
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
          [rubyDialogTrigger]="sheet"><ng-container [ngTemplateOutlet]="face" /></button>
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
          [rubyPopoverTriggerPlacement]="placement()"><ng-container [ngTemplateOutlet]="face" /></button>
      }
    }

    <ng-template #body let-done="done">
      <div class="ruby-date-panel">
        @if (look() === 'presets') {
          <ruby-list class="ruby-date-presets" role="group" [attr.aria-label]="labels.quickRanges">
            @for (p of quickPicks(); track p.label) {
              <button
                type="button"
                rubyListItem
                [selected]="isPicked(p)"
                [disabled]="isBlocked(p)"
                (click)="preset(p); done()">{{ p.label }}</button>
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
      <ruby-popover class="ruby-date-pop"><ng-container [ngTemplateOutlet]="body" [ngTemplateOutletContext]="{ done: hide }" /></ruby-popover>
    </ng-template>
    <ng-template #sheet let-close="close">
      <ruby-drawer class="ruby-date-sheet" [label]="label() || labels.pickDate"><ng-container [ngTemplateOutlet]="body" [ngTemplateOutletContext]="{ done: close }" /></ruby-drawer>
    </ng-template>
  `,
  styleUrl: './date-picker.scss',
})
export class RubyDateRangePicker extends RubyFormControl<RubyDateRange | null> {
  protected readonly empty = null;
  protected readonly control = signal<RubyDateRange | null>(null);
  override writeValue(value: RubyDateRange | null | undefined): void {
    super.writeValue(value);
    this.start.set(formDate(value?.start));
    this.end.set(formDate(value?.end));
  }

  protected started(start: Date | undefined): void {
    this.start.set(start);
    this.end.set(undefined);
    if (this.control()) this.commit(null);
  }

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
  readonly firstDayOfWeek = input(appFirstDayOfWeek(), { transform: transformToFirstDayOfWeekNumber });

  protected readonly narrow = narrowScreen();
  protected readonly calendarIcon = rubyCalendar;
  readonly presets = input<readonly RubyRangePreset[]>();
  protected readonly quickPicks = computed<readonly RangePreset[]>(() =>
    this.presets()?.map(({ label, start, end }) => ({ label, range: (): [Date, Date] => [start, end] })) ?? rangePresets(this.labels),
  );

  protected isBlocked(p: RangePreset): boolean {
    const [start, end] = p.range();
    return dayKey(start) > dayKey(end) || blocked(this, start) || blocked(this, end);
  }
  private readonly locale = inject(LOCALE_ID);
  private readonly trigger = viewChild(NgpPopoverTrigger);

  protected readonly text = computed(() => {
    const [a, b] = [formDate(this.start()), formDate(this.end())];
    if (!a) return '';
    const format = new Intl.DateTimeFormat(this.locale, { month: 'short', day: 'numeric' });
    if (!b || dayKey(a) === dayKey(b)) return format.format(a);
    return a <= b ? format.formatRange(a, b) : '';
  });

  protected readonly hide = () => void this.trigger()?.hide();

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
