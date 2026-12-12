import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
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
import { NgpPopoverTrigger } from 'ng-primitives/popover';
import { RuButton } from '../actions/button';
import { RuList, RuListItem } from '../display/list';
import { RuFormControl, provideValueAccessor } from '../choice/form-control';
import { RuField } from '../fields/field';
import { RuInteractive } from '../foundations/interactions/interactive';
import { RuLayer, RuShape } from '../foundations/shape';
import { RuIcon } from '../icons/icon';
import { ruCalendar } from '../icons/icons';
import { RuDialogTrigger } from '../overlays/dialog';
import { RuDrawer } from '../overlays/drawer';
import { RuPopover, RuPopoverTrigger } from '../overlays/popover';
import { RuCalendar, RuRangeCalendar } from './calendar';
import { addDays, appFirstDayOfWeek, dayKey, sameDay, startOfDay } from './dates';
import { RuSegmentSpec, RuSegments } from './segments';

/** True below `px` wide, where pickers open a bottom sheet instead of a popover. */
function narrowScreen(px = 560) {
  const query = typeof matchMedia === 'function' ? matchMedia(`(max-width: ${px}px)`) : null;
  const narrow = signal(!!query?.matches);
  const update = (e: MediaQueryListEvent) => narrow.set(e.matches);
  query?.addEventListener('change', update);
  inject(DestroyRef).onDestroy(() => query?.removeEventListener('change', update));
  return narrow.asReadonly();
}

/** A preset in the date picker's side list. */
interface Preset {
  readonly label: string;
  readonly date: () => Date | undefined;
}

const PRESETS: readonly Preset[] = [
  { label: 'Today', date: () => startOfDay(new Date()) },
  { label: 'Tomorrow', date: () => addDays(new Date(), 1) },
  { label: 'Next week', date: () => addDays(new Date(), 7) },
  { label: 'No date', date: () => undefined },
];

const OVERLAY_IMPORTS = [NgTemplateOutlet, RuPopover, RuPopoverTrigger, RuDialogTrigger, RuDrawer, RuIcon, RuList, RuListItem] as const;

/**
 * - `presets`: a button that opens quick presets next to the calendar.
 * - `field`: a −1 field that opens the calendar.
 * - `segments`: day, month and year typed in place; the calendar button sits at the end.
 */
export type RuDatePickerLook = 'presets' | 'field' | 'segments';

/**
 * A field that opens a calendar in a popover, or in a bottom sheet on narrow screens. Picking a
 * day closes it and returns focus to the trigger.
 *
 *   <ru-date-picker [(date)]="due" aria-label="Due date" />   presets: today, tomorrow, next week
 *   <ru-date-picker look="field" [(date)]="due" />
 *   <ru-date-picker look="segments" [(date)]="due" />      type the date or pick it
 *   <ru-date-picker formControlName="due" />                 reactive and template forms
 */
