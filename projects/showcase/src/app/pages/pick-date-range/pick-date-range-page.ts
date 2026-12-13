import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyDateRangePicker, RubyDateRangePickerLook } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '../../kit/kit';

const today = new Date();
const day = (offset: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);

@Component({
  selector: 'sc-pick-date-range-page',
  imports: [SC_KIT, RubyDateRangePicker, DatePipe, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Date range picker" lede="Pick a start, then an end. The band follows the pointer.">
      <sc-versions>
        <sc-version name="presets" label="Default">
          <div class="col">
            <ruby-date-range-picker [(start)]="a1" [(end)]="a2" aria-label="Dates" />
            <p class="note">{{ (a1() | date: 'MMM d') ?? '—' }} → {{ (a2() | date: 'MMM d') ?? '—' }}</p>
          </div>
        </sc-version>
        <sc-version name="field" label="Field">
          <div class="col">
            <ruby-date-range-picker look="field" [(start)]="b1" [(end)]="b2" aria-label="Dates" />
            <p class="note">{{ (b1() | date: 'MMM d') ?? '—' }} → {{ (b2() | date: 'MMM d') ?? '—' }}</p>
          </div>
        </sc-version>
      </sc-versions>

      <sc-section title="Tweak">
        <div class="controls">
          <ruby-segmented [value]="look()" (valueChange)="look.set($event ?? 'presets')" aria-label="Look">
            <button rubyToggle="presets">Presets</button>
            <button rubyToggle="field">Field</button>
          </ruby-segmented>
          <ruby-segmented [value]="firstDay()" (valueChange)="firstDay.set($event ?? 1)" aria-label="Week starts on">
            <button [rubyToggle]="1">Monday</button>
            <button [rubyToggle]="7">Sunday</button>
          </ruby-segmented>
        </div>
        <div class="tweak">
          <div class="stage">
            <ruby-date-range-picker [look]="look()" [firstDayOfWeek]="firstDay()" [(start)]="c1" [(end)]="c2" aria-label="Dates" />
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickDateRangePage {
  protected readonly a1 = signal<Date | undefined>(undefined);
  protected readonly a2 = signal<Date | undefined>(undefined);
  protected readonly b1 = signal<Date | undefined>(day(-2));
  protected readonly b2 = signal<Date | undefined>(day(9));

  protected readonly c1 = signal<Date | undefined>(undefined);
  protected readonly c2 = signal<Date | undefined>(undefined);
  protected readonly look = signal<RubyDateRangePickerLook>('presets');
  protected readonly firstDay = signal<1 | 7>(1);
}
