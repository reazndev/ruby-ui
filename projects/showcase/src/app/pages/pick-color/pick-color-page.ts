import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyColorPicker, RubyColorPickerLook } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '../../kit/kit';

/** A short brand set, to show the `swatches` input. */
const BRAND = ['#a50f18', '#161513', '#eceae6', '#d97706'];

@Component({
  selector: 'sc-pick-color-page',
  imports: [SC_KIT, RubyColorPicker, RubySegmented, RubyToggle, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Color picker" lede="Area, hue, hex and swatches.">
      <sc-versions>
        <sc-version name="popover" label="Swatch popover, default">
          <ruby-color-picker [(value)]="popover" />
        </sc-version>
        <sc-version name="inline" label="Inline card">
          <ruby-color-picker look="inline" [(value)]="inline" />
        </sc-version>
        <sc-version name="swatches" label="Swatches first">
          <ruby-color-picker look="swatches" [(value)]="swatches" />
        </sc-version>
      </sc-versions>

      <sc-section title="Tweak">
        <div class="controls">
          <ruby-segmented [value]="look()" (valueChange)="look.set($event ?? 'popover')" aria-label="Look">
            <button rubyToggle="popover">Popover</button>
            <button rubyToggle="inline">Inline</button>
            <button rubyToggle="swatches">Swatches</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="brand">Brand swatches</ruby-switch>
        </div>
        <div class="tweak">
          <div class="stage">
            @if (brand()) {
              <ruby-color-picker [look]="look()" [swatches]="brandSwatches" [(value)]="tweaked" />
            } @else {
              <ruby-color-picker [look]="look()" [(value)]="tweaked" />
            }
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
  protected readonly look = signal<RubyColorPickerLook>('popover');
  protected readonly brand = signal(false);
  protected readonly brandSwatches = BRAND;
}
