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
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { transformToFirstDayOfWeekNumber } from 'ng-primitives/date-picker';
import { NgpFormControl } from 'ng-primitives/form-field';
import type { NgpPlacement } from 'ng-primitives/portal';

import { RubyCalendar, RubyCalendarDayTemplate } from './calendar';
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
import { addDays, appFirstDayOfWeek, sameDay, startOfDay } from './dates';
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
  host: {
    class: 'ruby-date-picker',
    '[attr.data-look]': 'look()',
    '[attr.data-clearable]': 'showClear() ? "" : null',
  },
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
      <ruby-field class="ruby-date-segments">
        <ruby-segments
          ngpFormControl
          [ngpFormControlDisabled]="isDisabled()"
          [attr.aria-label]="label()"
          [attr.aria-required]="formRequired()"
          [attr.aria-invalid]="showInvalid() || null"
          [attr.dir]="direction()"
          [specs]="specs()"
          [values]="parts()"
          (valuesChange)="typed($event)"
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
            (rubyPopoverTriggerOpenChange)="setShown($event)"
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
          [rubyDialogTrigger]="sheet"
          (rubyDialogTriggerOpened)="setShown(true)"
          (rubyDialogTriggerClosed)="setShown(false)"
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
          (rubyPopoverTriggerOpenChange)="setShown($event)"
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
          [rubyDialogTrigger]="sheet"
          (rubyDialogTriggerOpened)="setShown(true)"
          (rubyDialogTriggerClosed)="setShown(false)"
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
          (rubyPopoverTriggerOpenChange)="setShown($event)"
          [rubyPopoverTriggerPlacement]="placement() ?? 'bottom-start'"
          ><ng-container [ngTemplateOutlet]="face"
        /></button>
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
          [dayTemplate]="dayTemplate()?.template"
          [jumps]="jumps()"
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
      #sheet
      let-close="close"
    >
      <ruby-drawer
        rubyPickSheet
        class="ruby-date-sheet"
        [label]="label() || labels.pickDate"
        ><ng-container
          [ngTemplateOutlet]="body"
          [ngTemplateOutletContext]="{ done: close }"
      /></ruby-drawer>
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
  /** Shown while no date is set. Default "Pick a date". */
  readonly placeholderOverride = input<string>(undefined, { alias: 'placeholder' });
  readonly label = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly min = input<Date>();
  readonly max = input<Date>();
  readonly dateDisabled = input<(date: Date) => boolean>(() => false);
  /** 1 (Monday) … 7 (Sunday). Default Monday, or the app's `provideDatePickerConfig`. */
  readonly firstDayOfWeek = input(appFirstDayOfWeek(), {
    transform: transformToFirstDayOfWeekNumber,
  });
  /**
   * How the trigger shows the date, as `Intl.DateTimeFormat` options in the current locale.
   * Default `provideRuby({ dates: { displayFormat } })`, else weekday, month and day ("Thu, Nov 19").
   */
  readonly displayFormat = input<Intl.DateTimeFormatOptions>();
  /** A button at the end of the trigger that empties the date. */
  readonly clearable = input(injectRubyDefaults('datePicker').clearable ?? false, {
    transform: booleanAttribute,
  });
  /** Whether the calendar is open. Bind `[(open)]` to open or close it from code. */
  readonly open = model(false);
  /** The calendar's month title opens month and year grids for jumping far. */
  readonly jumps = input(false, { transform: booleanAttribute });

  protected readonly narrow = narrowScreen();
  protected readonly calendarIcon = rubyCalendar;
  protected readonly clearIcon = rubyX;
  readonly presets = input<readonly RubyDatePreset[]>();
  protected readonly quickPicks = computed<readonly Preset[]>(
    () =>
      this.presets()?.map(({ label, date }) => ({ label, date: () => date })) ??
      presets(this.labels),
  );
  protected readonly dayTemplate = contentChild(RubyCalendarDayTemplate);
  readonly placeholder = injectLabelOr(this.placeholderOverride, 'pickDate');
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

  protected readonly calendarLabel = computed(() =>
    [this.labels.openCalendar, this.label()].filter(Boolean).join(', '),
  );

  protected readonly validDate = computed(() => formDate(this.date()));
  private readonly format = displayFormat(this.displayFormat, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  protected readonly text = computed(() => {
    const d = this.validDate();
    return d ? rubyDateFormat(this.locale(), this.format()).format(d) : '';
  });

  /** Day, month and year segments in the locale's order. */
  protected readonly specs = computed(() => dateSpecs(this.locale(), this.labels));
  protected readonly direction = computed(() => dateDirection(this.locale()));
  protected readonly parts = linkedSignal(() => dateParts(this.specs(), this.validDate()));
  protected readonly hasValue = computed(
    () => !!this.validDate() || this.parts().some((p) => p !== null),
  );
  protected readonly showClear = computed(
    () => this.clearable() && !this.isDisabled() && !this.readonly(),
  );
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly control = this.date;
  protected readonly empty = undefined;

  protected isBlocked(p: Preset): boolean {
    return blocked(this, p.date());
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

  protected readonly hide = (): undefined => void this.popover()?.hide();

  /** The preset that gives the current date is the selected row. */
  protected isPicked(p: Preset): boolean {
    const [a, b] = [p.date(), this.validDate()];
    return a && b ? sameDay(a, b) : a === b;
  }

  override writeValue(value: Date | string | null | undefined): void {
    super.writeValue(formDate(value));
    this.parts.set(dateParts(this.specs(), this.validDate()));
  }

  protected pick(date: Date | undefined): void {
    this.commit(date);
    this.parts.set(dateParts(this.specs(), this.validDate()));
  }

  /** Empties the date and any partly typed segments, then focuses the trigger again. */
  protected clear(): void {
    this.pick(undefined);
    this.focus();
  }

  /** Typing in the segments sets the date once day, month and year are all there and valid. */
  protected typed(parts: Array<number | null>): void {
    const date = segmentsDate(this.specs(), parts, this);
    if (date || this.date()) {
      this.commit(date);
    }
    this.parts.set(parts);
  }
}
