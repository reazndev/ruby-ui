import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuColorPicker, RuColorPickerLook, RuSegmented, RuSwitch, RuToggle } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

/** A short brand set, to show the `swatches` input. */
const BRAND = ['#a50f18', '#161513', '#eceae6', '#d97706'];

@Component({
  selector: 'sc-pick-color-page',
  imports: [SC_KIT, RuColorPicker, RuSegmented, RuToggle, RuSwitch],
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

      <sc-section title="Tweak">
        <div class="tweak">
          <div class="stage">
            @if (brand()) {
              <ru-color-picker [look]="look()" [swatches]="brandSwatches" [(value)]="tweaked" />
            } @else {
              <ru-color-picker [look]="look()" [(value)]="tweaked" />
            }
          </div>
          <div class="controls">
            <ru-segmented [value]="look()" (valueChange)="look.set($event ?? 'popover')" aria-label="Look">
              <button ruToggle="popover">Popover</button>
              <button ruToggle="inline">Inline</button>
              <button ruToggle="swatches">Swatches</button>
            </ru-segmented>
            <ru-switch [(checked)]="brand">Brand swatches</ru-switch>
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickColorPage {
  protected readonly popover = signal('#a50f18');
  protected readonly inline = signal('#0d9488');
  protected readonly swatches = signal('#4f46e5');

  protected readonly tweaked = signal('#a50f18');
  protected readonly look = signal<RuColorPickerLook>('popover');
  protected readonly brand = signal(false);
  protected readonly brandSwatches = BRAND;
}
