import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuToggleButton, ruBell, ruBellOff, ruBold, ruEye, ruEyeOff, ruItalic, ruUnderline } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-toggle-button-page',
  imports: [SC_KIT, RuToggleButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Toggle button" lede="A button that stays pressed.">
      <sc-section title="Off is a ghost, on rises">
        <button ruToggleButton iconOnly [icon]="bold" aria-label="Bold" [selected]="true"></button>
        <button ruToggleButton iconOnly [icon]="italic" aria-label="Italic"></button>
        <button ruToggleButton iconOnly [icon]="underline" aria-label="Underline"></button>
        <button ruToggleButton [icon]="bell" [iconOn]="bellOff">Mute</button>
      </sc-section>

      <sc-section title="Sizes and disabled">
        <button ruToggleButton size="sm" [icon]="eye" [iconOn]="eyeOff">Hide</button>
        <button ruToggleButton size="lg" [icon]="eye" [iconOn]="eyeOff" [selected]="true">Hide</button>
        <button ruToggleButton disabled [icon]="eye">Hide</button>
        <button ruToggleButton disabled [selected]="true" [icon]="eye">Hide</button>
      </sc-section>
    </sc-page>
  `,
})
export class ActToggleButtonPage {
  protected readonly bold = ruBold;
  protected readonly italic = ruItalic;
  protected readonly underline = ruUnderline;
  protected readonly bell = ruBell;
  protected readonly bellOff = ruBellOff;
  protected readonly eye = ruEye;
  protected readonly eyeOff = ruEyeOff;
}
