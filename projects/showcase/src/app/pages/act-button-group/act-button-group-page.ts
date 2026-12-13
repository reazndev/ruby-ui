import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RubyButton,
  RubyButtonGroup,
  RubyButtonGroupVariant,
  RubyButtonSize,
  RubyIconButton,
} from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import {
  rubyAlignCenter,
  rubyAlignLeft,
  rubyAlignRight,
  rubyChevronLeft,
  rubyChevronRight,
} from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-button-group-page',
  imports: [SC_KIT, RubyButton, RubyIconButton, RubyButtonGroup, RubySegmented, RubyToggle, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Button group" lede="One outline for joined buttons with hairline seams.">
      <sc-section title="Variants">
        <ruby-button-group aria-label="Align">
          <button rubyButton [icon]="left">Left</button>
          <button rubyButton [icon]="center">Center</button>
          <button rubyButton [icon]="right">Right</button>
        </ruby-button-group>
        <ruby-button-group variant="primary" aria-label="Page">
          <button rubyButton [icon]="prev">Back</button>
          <button rubyButton [iconEnd]="next">Next</button>
        </ruby-button-group>
      </sc-section>

      <sc-section title="Icons only, small and disabled">
        <ruby-button-group aria-label="Align icons">
          <button rubyIconButton variant="secondary" [icon]="left" aria-label="Left"></button>
          <button rubyIconButton variant="secondary" [icon]="center" aria-label="Center"></button>
          <button rubyIconButton variant="secondary" [icon]="right" aria-label="Right"></button>
        </ruby-button-group>
        <ruby-button-group aria-label="Partial disabled">
          <button rubyButton size="sm" [icon]="prev">Back</button>
          <button rubyButton size="sm" disabled [iconEnd]="next">Next</button>
        </ruby-button-group>
        <ruby-button-group aria-label="All disabled">
          <button rubyButton size="sm" disabled [icon]="prev">Back</button>
          <button rubyButton size="sm" disabled [iconEnd]="next">Next</button>
        </ruby-button-group>
      </sc-section>

      <sc-section title="Tweak">
        <div class="controls">
          <ruby-segmented [value]="variant()" (valueChange)="variant.set($event ?? 'secondary')" aria-label="Variant">
            <button rubyToggle="secondary">Secondary</button>
            <button rubyToggle="primary">Primary</button>
          </ruby-segmented>
          <ruby-segmented [value]="size()" (valueChange)="size.set($event ?? 'md')" aria-label="Size">
            <button rubyToggle="sm">Sm</button>
            <button rubyToggle="md">Md</button>
            <button rubyToggle="lg">Lg</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <div class="tweak">
          <div class="stage">
            <ruby-button-group [variant]="variant()" aria-label="Tweak group">
              <button rubyButton [size]="size()" [disabled]="disabled()" [icon]="left">Left</button>
              <button rubyButton [size]="size()" [disabled]="disabled()" [icon]="center">Center</button>
              <button rubyButton [size]="size()" [disabled]="disabled()" [icon]="right">Right</button>
            </ruby-button-group>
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
  protected readonly left = rubyAlignLeft;
  protected readonly center = rubyAlignCenter;
  protected readonly right = rubyAlignRight;
  protected readonly prev = rubyChevronLeft;
  protected readonly next = rubyChevronRight;

  protected readonly variant = signal<RubyButtonGroupVariant>('secondary');
  protected readonly size = signal<RubyButtonSize>('md');
  protected readonly disabled = signal(false);
}
