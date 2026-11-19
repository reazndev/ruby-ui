import { ChangeDetectionStrategy, Component } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RuIcon, RuSegmented, RuToggle, ruColumns2, ruLayoutGrid, ruLayoutList, ruTable } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

@Component({
  selector: 'sc-choice-segmented-page',
  imports: [SC_KIT, RuSegmented, RuToggle, RuIcon, ReactiveFormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Segmented control" lede="Pick one; the thumb springs to it.">
      <sc-versions>
        <sc-version name="A" label="Sketch thumb">
          <ru-segmented value="week" aria-label="Range">
            @for (r of ranges; track r) {
              <button [ruToggle]="r.toLowerCase()">{{ r }}</button>
            }
          </ru-segmented>
        </sc-version>
        <sc-version name="B" label="Ruby liquid">
          <ru-segmented look="ruby" value="week" aria-label="Range">
            @for (r of ranges; track r) {
              <button [ruToggle]="r.toLowerCase()">{{ r }}</button>
            }
          </ru-segmented>
        </sc-version>
        <sc-version name="C" label="Icon expand">
          <ru-segmented look="expand" value="list" aria-label="View">
            @for (v of views; track v.value) {
              <button [ruToggle]="v.value" [attr.aria-label]="v.label">
                <ru-icon [icon]="v.icon" /><span class="ru-toggle-label">{{ v.label }}</span>
              </button>
            }
          </ru-segmented>
        </sc-version>
      </sc-versions>

      <sc-section title="Disabled option">
        <ru-segmented value="day" aria-label="Range">
          <button ruToggle="day">Day</button>
          <button ruToggle="week" disabled>Week</button>
          <button ruToggle="month">Month</button>
        </ru-segmented>
      </sc-section>

      <sc-section title="Form control">
        <div class="col">
          <ru-segmented [formControl]="range" aria-label="Range">
            @for (r of ranges; track r) {
              <button [ruToggle]="r.toLowerCase()">{{ r }}</button>
            }
          </ru-segmented>
          <sc-readout [value]="value()" />
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../choice-shared/choice.scss'],
})
export class ChoiceSegmentedPage {
  protected readonly ranges = ['Day', 'Week', 'Month', 'Year'];
  protected readonly views = [
    { value: 'list', label: 'List', icon: ruLayoutList },
    { value: 'board', label: 'Board', icon: ruColumns2 },
    { value: 'grid', label: 'Grid', icon: ruLayoutGrid },
    { value: 'table', label: 'Table', icon: ruTable },
  ];

  protected readonly range = new FormControl('month');
  protected readonly value = toSignal(this.range.valueChanges, { initialValue: this.range.value });
}
