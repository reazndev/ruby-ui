import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RuRadio, RuRadioGroup } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

@Component({
  selector: 'sc-choice-radio-page',
  imports: [SC_KIT, RuRadioGroup, RuRadio, FormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Radio group" lede="Arrow keys move the pick; the well turns ruby and the dot springs in.">
      <sc-section title="Vertical">
        <ru-radio-group value="week" aria-label="Digest">
          @for (o of digests; track o.value) {
            <ru-radio [value]="o.value" [disabled]="!!o.off">{{ o.label }}</ru-radio>
          }
        </ru-radio-group>
      </sc-section>

      <sc-section title="Disabled group">
        <ru-radio-group value="day" disabled aria-label="Digest">
          @for (o of digests; track o.value) {
            <ru-radio [value]="o.value">{{ o.label }}</ru-radio>
          }
        </ru-radio-group>
      </sc-section>

      <sc-section title="Horizontal, template form (ngModel)">
        <div class="col">
          <ru-radio-group orientation="horizontal" [(ngModel)]="size" name="size" aria-label="Size">
            <ru-radio value="s">Small</ru-radio>
            <ru-radio value="m">Medium</ru-radio>
            <ru-radio value="l">Large</ru-radio>
          </ru-radio-group>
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
}
