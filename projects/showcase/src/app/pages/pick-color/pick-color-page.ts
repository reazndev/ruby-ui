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
        <sc-version name="popover" label="Swatch popover, default">
          <ru-color-picker [(value)]="popover" />
        </sc-version>
        <sc-version name="inline" label="Inline card">
          <ru-color-picker look="inline" [(value)]="inline" />
        </sc-version>
        <sc-version name="swatches" label="Swatches first">
          <ru-color-picker look="swatches" [(value)]="swatches" />
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
})
export class PickColorPage {
  protected readonly popover = signal('#a50f18');
  protected readonly inline = signal('#0d9488');
  protected readonly swatches = signal('#4f46e5');
}
