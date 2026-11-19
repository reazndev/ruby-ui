import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuCalendar, RuRangeCalendar } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

const today = new Date();
const day = (offset: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);

@Component({
  selector: 'sc-pick-calendar-page',
  imports: [SC_KIT, RuCalendar, RuRangeCalendar, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Calendar" lede="Months slide the way you travel. Today has a dot.">
      <sc-versions>
        <sc-version name="A" label="Ruby disc">
          <div class="col">
            <ru-calendar [(date)]="a" />
            <p class="note">{{ a() | date: 'mediumDate' }}</p>
          </div>
        </sc-version>
        <sc-version name="B" label="Soft wells">
          <div class="col">
            <ru-calendar look="well" [(date)]="b" />
            <p class="note">{{ b() | date: 'mediumDate' }}</p>
          </div>
        </sc-version>
        <sc-version name="C" label="Week strip">
          <div class="col">
            <ru-calendar look="week" [(date)]="c" />
            <p class="note">{{ c() | date: 'mediumDate' }}</p>
          </div>
        </sc-version>
      </sc-versions>

      <sc-section title="Range">
        <sc-versions class="full">
          <sc-version name="A" label="Concave bridge">
            <ru-range-calendar [(startDate)]="from" [(endDate)]="to" />
          </sc-version>
          <sc-version name="B" label="Pill band">
            <ru-range-calendar band="pill" [(startDate)]="from2" [(endDate)]="to2" />
          </sc-version>
          <sc-version name="C" label="Well days">
            <ru-range-calendar band="cells" [(startDate)]="from3" [(endDate)]="to3" />
          </sc-version>
        </sc-versions>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickCalendarPage {
  protected readonly a = signal<Date | undefined>(day(2));
  protected readonly b = signal<Date | undefined>(day(-3));
  protected readonly c = signal<Date | undefined>(day(1));
  protected readonly from = signal<Date | undefined>(day(-2));
  protected readonly to = signal<Date | undefined>(day(9));
  protected readonly from2 = signal<Date | undefined>(day(-2));
  protected readonly to2 = signal<Date | undefined>(day(9));
  protected readonly from3 = signal<Date | undefined>(day(-2));
  protected readonly to3 = signal<Date | undefined>(day(9));
}
