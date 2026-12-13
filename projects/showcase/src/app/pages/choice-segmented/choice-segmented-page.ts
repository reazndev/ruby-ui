import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyIcon, rubyColumns2, rubyLayoutGrid, rubyLayoutList, rubyTable } from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

@Component({
  selector: 'sc-choice-segmented-page',
  imports: [SC_KIT, RubySegmented, RubyToggle, RubySwitch, RubyIcon, ReactiveFormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Segmented control" lede="The thumb slides to the selected option.">
      <sc-section title="Text">
        <ruby-segmented value="week" aria-label="Range">
          @for (r of ranges; track r) {
            <button [rubyToggle]="r.toLowerCase()">{{ r }}</button>
          }
        </ruby-segmented>
      </sc-section>

      <sc-section title="Icons">
        <ruby-segmented value="list" aria-label="View">
          @for (v of views; track v.value) {
            <button [rubyToggle]="v.value" [attr.aria-label]="v.label"><ruby-icon [icon]="v.icon" /></button>
          }
        </ruby-segmented>
      </sc-section>

      <sc-section title="Tweak">
        <div class="controls">
          <ruby-segmented [value]="count()" (valueChange)="count.set($event ?? 3)" aria-label="Number of options">
            @for (n of counts; track n) {
              <button [rubyToggle]="n">{{ n }}</button>
            }
          </ruby-segmented>
          <ruby-switch [(checked)]="off">Disabled</ruby-switch>
        </div>
        <div class="tweak">
          <div class="stage">
            <ruby-segmented value="1" [disabled]="off()" aria-label="Options">
              @for (o of options.slice(0, count()); track o) {
                <button [rubyToggle]="o">Option {{ o }}</button>
              }
            </ruby-segmented>
          </div>
        </div>
      </sc-section>

      <sc-section title="Disabled">
        <div class="col">
          <ruby-segmented value="day" aria-label="Range">
            <button rubyToggle="day">Day</button>
            <button rubyToggle="week" disabled>Week</button>
            <button rubyToggle="month">Month</button>
          </ruby-segmented>
          <ruby-segmented value="month" disabled aria-label="Range">
            @for (r of ranges; track r) {
              <button [rubyToggle]="r.toLowerCase()">{{ r }}</button>
            }
          </ruby-segmented>
        </div>
      </sc-section>

      <sc-section title="Form control">
        <div class="col">
          <ruby-segmented [formControl]="range" aria-label="Range">
            @for (r of ranges; track r) {
              <button [rubyToggle]="r.toLowerCase()">{{ r }}</button>
            }
          </ruby-segmented>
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
    { value: 'list', label: 'List', icon: rubyLayoutList },
    { value: 'board', label: 'Board', icon: rubyColumns2 },
    { value: 'grid', label: 'Grid', icon: rubyLayoutGrid },
    { value: 'table', label: 'Table', icon: rubyTable },
  ];

  protected readonly counts = [2, 3, 5];
  protected readonly options = ['1', '2', '3', '4', '5'];
  protected readonly count = signal(3);
  protected readonly off = signal(false);

  protected readonly range = new FormControl('month');
  protected readonly value = toSignal(this.range.valueChanges, { initialValue: this.range.value });
}
