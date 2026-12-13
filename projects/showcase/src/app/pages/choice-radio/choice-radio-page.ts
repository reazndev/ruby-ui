import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RubyRadio, RubyRadioGroup, RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

@Component({
  selector: 'sc-choice-radio-page',
  imports: [SC_KIT, RubyRadioGroup, RubyRadio, RubySegmented, RubyToggle, RubySwitch, FormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Radio group" lede="Use the arrow keys to change the selection.">
      <sc-section title="Vertical">
        <ruby-radio-group value="week" aria-label="Digest">
          @for (o of digests; track o.value) {
            <ruby-radio [value]="o.value" [disabled]="!!o.off">{{ o.label }}</ruby-radio>
          }
        </ruby-radio-group>
      </sc-section>

      <sc-section title="Tweak">
        <div class="controls">
          <ruby-segmented [value]="orientation()" (valueChange)="orientation.set($event ?? 'vertical')" aria-label="Orientation">
            <button rubyToggle="vertical">Vertical</button>
            <button rubyToggle="horizontal">Horizontal</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="off">Disabled</ruby-switch>
          <ruby-switch [(checked)]="long">Long labels</ruby-switch>
        </div>
        <div class="tweak">
          <div class="stage">
            <ruby-radio-group value="week" [orientation]="orientation()" [disabled]="off()" aria-label="Digest">
              @for (o of digests; track o.value) {
                <ruby-radio [value]="o.value" [disabled]="!!o.off">{{ long() ? o.label + ', sent at 9:00 in your time zone' : o.label }}</ruby-radio>
              }
            </ruby-radio-group>
          </div>
        </div>
      </sc-section>

      <sc-section title="Disabled group">
        <ruby-radio-group value="day" disabled aria-label="Digest">
          @for (o of digests; track o.value) {
            <ruby-radio [value]="o.value">{{ o.label }}</ruby-radio>
          }
        </ruby-radio-group>
      </sc-section>

      <sc-section title="Horizontal, template form (ngModel)">
        <div class="col">
          <ruby-radio-group orientation="horizontal" [(ngModel)]="size" name="size" aria-label="Size">
            <ruby-radio value="s">Small</ruby-radio>
            <ruby-radio value="m">Medium</ruby-radio>
            <ruby-radio value="l">Large</ruby-radio>
          </ruby-radio-group>
          <sc-readout [value]="size()" />
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../choice-shared/choice.scss'],
})
export class ChoiceRadioPage {
  protected readonly digests = [
    { value: 'day', label: 'Daily' },
    { value: 'week', label: 'Weekly' },
    { value: 'month', label: 'Monthly' },
    { value: 'never', label: 'Never', off: true },
  ];
  protected readonly size = signal('m');
  protected readonly orientation = signal<'vertical' | 'horizontal'>('vertical');
  protected readonly off = signal(false);
  protected readonly long = signal(false);
}