@Component({
  selector: 'ru-date-picker',
  imports: [OVERLAY_IMPORTS, RuButton, RuField, RuShape, RuLayer, RuInteractive, RuCalendar, RuSegments],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideValueAccessor(() => RuDatePicker)],
  host: { class: 'ru-date-picker', '[attr.data-look]': 'look()' },
  template: `
    <ng-template #face>
      @if (look() !== 'segments') {
        <ru-icon [icon]="calendarIcon" />
        <span class="ru-date-text" [class.ru-date-placeholder]="!date()">{{ text() || placeholder() }}</span>
      } @else {
        <ru-icon [icon]="calendarIcon" />
      }
    </ng-template>

    @if (look() === 'segments') {
      <ru-field class="ru-date-segments">
        <ru-segments [specs]="specs()" [values]="parts()" (valuesChange)="typed($event)" [disabled]="isDisabled()" />
        @if (narrow()) {
          <button type="button" class="ru-date-open" ruInteractive [ruInteractiveDisabled]="isDisabled()" aria-label="Open calendar" [disabled]="isDisabled()" [ruDialogTrigger]="sheet"><ng-container [ngTemplateOutlet]="face" /></button>
        } @else {
          <button type="button" class="ru-date-open" ruInteractive [ruInteractiveDisabled]="isDisabled()" aria-label="Open calendar" [disabled]="isDisabled()" [ruPopoverTrigger]="pop" ruPopoverTriggerPlacement="bottom-end"><ng-container [ngTemplateOutlet]="face" /></button>
        }
      </ru-field>
    } @else if (look() === 'presets') {
      @if (narrow()) {
        <button ruButton [attr.aria-label]="label()" [disabled]="isDisabled()" [ruDialogTrigger]="sheet"><ng-container [ngTemplateOutlet]="face" /></button>
      } @else {
        <button ruButton [attr.aria-label]="label()" [disabled]="isDisabled()" [ruPopoverTrigger]="pop" ruPopoverTriggerPlacement="bottom-start"><ng-container [ngTemplateOutlet]="face" /></button>
      }
    } @else {
      @if (narrow()) {
        <button type="button" class="ru-date-field" ruShape ruInteractive ruLayer="-1" [ruInteractiveDisabled]="isDisabled()" [attr.aria-label]="label()" [disabled]="isDisabled()" [ruDialogTrigger]="sheet"><ng-container [ngTemplateOutlet]="face" /></button>
      } @else {
        <button type="button" class="ru-date-field" ruShape ruInteractive ruLayer="-1" [ruInteractiveDisabled]="isDisabled()" [attr.aria-label]="label()" [disabled]="isDisabled()" [ruPopoverTrigger]="pop" ruPopoverTriggerPlacement="bottom-start"><ng-container [ngTemplateOutlet]="face" /></button>
      }
    }

    <ng-template #body let-done="done">
      <div class="ru-date-panel">
        @if (look() === 'presets') {
          <ru-list class="ru-date-presets" role="group" aria-label="Quick picks">
            @for (p of presets; track p.label) {
              <button type="button" ruListItem [selected]="isPicked(p)" (click)="pick(p.date()); done()">{{ p.label }}</button>
            }
          </ru-list>
        }
        <ru-calendar bare autofocus [firstDayOfWeek]="firstDayOfWeek()" [date]="date()" [focusedDate]="date() ?? today" (dateChange)="pick($event); done()" />
      </div>
    </ng-template>
    <ng-template #pop>
      <ru-popover class="ru-date-pop"><ng-container [ngTemplateOutlet]="body" [ngTemplateOutletContext]="{ done: hide }" /></ru-popover>
    </ng-template>
    <ng-template #sheet let-close="close">
      <ru-drawer class="ru-date-sheet" [label]="label() || 'Pick a date'"><ng-container [ngTemplateOutlet]="body" [ngTemplateOutletContext]="{ done: close }" /></ru-drawer>
    </ng-template>
  `,
  styleUrl: './date-picker.scss',
})
export class RuDatePicker extends RuFormControl<Date | undefined> {
  readonly date = model<Date | undefined>(undefined);
  readonly look = input<RuDatePickerLook>('presets');
  readonly placeholder = input('Pick a date');
  readonly label = input<string | undefined>(undefined, { alias: 'aria-label' });
  /** 1 (Monday) … 7 (Sunday). Default Monday, or the app's `provideDatePickerConfig`. */
  readonly firstDayOfWeek = input(appFirstDayOfWeek(), { transform: transformToFirstDayOfWeekNumber });

  protected readonly narrow = narrowScreen();
  protected readonly calendarIcon = ruCalendar;
  protected readonly presets = PRESETS;
  protected readonly today = startOfDay(new Date());
  private readonly locale = inject(LOCALE_ID);
  private readonly trigger = viewChild(NgpPopoverTrigger);

  protected readonly text = computed(() => {
    const d = this.date();
    return d ? new Intl.DateTimeFormat(this.locale, { weekday: 'short', month: 'short', day: 'numeric' }).format(d) : '';
  });

