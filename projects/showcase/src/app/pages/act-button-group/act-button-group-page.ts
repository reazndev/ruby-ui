import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuButton, RuButtonGroup, RuIconButton, ruAlignCenter, ruAlignLeft, ruAlignRight, ruChevronLeft, ruChevronRight } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-button-group-page',
  imports: [SC_KIT, RuButton, RuIconButton, RuButtonGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Button group" lede="One outline for joined buttons.">
      <sc-section title="Secondary and primary">
        <ru-button-group aria-label="Align">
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
        <ru-button-group aria-label="Align">
          <button ruIconButton variant="secondary" [icon]="left" aria-label="Left"></button>
          <button ruIconButton variant="secondary" [icon]="center" aria-label="Center"></button>
          <button ruIconButton variant="secondary" [icon]="right" aria-label="Right"></button>
        </ru-button-group>
        <ru-button-group aria-label="Page">
          <button ruButton size="sm" [icon]="prev">Back</button>
          <button ruButton size="sm" disabled [iconEnd]="next">Next</button>
        </ru-button-group>
      </sc-section>
    </sc-page>
  `,
})
export class ActButtonGroupPage {
  protected readonly left = ruAlignLeft;
  protected readonly center = ruAlignCenter;
  protected readonly right = ruAlignRight;
  protected readonly prev = ruChevronLeft;
  protected readonly next = ruChevronRight;
}
