import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuToggleButton, ruBell, ruBellOff, ruBold, ruEye, ruEyeOff, ruItalic, ruUnderline } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-toggle-button-page',
  imports: [SC_KIT, RuToggleButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Toggle button" lede="A button that stays pressed.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="row" [class]="v.look">
              <button ruToggleButton iconOnly [icon]="bold" aria-label="Bold" [selected]="true"></button>
              <button ruToggleButton iconOnly [icon]="italic" aria-label="Italic"></button>
              <button ruToggleButton iconOnly [icon]="underline" aria-label="Underline"></button>
              <button ruToggleButton [icon]="bell" [iconOn]="bellOff">Mute</button>
            </div>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Sizes and disabled">
        <button ruToggleButton size="sm" [icon]="eye" [iconOn]="eyeOff">Hide</button>
        <button ruToggleButton size="lg" [icon]="eye" [iconOn]="eyeOff" [selected]="true">Hide</button>
        <button ruToggleButton disabled [icon]="eye">Hide</button>
        <button ruToggleButton disabled [selected]="true" [icon]="eye">Hide</button>
      </sc-section>
    </sc-page>
  `,
  styles: `.row { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }`,
})
export class ActToggleButtonPage {
  protected readonly versions = [
    { name: 'A', label: 'Ghost to raised', look: '' },
    { name: 'B', label: 'Ruby tint', look: 'ru-toggle-tint' },
    { name: 'C', label: 'Latch', look: 'ru-toggle-sink' },
  ];
  protected readonly bold = ruBold;
  protected readonly italic = ruItalic;
  protected readonly underline = ruUnderline;
  protected readonly bell = ruBell;
  protected readonly bellOff = ruBellOff;
  protected readonly eye = ruEye;
  protected readonly eyeOff = ruEyeOff;
}
