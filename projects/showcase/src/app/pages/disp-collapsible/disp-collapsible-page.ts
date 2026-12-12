import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuCollapsible, RuCollapsibleContent, RuCollapsibleTrigger, ruChevronDown } from '@reazndev/ruby-ui';
import { DISP_IMPORTS, DISP_STYLES } from '../disp-shared/disp';

@Component({
  selector: 'sc-disp-collapsible-page',
  imports: [DISP_IMPORTS, RuCollapsible, RuCollapsibleTrigger, RuCollapsibleContent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Collapsible" lede="Shows and hides content with animated height.">
      <sc-section title="Inline row">
        <div class="stack">
          <div class="controls">
            <ru-switch [checked]="open()" (checkedChange)="open.set($event)">Open</ru-switch>
            <ru-switch [checked]="disabled()" (checkedChange)="disabled.set($event)">Disabled</ru-switch>
          </div>
          <div ruCollapsible class="demo" [(open)]="open" [disabled]="disabled()">
            <button ruCollapsibleTrigger>Advanced <ru-icon class="ru-chevron" [icon]="ruChevronDown" /></button>
            <ru-collapsible-content>
              <p class="m body">Retries, timeouts and the region used for new deploys.</p>
            </ru-collapsible-content>
          </div>
        </div>
      </sc-section>

      <sc-section title="Long content">
        <div ruCollapsible class="demo">
          <button ruCollapsibleTrigger>Release notes <ru-icon class="ru-chevron" [icon]="ruChevronDown" /></button>
          <ru-collapsible-content>
            <p class="m body">
              The shape engine now draws every corner in one pass. Accordions share one easing curve per item, avatar
              stacks fan without dead zones, and skeletons take the size of the content they stand in for.
            </p>
          </ru-collapsible-content>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [DISP_STYLES, `.body { margin: 6px 0 0; }`],
})
export class DispCollapsiblePage {
  protected readonly ruChevronDown = ruChevronDown;
  protected readonly open = signal(false);
  protected readonly disabled = signal(false);
}
