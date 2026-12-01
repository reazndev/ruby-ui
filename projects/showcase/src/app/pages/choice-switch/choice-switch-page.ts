import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RuSwitch } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

@Component({
  selector: 'sc-choice-switch-page',
  imports: [SC_KIT, RuSwitch, ReactiveFormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Switch" lede="The knob's icon morphs from a cross to a check; the knob stretches while pressed.">
      <sc-section title="States">
        <div class="rows">
          <ru-switch [checked]="true">Auto-deploy</ru-switch>
          <ru-switch>Preview comments</ru-switch>
          <ru-switch disabled>Off and locked</ru-switch>
          <ru-switch [checked]="true" disabled>On and locked</ru-switch>
        </div>
      </sc-section>

      <sc-section title="Tweak">
        <div class="tweak">
          <div class="stage rows">
            <ru-switch [(checked)]="on" [disabled]="off()">{{ long() ? longLabel : 'Auto-deploy' }}</ru-switch>
          </div>
          <div class="controls">
            <ru-switch [(checked)]="off">Disabled</ru-switch>
            <ru-switch [(checked)]="long">Long label</ru-switch>
          </div>
        </div>
      </sc-section>

      <sc-section title="Without a label">
        <ru-switch [checked]="true" aria-label="Sync" />
      </sc-section>

      <sc-section title="Form control">
        <div class="col">
          <ru-switch [formControl]="sync">Sync</ru-switch>
          <sc-readout [value]="value()" />
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../choice-shared/choice.scss'],
})
export class ChoiceSwitchPage {
  protected readonly on = signal(true);
  protected readonly off = signal(false);
  protected readonly long = signal(false);
  protected readonly longLabel = 'Deploy every push to the main branch after checks pass';

  protected readonly sync = new FormControl(true);
  protected readonly value = toSignal(this.sync.valueChanges, { initialValue: this.sync.value });
}
