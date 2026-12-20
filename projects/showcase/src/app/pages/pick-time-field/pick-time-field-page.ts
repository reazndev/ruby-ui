import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { type RubyPickOption, RubySelect, RubyTimeField } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { ScReadout } from '@showcase/pages/choice-shared/readout';

@Component({
  selector: 'sc-pick-time-field-page',
  imports: [
    SC_KIT,
    RubyTimeField,
    RubyButton,
    ReactiveFormsModule,
    ScReadout,
    RubySwitch,
    RubySelect,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Time field"
      lede="Hours and minutes you type or step with the arrows. Stepped digits roll."
    >
      <sc-section title="24 hours">
        <div class="col">
          <ruby-time-field
            [(value)]="a"
            aria-label="Start"
          />
          <p class="note">{{ a() ?? '—' }}</p>
        </div>
      </sc-section>

      <sc-section title="12 hours">
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-time-field
              hour12
              [(value)]="b"
              aria-label="Start"
            />
            <p class="note">{{ b() ?? '—' }}</p>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Empty">
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-time-field
              [(value)]="c"
              aria-label="Start"
            />
            <p class="note">{{ c() ?? '—' }}</p>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <ruby-time-field
            disabled
            [value]="'09:59'"
            aria-label="Start"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Form control">
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-time-field
              [formControl]="start"
              aria-label="Start"
            />
            <sc-readout [value]="value()" />
            <button
              rubyButton
              (click)="toggle()"
              >{{ start.disabled ? 'Enable' : 'Disable' }}</button
            >
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          hour12: hour12(),
          seconds: seconds(),
          minuteStep: minuteStep(),
          clearable: clearable(),
          disabled: disabled(),
          readonly: readonly(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Minute step
            <ruby-select
              [options]="stepOptions"
              [value]="minuteStep()"
              (valueChange)="minuteStep.set($event ?? 1)"
              aria-label="Minute step"
          /></label>
          <ruby-switch [(checked)]="hour12">12 hours</ruby-switch>
          <ruby-switch [(checked)]="seconds">Seconds</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
          @if (!readonly()) {
            <ruby-switch [(checked)]="clearable">Clearable</ruby-switch>
          }
        </div>
        <ng-container *rubyLazy>
          <ruby-time-field
            [hour12]="hour12()"
            [seconds]="seconds()"
            [minuteStep]="minuteStep()"
            [clearable]="clearable()"
            [disabled]="disabled()"
            [readonly]="readonly()"
            [(value)]="tweaked"
            aria-label="Start"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickTimeFieldPage {
  protected readonly a = signal<string | null>('09:59');
  protected readonly b = signal<string | null>('14:05');
  protected readonly c = signal<string | null>(null);

  protected readonly tweaked = signal<string | null>('23:59');
  protected readonly hour12 = signal(false);
  protected readonly seconds = signal(false);
  protected readonly minuteStep = signal(1);
  protected readonly clearable = signal(false);
  protected readonly stepOptions: Array<RubyPickOption<number>> = [1, 5, 15, 30].map((value) => ({
    value,
    label: `${value} min`,
  }));
  protected readonly disabled = signal(false);
  protected readonly readonly = signal(false);

  protected readonly start = new FormControl<string | null>('18:00');
  protected readonly value = toSignal(this.start.valueChanges, {
    initialValue: this.start.value,
  });

  protected toggle(): void {
    if (this.start.disabled) {
      this.start.enable();
    } else {
      this.start.disable();
    }
  }
}
