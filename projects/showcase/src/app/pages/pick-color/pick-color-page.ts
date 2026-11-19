import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuColorPicker } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-pick-color-page',
  imports: [SC_KIT, RuColorPicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Color picker" lede="Area, hue, hex and swatches.">
      <sc-versions>
        <sc-version name="A" label="Swatch popover">
          <ru-color-picker [(value)]="a" />
        </sc-version>
        <sc-version name="B" label="Inline card">
          <ru-color-picker look="inline" [(value)]="b" />
        </sc-version>
        <sc-version name="C" label="Swatches first">
          <ru-color-picker look="swatches" [(value)]="c" />
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
})
export class PickColorPage {
  protected readonly a = signal('#a50f18');
  protected readonly b = signal('#0d9488');
  protected readonly c = signal('#4f46e5');
}
