import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RuIcon, RuSegmented, RuSwitch, RuToggle, ruColumns2, ruLayoutGrid, ruLayoutList, ruTable } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

@Component({
  selector: 'sc-choice-segmented-page',
  imports: [SC_KIT, RuSegmented, RuToggle, RuSwitch, RuIcon, ReactiveFormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Segmented control" lede="The thumb slides to the selected option.">
      <sc-section title="Text">
        <ru-segmented value="week" aria-label="Range">
          @for (r of ranges; track r) {
            <button [ruToggle]="r.toLowerCase()">{{ r }}</button>
          }
        </ru-segmented>
      </sc-section>

      <sc-section title="Icons">
        <ru-segmented value="list" aria-label="View">
          @for (v of views; track v.value) {
            <button [ruToggle]="v.value" [attr.aria-label]="v.label"><ru-icon [icon]="v.icon" /></button>
          }
        </ru-segmented>
      </sc-section>

      <sc-section title="Tweak">
        <div class="tweak">
          <div class="stage">
            <ru-segmented value="1" [disabled]="off()" aria-label="Options">
              @for (o of options.slice(0, count()); track o) {
                <button [ruToggle]="o">Option {{ o }}</button>
              }
            </ru-segmented>
          </div>
          <div class="controls">
            <ru-segmented [value]="count()" (valueChange)="count.set($event ?? 3)" aria-label="Number of options">
              @for (n of counts; track n) {
                <button [ruToggle]="n">{{ n }}</button>
              }
            </ru-segmented>
            <ru-switch [(checked)]="off">Disabled</ru-switch>
          </div>
        </div>
      </sc-section>

      <sc-section title="Disabled">
        <div class="col">
          <ru-segmented value="day" aria-label="Range">
            <button ruToggle="day">Day</button>
            <button ruToggle="week" disabled>Week</button>
            <button ruToggle="month">Month</button>
          </ru-segmented>
          <ru-segmented value="month" disabled aria-label="Range">
            @for (r of ranges; track r) {
              <button [ruToggle]="r.toLowerCase()">{{ r }}</button>
            }
          </ru-segmented>
        </div>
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

  protected readonly counts = [2, 3, 5];
  protected readonly options = ['1', '2', '3', '4', '5'];
  protected readonly count = signal(3);
  protected readonly off = signal(false);

  protected readonly range = new FormControl('month');
  protected readonly value = toSignal(this.range.valueChanges, { initialValue: this.range.value });
}
