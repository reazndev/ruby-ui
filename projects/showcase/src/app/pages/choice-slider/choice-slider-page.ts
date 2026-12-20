import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RubyRangeSlider, RubySlider, RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { ScReadout } from '@showcase/pages/choice-shared/readout';
import { map } from 'rxjs';

@Component({
  selector: 'sc-choice-slider-page',
  imports: [
    SC_KIT,
    RubySlider,
    RubyRangeSlider,
    RubySelect,
    RubySwitch,
    ReactiveFormsModule,
    ScReadout,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Slider"
      lede="Drag the handle, click the track or press the arrow keys to choose a value."
    >
      <sc-section>
        <div class="stack">
          <ruby-slider
            [value]="60"
            label="Volume"
          />
          <ruby-slider
            [value]="4"
            min="0"
            max="10"
            label="Level"
          />
        </div>
      </sc-section>

      <sc-section title="Range">
        <ng-container *rubyLazy>
          <div class="stack">
            <ruby-range-slider
              [value]="[20, 70]"
              label="Price"
            />
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Steps">
        <ng-container *rubyLazy>
          <div class="stack">
            <ruby-slider
              [value]="50"
              step="25"
              label="Quality"
            />
            <ruby-range-slider
              [value]="[100, 300]"
              max="500"
              step="50"
              label="Budget"
            />
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <div class="stack">
            <ruby-slider
              [value]="40"
              disabled
              label="Locked"
            />
            <ruby-range-slider
              [value]="[30, 60]"
              disabled
              label="Locked range"
            />
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Reactive form">
        <ng-container *rubyLazy>
          <form
            class="stack"
            [formGroup]="form"
          >
            <ruby-slider
              formControlName="level"
              min="0"
              max="10"
              label="Level"
            />
            <ruby-range-slider
              formControlName="price"
              min="0"
              max="500"
              step="10"
              label="Price"
            />
            <sc-readout [value]="value()" />
          </form>
        </ng-container>
      </sc-section>
      <sc-section
        title="Playground"
        [values]="{ max: max(), step: step(), readonly: readonly(), disabled: disabled() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Max
            <ruby-select
              [options]="maxes"
              [value]="max()"
              (valueChange)="setMax($event ?? 100)"
              aria-label="Max"
          /></label>
          <label class="ctrl"
            >Step
            <ruby-select
              [options]="steps"
              [value]="step()"
              (valueChange)="step.set($event ?? 1)"
              aria-label="Step"
          /></label>
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <div class="stack">
            <ruby-slider
              [(value)]="one"
              [max]="max()"
              [step]="step()"
              [readonly]="readonly()"
              [disabled]="disabled()"
              label="Amount"
            />
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../choice-shared/choice.scss'],
  styles: `
    .stack {
      display: flex;
      flex-direction: column;
      gap: 40px;
      width: min(300px, 100%);
      padding-top: 32px;
    }
  `,
})
export class ChoiceSliderPage {
  protected readonly maxes = [10, 100, 1000].map((value) => ({ value, label: String(value) }));
  protected readonly steps = [1, 5, 25].map((value) => ({ value, label: String(value) }));
  protected readonly max = signal(100);
  protected readonly step = signal(1);
  protected readonly readonly = signal(false);
  protected readonly disabled = signal(false);
  protected readonly one = signal(40);

  protected readonly form = new FormGroup({
    level: new FormControl(4),
    price: new FormControl<[number, number]>([100, 300]),
  });
  protected readonly value = toSignal(
    this.form.valueChanges.pipe(map(() => this.form.getRawValue())),
    {
      initialValue: this.form.getRawValue(),
    },
  );

  /** Keeps the demo values in range when the maximum shrinks. */
  protected setMax(max: number): void {
    const scale = max / this.max();
    this.max.set(max);
    this.one.update((v) => Math.round(v * scale));
  }
}
