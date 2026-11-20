import { ChangeDetectionStrategy, Component } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { map } from 'rxjs';
import { RuRangeSlider, RuSlider } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

@Component({
  selector: 'sc-choice-slider-page',
  imports: [SC_KIT, RuSlider, RuRangeSlider, ReactiveFormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Slider" lede="Drag, click the bar or use the arrow keys; the number rolls as it changes.">
      <sc-section title="Value bar">
        <div class="stack">
          <ru-slider [value]="60" label="Volume" />
          <ru-slider [value]="4" min="0" max="10" label="Level" />
        </div>
      </sc-section>

      <sc-section title="Range">
        <div class="stack">
          <ru-range-slider [value]="[20, 70]" label="Price" />
        </div>
      </sc-section>

      <sc-section title="Disabled">
        <div class="stack">
          <ru-slider [value]="40" disabled label="Locked" />
          <ru-range-slider [value]="[30, 60]" disabled label="Locked range" />
        </div>
      </sc-section>

      <sc-section title="Reactive form">
        <form class="stack" [formGroup]="form">
          <ru-slider formControlName="level" min="0" max="10" label="Level" />
          <ru-range-slider formControlName="price" min="0" max="500" step="10" label="Price" />
          <sc-readout [value]="value()" />
        </form>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../choice-shared/choice.scss'],
  styles: `.stack { display: flex; flex-direction: column; gap: 40px; width: min(300px, 100%); padding-top: 32px; }`,
})
export class ChoiceSliderPage {
  protected readonly form = new FormGroup({
    level: new FormControl(4),
    price: new FormControl<[number, number]>([100, 300]),
  });
  protected readonly value = toSignal(this.form.valueChanges.pipe(map(() => this.form.getRawValue())), {
    initialValue: this.form.getRawValue(),
  });
}
