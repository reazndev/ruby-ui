import { ChangeDetectionStrategy, Component } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  RuIcon,
  RuToggle,
  RuToggleGroup,
  RuToggleGroupLook,
  ruAlignCenter,
  ruAlignLeft,
  ruAlignRight,
  ruBold,
  ruCode,
  ruItalic,
  ruUnderline,
} from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

@Component({
  selector: 'sc-choice-toggle-group-page',
  imports: [SC_KIT, RuToggleGroup, RuToggle, RuIcon, ReactiveFormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Toggle group" lede="Pick several; picked options rise or sink.">
      <sc-versions>
        @for (v of versions; track v.look) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="col">
              <ru-toggle-group [look]="v.look" [value]="['bold', 'italic']" aria-label="Format">
                @for (m of marks; track m.value) {
                  <button [ruToggle]="m.value" [attr.aria-label]="m.label"><ru-icon [icon]="m.icon" /></button>
                }
              </ru-toggle-group>
              <ru-toggle-group [look]="v.look" [value]="['mon', 'wed', 'thu']" aria-label="Days">
                @for (d of days; track d) {
                  <button [ruToggle]="d.toLowerCase()">{{ d }}</button>
                }
              </ru-toggle-group>
            </div>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Form control">
        <div class="col">
          <ru-toggle-group look="fused" [formControl]="align" aria-label="Align">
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
  protected readonly versions: { name: string; label: string; look: RuToggleGroupLook }[] = [
    { name: 'A', label: 'Raised caps', look: 'caps' },
    { name: 'B', label: 'Fused runs', look: 'fused' },
    { name: 'C', label: 'Sunk keys', look: 'sunk' },
  ];
  protected readonly marks = [
    { value: 'bold', label: 'Bold', icon: ruBold },
    { value: 'italic', label: 'Italic', icon: ruItalic },
    { value: 'underline', label: 'Underline', icon: ruUnderline },
    { value: 'code', label: 'Code', icon: ruCode },
  ];
  protected readonly days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  protected readonly aligns = [
    { value: 'left', icon: ruAlignLeft },
    { value: 'center', icon: ruAlignCenter },
    { value: 'right', icon: ruAlignRight },
  ];

  protected readonly align = new FormControl(['left']);
  protected readonly value = toSignal(this.align.valueChanges, { initialValue: this.align.value });
}
