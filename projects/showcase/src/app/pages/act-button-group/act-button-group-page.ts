import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RuButton,
  RuButtonGroup,
  RuButtonGroupVariant,
  RuButtonSize,
  RuIconButton,
  RuSegmented,
  RuSwitch,
  RuToggle,
  ruAlignCenter,
  ruAlignLeft,
  ruAlignRight,
  ruChevronLeft,
  ruChevronRight,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-button-group-page',
  imports: [SC_KIT, RuButton, RuIconButton, RuButtonGroup, RuSegmented, RuToggle, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Button group" lede="One outline for joined buttons with hairline seams.">
      <sc-section title="Variants">
        <ru-button-group aria-label="Align raised">
          <button ruButton [icon]="left">Left</button>
          <button ruButton [icon]="center">Center</button>
          <button ruButton [icon]="right">Right</button>
        </ru-button-group>
        <ru-button-group variant="secondary" aria-label="Align secondary">
          <button ruButton [icon]="left">Left</button>
          <button ruButton [icon]="center">Center</button>
          <button ruButton [icon]="right">Right</button>
        </ru-button-group>
        <ru-button-group variant="primary" aria-label="Page">
          <button ruButton [icon]="prev">Back</button>
          <button ruButton [iconEnd]="next">Next</button>
        </ru-button-group>
      </sc-section>

      <sc-section title="Icons only, small and disabled">
        <ru-button-group aria-label="Align icons">
          <button ruIconButton variant="raised" [icon]="left" aria-label="Left"></button>
          <button ruIconButton variant="raised" [icon]="center" aria-label="Center"></button>
          <button ruIconButton variant="raised" [icon]="right" aria-label="Right"></button>
        </ru-button-group>
        <ru-button-group aria-label="Partial disabled">
          <button ruButton size="sm" [icon]="prev">Back</button>
          <button ruButton size="sm" disabled [iconEnd]="next">Next</button>
        </ru-button-group>
        <ru-button-group aria-label="All disabled">
          <button ruButton size="sm" disabled [icon]="prev">Back</button>
          <button ruButton size="sm" disabled [iconEnd]="next">Next</button>
        </ru-button-group>
      </sc-section>

      <sc-section title="Tweak">
        <div class="tweak">
          <div class="stage">
            <ru-button-group [variant]="variant()" aria-label="Tweak group">
              <button ruButton [size]="size()" [disabled]="disabled()" [icon]="left">Left</button>
              <button ruButton [size]="size()" [disabled]="disabled()" [icon]="center">Center</button>
              <button ruButton [size]="size()" [disabled]="disabled()" [icon]="right">Right</button>
            </ru-button-group>
          </div>
          <div class="controls">
            <ru-segmented [value]="variant()" (valueChange)="variant.set($event ?? 'raised')" aria-label="Variant">
              <button ruToggle="raised">Raised</button>
              <button ruToggle="secondary">Secondary</button>
              <button ruToggle="primary">Primary</button>
            </ru-segmented>
            <ru-segmented [value]="size()" (valueChange)="size.set($event ?? 'md')" aria-label="Size">
              <button ruToggle="sm">Sm</button>
              <button ruToggle="md">Md</button>
              <button ruToggle="lg">Lg</button>
            </ru-segmented>
            <ru-switch [(checked)]="disabled">Disabled</ru-switch>
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .tweak { display: flex; flex-direction: column; gap: 16px; width: 100%; }
    .stage { display: flex; align-items: center; min-height: 44px; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
  `,
})
export class ActButtonGroupPage {
  protected readonly left = ruAlignLeft;
  protected readonly center = ruAlignCenter;
  protected readonly right = ruAlignRight;
  protected readonly prev = ruChevronLeft;
  protected readonly next = ruChevronRight;

  protected readonly variant = signal<RuButtonGroupVariant>('raised');
  protected readonly size = signal<RuButtonSize>('md');
  protected readonly disabled = signal(false);
}
