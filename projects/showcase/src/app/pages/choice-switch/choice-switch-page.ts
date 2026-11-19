import { ChangeDetectionStrategy, Component } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RuSwitch, RuSwitchLook } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

@Component({
  selector: 'sc-choice-switch-page',
  imports: [SC_KIT, RuSwitch, ReactiveFormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Switch" lede="The knob stretches while pressed.">
      <sc-versions>
        @for (v of versions; track v.look) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="rows">
              <ru-switch [look]="v.look" [checked]="true">Auto-deploy</ru-switch>
              <ru-switch [look]="v.look">Preview comments</ru-switch>
              <ru-switch [look]="v.look" [checked]="true" disabled>Locked</ru-switch>
            </div>
          </sc-version>
        }
      </sc-versions>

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
  protected readonly versions: { name: string; label: string; look: RuSwitchLook }[] = [
    { name: 'A', label: 'Sketch pill', look: 'pill' },
    { name: 'B', label: 'Icon knob', look: 'icon' },
    { name: 'C', label: 'Liquid fill', look: 'liquid' },
  ];

  protected readonly sync = new FormControl(true);
  protected readonly value = toSignal(this.sync.valueChanges, { initialValue: this.sync.value });
}
