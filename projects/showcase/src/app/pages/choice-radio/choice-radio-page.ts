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
    <sc-page title="Radio group" lede="Arrow keys move the pick; the dot springs in.">
      <sc-versions>
        <sc-version name="A" label="Ruby dot">
          <ru-radio-group value="week" aria-label="Digest">
            @for (o of digests; track o.value) {
              <ru-radio [value]="o.value" [disabled]="!!o.off">{{ o.label }}</ru-radio>
            }
          </ru-radio-group>
        </sc-version>
        <sc-version name="B" label="Raised pearl">
          <ru-radio-group look="pearl" value="week" aria-label="Digest">
            @for (o of digests; track o.value) {
              <ru-radio [value]="o.value" [disabled]="!!o.off">{{ o.label }}</ru-radio>
            }
          </ru-radio-group>
        </sc-version>
        <sc-version name="C" label="Notched cards">
          <ru-radio-group look="cards" value="pro" aria-label="Plan" class="plans">
            @for (p of plans; track p.value) {
              <ru-radio [value]="p.value">
                <b class="plan">{{ p.label }}</b>
                <span class="price">{{ p.price }}</span>
              </ru-radio>
            }
          </ru-radio-group>
        </sc-version>
      </sc-versions>

      <sc-section title="Template form (ngModel)">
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
  styles: `
    .plans { width: 100%; }
    .plan { font-size: 14px; font-weight: 600; }
    .price { font-size: 13px; color: var(--fg-2); font-variant-numeric: tabular-nums; }
  `,
})
export class ChoiceRadioPage {
  protected readonly digests = [
    { value: 'day', label: 'Daily' },
    { value: 'week', label: 'Weekly' },
    { value: 'month', label: 'Monthly' },
    { value: 'never', label: 'Never', off: true },
  ];
  protected readonly plans = [
    { value: 'free', label: 'Free', price: '$0' },
    { value: 'pro', label: 'Pro', price: '$12 / mo' },
    { value: 'team', label: 'Team', price: '$40 / mo' },
  ];
  protected readonly size = signal('m');
}
