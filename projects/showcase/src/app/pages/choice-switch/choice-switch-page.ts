import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

@Component({
  selector: 'sc-choice-switch-page',
  imports: [SC_KIT, RubySwitch, ReactiveFormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Switch" lede="Turn a setting on or off. The change takes effect immediately.">
      <sc-section>
        <div class="rows">
          <ruby-switch [checked]="true">Auto-deploy</ruby-switch>
          <ruby-switch>Preview comments</ruby-switch>
          <ruby-switch disabled>Off and locked</ruby-switch>
          <ruby-switch [checked]="true" disabled>On and locked</ruby-switch>
        </div>
      </sc-section>

      <sc-section title="Long label">
        <div class="rows">
          <ruby-switch [checked]="true">{{ longLabel }}</ruby-switch>
        </div>
      </sc-section>

      <sc-section title="Without a label">
        <ruby-switch [checked]="true" aria-label="Sync" />
      </sc-section>

      <sc-section title="Form control">
        <div class="col">
          <ruby-switch [formControl]="sync">Sync</ruby-switch>
          <sc-readout [value]="value()" />
        </div>
      </sc-section>
      <sc-section title="Playground" [values]="{ disabled: disabled() }">
        <div class="controls">
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <div class="rows">
          <ruby-switch [(checked)]="checked" [disabled]="disabled()">Auto-deploy</ruby-switch>
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../choice-shared/choice.scss'],
})
export class ChoiceSwitchPage {
  protected readonly checked = signal(false);
  protected readonly disabled = signal(false);
  protected readonly longLabel = 'Deploy every push to the main branch after checks pass';

  protected readonly sync = new FormControl(true);
  protected readonly value = toSignal(this.sync.valueChanges, { initialValue: this.sync.value });
}
