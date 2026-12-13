import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { map } from 'rxjs';
import { RubyRangeSlider, RubySegmented, RubySlider, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

@Component({
  selector: 'sc-choice-slider-page',
  imports: [SC_KIT, RubySlider, RubyRangeSlider, RubySegmented, RubyToggle, RubySwitch, ReactiveFormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Slider" lede="Drag the handle, click the track or press the arrow keys to choose a value.">
      <sc-section>
        <div class="stack">
          <ruby-slider [value]="60" label="Volume" />
          <ruby-slider [value]="4" min="0" max="10" label="Level" />
        </div>
      </sc-section>

      <sc-section title="Range">
        <div class="stack">
          <ruby-range-slider [value]="[20, 70]" label="Price" />
        </div>
      </sc-section>

      <sc-section title="Playground">
        <div class="controls">
          <ruby-segmented [value]="max()" (valueChange)="setMax($event ?? 100)" aria-label="Maximum">
            @for (m of maxes; track m) {
              <button [rubyToggle]="m">Max {{ m }}</button>
            }
          </ruby-segmented>
          <ruby-segmented [value]="step()" (valueChange)="step.set($event ?? 1)" aria-label="Step">
            @for (s of steps; track s) {
              <button [rubyToggle]="s">Step {{ s }}</button>
            }
          </ruby-segmented>
          <ruby-switch [(checked)]="spoken">Spoken as percent</ruby-switch>
          <ruby-switch [(checked)]="off">Disabled</ruby-switch>
        </div>
        <div class="tweak">
          <div class="stack">
            <ruby-slider [(value)]="one" [max]="max()" [step]="step()" [disabled]="off()" [valueText]="spoken() ? percentText : undefined" label="Amount" />
            <ruby-range-slider [(value)]="span" [max]="max()" [step]="step()" [disabled]="off()" [valueText]="spoken() ? percentText : undefined" label="Span" />
          </div>
        </div>
      </sc-section>

      <sc-section title="Disabled">
        <div class="stack">
          <ruby-slider [value]="40" disabled label="Locked" />
          <ruby-range-slider [value]="[30, 60]" disabled label="Locked range" />
        </div>
      </sc-section>

      <sc-section title="Reactive form">
        <form class="stack" [formGroup]="form">
          <ruby-slider formControlName="level" min="0" max="10" label="Level" />
          <ruby-range-slider formControlName="price" min="0" max="500" step="10" label="Price" />
          <sc-readout [value]="value()" />
        </form>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../choice-shared/choice.scss'],
  styles: `.stack { display: flex; flex-direction: column; gap: 40px; width: min(300px, 100%); padding-top: 32px; }`,
})
export class ChoiceSliderPage {
  protected readonly maxes = [10, 100, 1000];
  protected readonly steps = [1, 5, 25];
  protected readonly max = signal(100);
  protected readonly step = signal(1);
  protected readonly off = signal(false);
  protected readonly spoken = signal(false);
  protected readonly percentText = (v: number) => `${Math.round((v / this.max()) * 100)} percent`;
  protected readonly one = signal(40);
  protected readonly span = signal<[number, number]>([20, 70]);

  /** Keeps the demo values in range when the maximum shrinks. */
  protected setMax(max: number): void {
    const scale = max / this.max();
    this.max.set(max);
    this.one.update((v) => Math.round(v * scale));
    this.span.update(([a, b]) => [Math.round(a * scale), Math.round(b * scale)]);
  }

  protected readonly form = new FormGroup({
    level: new FormControl(4),
    price: new FormControl<[number, number]>([100, 300]),
  });
  protected readonly value = toSignal(this.form.valueChanges.pipe(map(() => this.form.getRawValue())), {
    initialValue: this.form.getRawValue(),
  });
}