  /** Day, month and year segments in the locale's order. */
  protected readonly specs = computed(() => dateSpecs(this.locale));
  protected readonly parts = linkedSignal<Date | undefined, (number | null)[]>({
    source: this.date,
    computation: (d, prev) => (prev && d === this.emitted ? prev.value : this.specs().map((s) => (d ? partOf(d, s.key) : null))),
  });
  private emitted: Date | undefined | null = null;

  protected readonly hide = () => void this.trigger()?.hide();
  protected readonly control = this.date;
  protected readonly empty = undefined;

  /** The preset that gives the current date is the selected row. */
  protected isPicked(p: Preset): boolean {
    const [a, b] = [p.date(), this.date()];
    return a && b ? sameDay(a, b) : a === b;
  }

  protected pick(date: Date | undefined): void {
    this.commit(date);
  }

  /** Typing in the segments sets the date once day, month and year are all there and valid. */
  protected typed(parts: (number | null)[]): void {
    this.parts.set(parts);
    const get = (key: string) => parts[this.specs().findIndex((s) => s.key === key)];
    const [d, m, y] = [get('d'), get('m'), get('y')];
    const date = d && m && y && y >= 1000 ? new Date(y, m - 1, d) : undefined;
    const valid = !!date && date.getDate() === d;
    this.emitted = valid ? date : undefined;
    if (valid || this.date()) this.commit(this.emitted);
  }
}

function partOf(d: Date, key: string): number {
  return key === 'd' ? d.getDate() : key === 'm' ? d.getMonth() + 1 : d.getFullYear();
}

function dateSpecs(locale: string): RuSegmentSpec[] {
  const parts = new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }).formatToParts(new Date(2026, 10, 19));
  const order = parts.filter((p) => p.type === 'day' || p.type === 'month' || p.type === 'year').map((p) => p.type);
  const sep = parts.find((p) => p.type === 'literal')?.value.trim() || '/';
  const spec: Record<string, RuSegmentSpec> = {
    day: { key: 'd', label: 'Day', min: 1, max: 31, digits: 2, placeholder: 'dd' },
    month: { key: 'm', label: 'Month', min: 1, max: 12, digits: 2, placeholder: 'mm' },
    year: { key: 'y', label: 'Year', min: 1, max: 9999, digits: 4, placeholder: 'yyyy' },
  };
  return order.map((type, i) => ({ ...spec[type], separator: i < order.length - 1 ? sep : undefined }));
}

/** A preset in the range picker's side list. */
interface RangePreset {
  readonly label: string;
  readonly range: () => [Date, Date];
}

const RANGE_PRESETS: readonly RangePreset[] = [
  { label: 'Last 7 days', range: () => [addDays(new Date(), -6), startOfDay(new Date())] },
  { label: 'Last 30 days', range: () => [addDays(new Date(), -29), startOfDay(new Date())] },
  {
    label: 'This month',
    range: () => {
      const now = new Date();
      return [new Date(now.getFullYear(), now.getMonth(), 1), new Date(now.getFullYear(), now.getMonth() + 1, 0)];
    },
  },
  { label: 'Next 2 weeks', range: () => [startOfDay(new Date()), addDays(new Date(), 13)] },
];

/**
 * - `presets`: a button; the popover adds common ranges next to the calendar.
 * - `field`: a −1 field showing the range; the popover holds the range calendar.
 */
export type RuDateRangePickerLook = 'presets' | 'field';

/**
 * A field that opens a range calendar: pick the start, then the end. The band previews the range
 * under the pointer. Closes once both ends are picked. A bottom sheet on narrow screens.
 *
 *   <ru-date-range-picker [(start)]="from" [(end)]="to" aria-label="Dates" />
 */
