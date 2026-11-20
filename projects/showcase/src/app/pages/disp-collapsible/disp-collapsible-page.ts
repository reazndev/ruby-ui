import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuCollapsible, RuCollapsibleContent, RuCollapsibleTrigger, ruChevronDown } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-disp-collapsible-page',
  imports: [LAY_IMPORTS, RuCollapsible, RuCollapsibleTrigger, RuCollapsibleContent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Collapsible" lede="Shows and hides content with animated height.">
      <sc-section title="Inline row">
        <div ruCollapsible class="demo">
          <button ruCollapsibleTrigger>Advanced <ru-icon class="ru-chevron" [icon]="ruChevronDown" /></button>
          <ru-collapsible-content>
            <p class="m body">Retries, timeouts and the region used for new deploys.</p>
          </ru-collapsible-content>
        </div>
      </sc-section>

      <sc-section title="Disabled">
        <div ruCollapsible class="demo" disabled>
          <button ruCollapsibleTrigger>Advanced <ru-icon class="ru-chevron" [icon]="ruChevronDown" /></button>
          <ru-collapsible-content>
            <p class="m body">Retries, timeouts and the region used for new deploys.</p>
          </ru-collapsible-content>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [LAY_STYLES, `.body { margin: 6px 0 0; }`],
})
export class DispCollapsiblePage {
  protected readonly ruChevronDown = ruChevronDown;
}
