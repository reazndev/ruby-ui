import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuDatePicker } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

const today = new Date();

@Component({
  selector: 'sc-pick-date-picker-page',
  imports: [SC_KIT, RuDatePicker, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Date picker" lede="A field that opens a calendar. A sheet on phones.">
      <sc-versions>
        <sc-version name="A" label="Field popover">
          <div class="col">
            <ru-date-picker [(date)]="a" aria-label="Due date" />
            <p class="note">{{ a() | date: 'mediumDate' }}</p>
          </div>
        </sc-version>
        <sc-version name="B" label="Pill presets">
          <div class="col">
            <ru-date-picker look="pill" [(date)]="b" placeholder="Due date" aria-label="Due date" />
            <p class="note">{{ (b() | date: 'mediumDate') ?? '—' }}</p>
          </div>
        </sc-version>
        <sc-version name="C" label="Typed segments">
          <div class="col">
            <ru-date-picker look="segments" [(date)]="c" aria-label="Due date" />
            <p class="note">{{ (c() | date: 'mediumDate') ?? '—' }}</p>
          </div>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickDatePickerPage {
  protected readonly a = signal<Date | undefined>(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3));
  protected readonly b = signal<Date | undefined>(undefined);
  protected readonly c = signal<Date | undefined>(new Date(today.getFullYear(), today.getMonth(), today.getDate()));
}
