import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyCalendar, RubyCalendarView, RubyPickOption, RubyRangeCalendar, RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '../../kit/kit';
import { pickOptions } from '../pixel-shared/pixel-shared';

const today = new Date();
const day = (offset: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
const weekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;

@Component({
  selector: 'sc-pick-calendar-page',
  imports: [SC_KIT, RubyCalendar, RubyRangeCalendar, DatePipe, RubySwitch, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Calendar" lede="Months slide the way you travel. Today has a dot.">
      <sc-versions>
        <sc-version name="month" label="Default">
          <div class="col">
            <ruby-calendar [(date)]="month" />
            <p class="note">{{ month() | date: 'mediumDate' }}</p>
          </div>
        </sc-version>
        <sc-version name="week" label="Week strip">
          <div class="col">
            <ruby-calendar view="week" [(date)]="week" />
            <p class="note">{{ week() | date: 'mediumDate' }}</p>
          </div>
        </sc-version>
      </sc-versions>

      <sc-section title="Week starts on Sunday">
        <ruby-calendar [firstDayOfWeek]="7" [(date)]="sunday" />
      </sc-section>

      <sc-section title="Range">
        <div class="col">
          <ruby-range-calendar [(startDate)]="from" [(endDate)]="to" />
          <p class="note">{{ from() | date: 'MMM d' }} → {{ to() | date: 'MMM d' }}</p>
        </div>
      </sc-section>

      <sc-section title="Disabled days">
        <div class="col">
          <ruby-calendar [dateDisabled]="weekend" [min]="min" [(date)]="workday" />
          <p class="note">Weekdays from yesterday on</p>
        </div>
      </sc-section>

      <sc-section title="Disabled">
        <ruby-calendar disabled [date]="month()" />
        <ruby-range-calendar disabled [startDate]="from()" [endDate]="to()" />
      </sc-section>

      <sc-section title="Playground" [values]="{ view: view(), firstDay: firstDay(), disabled: disabled() }">
        <div class="controls">
          <label class="ctrl">View <ruby-select
            [options]="viewOptions"
            [value]="view()"
            (valueChange)="view.set($event ?? 'month')"
            aria-label="View" /></label>
          <label class="ctrl">First day <ruby-select
            [options]="dayOptions"
            [value]="firstDay()"
            (valueChange)="firstDay.set($event ?? 1)"
            aria-label="Week starts on" /></label>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ruby-calendar
          [view]="view()"
          [firstDayOfWeek]="firstDay()"
          [disabled]="disabled()"
          [(date)]="tweaked" />
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickCalendarPage {
  protected readonly month = signal<Date | undefined>(day(2));
  protected readonly week = signal<Date | undefined>(day(1));
  protected readonly from = signal<Date | undefined>(day(-2));
  protected readonly to = signal<Date | undefined>(day(9));
  protected readonly workday = signal<Date | undefined>(undefined);
  protected readonly weekend = weekend;
  protected readonly min = day(-1);

  protected readonly sunday = signal<Date | undefined>(day(0));
  protected readonly viewOptions = pickOptions<RubyCalendarView>(['month', 'week']);
  protected readonly dayOptions: RubyPickOption<1 | 7>[] = [{ value: 1, label: 'Monday' }, { value: 7, label: 'Sunday' }];
  protected readonly tweaked = signal<Date | undefined>(day(0));
  protected readonly view = signal<RubyCalendarView>('month');
  protected readonly firstDay = signal<1 | 7>(1);
  protected readonly disabled = signal(false);
}