@Component({
  selector: 'ru-date-range-picker',
  imports: [OVERLAY_IMPORTS, RuButton, RuShape, RuLayer, RuInteractive, RuRangeCalendar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-date-picker ru-date-range-picker', '[attr.data-look]': 'look()' },
  template: `
    <ng-template #face>
      <ru-icon [icon]="calendarIcon" />
      <span class="ru-date-text" [class.ru-date-placeholder]="!start()">{{ text() || placeholder() }}</span>
    </ng-template>

    @if (look() === 'presets') {
      @if (narrow()) {
        <button ruButton [attr.aria-label]="label()" [ruDialogTrigger]="sheet"><ng-container [ngTemplateOutlet]="face" /></button>
      } @else {
        <button ruButton [attr.aria-label]="label()" [ruPopoverTrigger]="pop" ruPopoverTriggerPlacement="bottom-start"><ng-container [ngTemplateOutlet]="face" /></button>
      }
    } @else {
      @if (narrow()) {
        <button type="button" class="ru-date-field" ruShape ruInteractive ruLayer="-1" [attr.aria-label]="label()" [ruDialogTrigger]="sheet"><ng-container [ngTemplateOutlet]="face" /></button>
      } @else {
        <button type="button" class="ru-date-field" ruShape ruInteractive ruLayer="-1" [attr.aria-label]="label()" [ruPopoverTrigger]="pop" ruPopoverTriggerPlacement="bottom-start"><ng-container [ngTemplateOutlet]="face" /></button>
      }
    }

    <ng-template #body let-done="done">
      <div class="ru-date-panel">
        @if (look() === 'presets') {
          <ru-list class="ru-date-presets" role="group" aria-label="Quick ranges">
            @for (p of rangePresets; track p.label) {
              <button type="button" ruListItem [selected]="isPicked(p)" (click)="preset(p); done()">{{ p.label }}</button>
            }
          </ru-list>
        }
        <ru-range-calendar
          bare
          autofocus
          [firstDayOfWeek]="firstDayOfWeek()"
          [startDate]="start()"
          [endDate]="end()"
          [focusedDate]="start() ?? today"
          (startDateChange)="start.set($event)"
          (endDateChange)="ended($event, done)"
        />
      </div>
    </ng-template>
    <ng-template #pop>
      <ru-popover class="ru-date-pop"><ng-container [ngTemplateOutlet]="body" [ngTemplateOutletContext]="{ done: hide }" /></ru-popover>
    </ng-template>
    <ng-template #sheet let-close="close">
      <ru-drawer class="ru-date-sheet" [label]="label() || 'Pick a date'"><ng-container [ngTemplateOutlet]="body" [ngTemplateOutletContext]="{ done: close }" /></ru-drawer>
    </ng-template>
  `,
  styleUrl: './date-picker.scss',
})
export class RuDateRangePicker {
  readonly start = model<Date | undefined>(undefined);
  readonly end = model<Date | undefined>(undefined);
  readonly look = input<RuDateRangePickerLook>('presets');
  readonly placeholder = input('Pick dates');
  readonly label = input<string | undefined>(undefined, { alias: 'aria-label' });
  /** 1 (Monday) … 7 (Sunday). Default Monday, or the app's `provideDatePickerConfig`. */
  readonly firstDayOfWeek = input(appFirstDayOfWeek(), { transform: transformToFirstDayOfWeekNumber });

  protected readonly narrow = narrowScreen();
  protected readonly calendarIcon = ruCalendar;
  protected readonly rangePresets = RANGE_PRESETS;
  protected readonly today = startOfDay(new Date());
  private readonly locale = inject(LOCALE_ID);
  private readonly trigger = viewChild(NgpPopoverTrigger);

  protected readonly text = computed(() => {
    const [a, b] = [this.start(), this.end()];
    if (!a) return '';
    const format = new Intl.DateTimeFormat(this.locale, { month: 'short', day: 'numeric' });
    if (!b || dayKey(a) === dayKey(b)) return format.format(a);
    return format.formatRange(a, b);
  });

  protected readonly hide = () => void this.trigger()?.hide();

  /** Both ends picked: done. */
  protected ended(end: Date | undefined, done: () => void): void {
    this.end.set(end);
    if (end) done();
  }

  protected isPicked(p: RangePreset): boolean {
    const [a, b] = p.range();
    return sameDay(a, this.start()) && sameDay(b, this.end());
  }

  protected preset(p: RangePreset): void {
    const [a, b] = p.range();
    this.start.set(a);
    this.end.set(b);
  }
}
