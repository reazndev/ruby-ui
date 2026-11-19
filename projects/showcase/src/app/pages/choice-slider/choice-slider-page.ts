import { ChangeDetectionStrategy, Component } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { map } from 'rxjs';
import { RuRangeSlider, RuSlider, RuSliderLook } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

@Component({
  selector: 'sc-choice-slider-page',
  imports: [SC_KIT, RuSlider, RuRangeSlider, ReactiveFormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Slider" lede="Drag, click the track or use the arrow keys.">
      <sc-versions>
        @for (v of versions; track v.look) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="stack">
              <ru-slider [look]="v.look" [value]="v.single" [step]="v.step" label="Volume" />
              <ru-range-slider [look]="v.look" [value]="[20, 70]" [step]="v.step" label="Price" />
            </div>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Disabled">
        <div class="stack">
          <ru-slider [value]="40" disabled label="Locked" />
        </div>
      </sc-section>

      <sc-section title="Reactive form">
        <form class="stack" [formGroup]="form">
          <ru-slider look="steps" formControlName="level" min="0" max="10" label="Level" />
          <ru-range-slider formControlName="price" min="0" max="500" step="10" label="Price" />
          <sc-readout [value]="value()" />
        </form>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../choice-shared/choice.scss'],
  styles: `.stack { display: flex; flex-direction: column; gap: 28px; width: min(300px, 100%); }`,
})
export class ChoiceSliderPage {
  protected readonly versions: { name: string; label: string; look: RuSliderLook; single: number; step: number }[] = [
    { name: 'A', label: 'Thin well', look: 'thin', single: 60, step: 1 },
    { name: 'B', label: 'Value bar', look: 'bar', single: 60, step: 1 },
    { name: 'C', label: 'Spring steps', look: 'steps', single: 60, step: 10 },
  ];

  protected readonly form = new FormGroup({
    level: new FormControl(4),
    price: new FormControl<[number, number]>([100, 300]),
  });
  protected readonly value = toSignal(this.form.valueChanges.pipe(map(() => this.form.getRawValue())), {
    initialValue: this.form.getRawValue(),
  });
}
