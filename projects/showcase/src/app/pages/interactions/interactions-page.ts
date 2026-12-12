import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuHoverZone, RuInteractive, RuLayer, RuShape } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { NotchDemo } from '../shape/shape-page';

@Component({
  selector: 'sc-interactions-page',
  imports: [SC_KIT, RuShape, RuLayer, RuInteractive, RuHoverZone, NotchDemo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Interactions" lede="Hover and press push the control in, focus follows the outline.">
      <sc-section title="Hover, press, focus">
        <button class="pill" ruShape ruInteractive ruLayer="1" ruPaint="control">Save</button>
        <button class="pill" ruShape ruInteractive ruLayer="1" ruPaint="primary">Publish</button>
        <button class="pill" ruShape ruInteractive ruLayer="-1">Field</button>
        <div class="card" tabindex="0" ruShape ruInteractive ruLayer="-1">Card</div>
        <button class="pill" ruShape ruInteractive ruInteractiveDisabled ruLayer="1" ruPaint="control" disabled>Off</button>
      </sc-section>

      <sc-section title="Focus ring">
        <span class="pill ring" ruShape ruLayer="1" ruPaint="control">Pill</span>
        <span class="pill ring" ruShape ruLayer="-1">Field</span>
        <sc-notch-demo class="ring" [width]="240" />
      </sc-section>

      <sc-section title="No dead zones">
        <div class="tray" ruShape ruLayer="-1" ruHoverZone="button">
          @for (b of ['B', 'I', 'U', 'S']; track b) {
            <button class="ghost" ruShape ruInteractive [attr.aria-label]="b">{{ b }}</button>
          }
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    button { border: 0; font: inherit; color: inherit; cursor: pointer; }
    .pill { display: inline-flex; align-items: center; height: 34px; padding: 0 18px; border-radius: var(--r); font-size: 14px; font-weight: 500; }
    .pill:disabled { opacity: 0.45; cursor: not-allowed; }
    .card { display: grid; place-items: center; width: 120px; height: 72px; border-radius: var(--r-card); font-size: 13px; color: var(--fg-2); }
    .pill[data-paint='primary'] { color: var(--pri-fg); }
    .ring { --s-focus: 1; }
    sc-notch-demo.ring ::ng-deep .card { --s-focus: 1; }
    .tray { display: inline-flex; gap: 10px; padding: 4px; border-radius: var(--r); }
    .ghost {
      width: 34px;
      height: 34px;
      border-radius: var(--r);
      color: var(--fg-3);
      font-weight: 600;
      transition: color var(--t-hover) var(--ease-out), scale var(--t-move) var(--ease-out);
    }
    .ghost:is([data-hover], [data-hot]) {
      --s-top: var(--hover-fill);
      --s-bot: var(--hover-fill);
      color: var(--fg);
    }
  `,
})
export class InteractionsPage {}
