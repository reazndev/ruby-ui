import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  RuIcon,
  RuSwitch,
  RuToggle,
  RuToggleGroup,
  ruAlignCenter,
  ruAlignLeft,
  ruAlignRight,
  ruBold,
  ruCode,
  ruItalic,
  ruUnderline,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

@Component({
  selector: 'sc-choice-toggle-group-page',
  imports: [SC_KIT, RuToggleGroup, RuToggle, RuIcon, RuSwitch, ReactiveFormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Toggle group" lede="Pick several; picked neighbours fuse into one pill that stretches and splits.">
      <sc-section title="Icons">
        <ru-toggle-group [value]="['bold', 'italic']" aria-label="Format">
          @for (m of marks; track m.value) {
            <button [ruToggle]="m.value" [attr.aria-label]="m.label"><ru-icon [icon]="m.icon" /></button>
          }
        </ru-toggle-group>
      </sc-section>

      <sc-section title="Text">
        <div class="col">
          <ru-switch [(checked)]="daysDisabled">Disabled</ru-switch>
          <ru-toggle-group [(value)]="picked" [disabled]="daysDisabled()" aria-label="Days">
            @for (d of days; track d) {
              <button [ruToggle]="d.toLowerCase()">{{ d }}</button>
            }
          </ru-toggle-group>
          <sc-readout [value]="picked()" />
        </div>
      </sc-section>

      <sc-section title="Disabled">
        <div class="col">
          <ru-toggle-group [value]="['bold']" aria-label="Format">
            @for (m of marks; track m.value) {
              <button [ruToggle]="m.value" [attr.aria-label]="m.label" [disabled]="m.value === 'code'"><ru-icon [icon]="m.icon" /></button>
            }
          </ru-toggle-group>
          <ru-toggle-group [value]="['tue', 'wed']" disabled aria-label="Days">
            @for (d of days; track d) {
              <button [ruToggle]="d.toLowerCase()">{{ d }}</button>
            }
          </ru-toggle-group>
        </div>
      </sc-section>

      <sc-section title="Form control">
        <div class="col">
          <ru-toggle-group [formControl]="align" aria-label="Align">
            @for (a of aligns; track a.value) {
              <button [ruToggle]="a.value" [attr.aria-label]="a.value"><ru-icon [icon]="a.icon" /></button>
            }
          </ru-toggle-group>
          <sc-readout [value]="value()" />
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../choice-shared/choice.scss'],
})
export class ChoiceToggleGroupPage {
  protected readonly marks = [
    { value: 'bold', label: 'Bold', icon: ruBold },
    { value: 'italic', label: 'Italic', icon: ruItalic },
    { value: 'underline', label: 'Underline', icon: ruUnderline },
    { value: 'code', label: 'Code', icon: ruCode },
  ];
  protected readonly days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  protected readonly picked = signal(['mon', 'wed', 'thu']);
  protected readonly daysDisabled = signal(false);
  protected readonly aligns = [
    { value: 'left', icon: ruAlignLeft },
    { value: 'center', icon: ruAlignCenter },
    { value: 'right', icon: ruAlignRight },
  ];

  protected readonly align = new FormControl(['left']);
  protected readonly value = toSignal(this.align.valueChanges, { initialValue: this.align.value });
}
