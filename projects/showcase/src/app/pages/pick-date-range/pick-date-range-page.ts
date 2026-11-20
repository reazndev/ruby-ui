import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuDateRangePicker } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

const today = new Date();
const day = (offset: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);

@Component({
  selector: 'sc-pick-date-range-page',
  imports: [SC_KIT, RuDateRangePicker, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Date range picker" lede="Pick a start, then an end. The band follows the pointer.">
      <sc-versions>
        <sc-version name="presets" label="Default">
          <div class="col">
            <ru-date-range-picker [(start)]="a1" [(end)]="a2" aria-label="Dates" />
            <p class="note">{{ (a1() | date: 'MMM d') ?? '—' }} → {{ (a2() | date: 'MMM d') ?? '—' }}</p>
          </div>
        </sc-version>
        <sc-version name="field" label="Field">
          <div class="col">
            <ru-date-range-picker look="field" [(start)]="b1" [(end)]="b2" aria-label="Dates" />
            <p class="note">{{ (b1() | date: 'MMM d') ?? '—' }} → {{ (b2() | date: 'MMM d') ?? '—' }}</p>
          </div>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickDateRangePage {
  protected readonly a1 = signal<Date | undefined>(undefined);
  protected readonly a2 = signal<Date | undefined>(undefined);
  protected readonly b1 = signal<Date | undefined>(day(-2));
  protected readonly b2 = signal<Date | undefined>(day(9));
}
