import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import {
  RubyDateRangePicker,
  type RubyDateRangePickerLook,
  type RubyPickOption,
  RubySelect,
} from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import {
  ALIGN_OPTIONS,
  placementOf,
  type ScAlign,
  type ScSide,
  SIDE_OPTIONS,
} from '@showcase/kit/placement';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

const today = new Date();
const day = (offset: number) =>
  new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);

@Component({
  selector: 'sc-pick-date-range-page',
  imports: [SC_KIT, RubyDateRangePicker, DatePipe, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Date range picker"
      lede="Pick a start, then an end. The band follows the pointer."
    >
      <sc-versions>
        <sc-version
          name="presets"
          label="Default"
        >
          <div class="col">
            <ruby-date-range-picker
              [(start)]="a1"
              [(end)]="a2"
              aria-label="Dates"
            />
            <p class="note"
              >{{ (a1() | date: 'MMM d') ?? '—' }} → {{ (a2() | date: 'MMM d') ?? '—' }}</p
            >
          </div>
        </sc-version>
        <sc-version
          name="field"
          label="Field"
        >
          <div class="col">
            <ruby-date-range-picker
              look="field"
              [(start)]="b1"
              [(end)]="b2"
              aria-label="Dates"
            />
            <p class="note"
              >{{ (b1() | date: 'MMM d') ?? '—' }} → {{ (b2() | date: 'MMM d') ?? '—' }}</p
            >
          </div>
        </sc-version>
      </sc-versions>

      <sc-section
        title="Playground"
        [values]="{
          placement: placement(),
          look: look(),
          firstDay: firstDay(),
          months: months(),
          jumps: jumps(),
          readonly: readonly(),
          clearable: clearable(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Side
            <ruby-select
              [options]="sides"
              [value]="side()"
              (valueChange)="side.set($event ?? 'bottom')"
              aria-label="Side"
          /></label>
          <label class="ctrl"
            >Align
            <ruby-select
              [options]="aligns"
              [value]="align()"
              (valueChange)="align.set($event ?? 'start')"
              aria-label="Align"
          /></label>
          <label class="ctrl"
            >Look
            <ruby-select
              [options]="lookOptions"
              [value]="look()"
              (valueChange)="look.set($event ?? 'presets')"
              aria-label="Look"
          /></label>
          <label class="ctrl"
            >First day
            <ruby-select
              [options]="dayOptions"
              [value]="firstDay()"
              (valueChange)="firstDay.set($event ?? 1)"
              aria-label="Week starts on"
          /></label>
          <label class="ctrl"
            >Months
            <ruby-select
              [options]="monthOptions"
              [value]="months()"
              (valueChange)="months.set($event ?? 1)"
              aria-label="Months"
          /></label>
          <ruby-switch [(checked)]="jumps">Month and year navigation</ruby-switch>
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
          @if (!readonly()) {
            <ruby-switch [(checked)]="clearable">Clearable</ruby-switch>
          }
        </div>
        <ng-container *rubyLazy>
          <ruby-date-range-picker
            [placement]="placement()"
            [look]="look()"
            [firstDayOfWeek]="firstDay()"
            [months]="months()"
            [jumps]="jumps()"
            [readonly]="readonly()"
            [clearable]="clearable()"
            [(start)]="c1"
            [(end)]="c2"
            aria-label="Dates"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickDateRangePage {
  protected readonly sides = SIDE_OPTIONS;
  protected readonly side = signal<ScSide>('bottom');
  protected readonly aligns = ALIGN_OPTIONS;
  protected readonly align = signal<ScAlign>('start');
  protected readonly placement = computed(() => placementOf(this.side(), this.align()));
  protected readonly a1 = signal<Date | undefined>(undefined);
  protected readonly a2 = signal<Date | undefined>(undefined);
  protected readonly b1 = signal<Date | undefined>(day(-2));
  protected readonly b2 = signal<Date | undefined>(day(9));

  protected readonly lookOptions = pickOptions<RubyDateRangePickerLook>([
    'presets',
    'field',
    'segments',
  ]);
  protected readonly monthOptions: Array<RubyPickOption<1 | 2>> = [
    { value: 1, label: '1' },
    { value: 2, label: '2' },
  ];
  protected readonly months = signal<1 | 2>(1);
  protected readonly jumps = signal(false);
  protected readonly readonly = signal(false);
  protected readonly clearable = signal(false);
  protected readonly dayOptions: Array<RubyPickOption<1 | 7>> = [
    { value: 1, label: 'Monday' },
    { value: 7, label: 'Sunday' },
  ];
  protected readonly c1 = signal<Date | undefined>(undefined);
  protected readonly c2 = signal<Date | undefined>(undefined);
  protected readonly look = signal<RubyDateRangePickerLook>('presets');
  protected readonly firstDay = signal<1 | 7>(1);
}
