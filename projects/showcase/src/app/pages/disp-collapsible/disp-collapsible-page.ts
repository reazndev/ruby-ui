import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuCard, RuCollapsible, RuCollapsibleContent, RuCollapsibleTrigger, RuWell, ruChevronDown, ruSlidersHorizontal } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-disp-collapsible-page',
  imports: [LAY_IMPORTS, RuCollapsible, RuCollapsibleTrigger, RuCollapsibleContent, RuCard, RuWell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Collapsible" lede="Shows and hides content with animated height.">
      <sc-versions>
        <sc-version name="A" label="Inline row">
          <div ruCollapsible class="demo">
            <button ruCollapsibleTrigger class="row-trigger">
              Advanced <ru-icon class="ru-chevron" [icon]="ruChevronDown" />
            </button>
            <ru-collapsible-content>
              <p class="m body">Retries, timeouts and the region used for new deploys.</p>
            </ru-collapsible-content>
          </div>
        </sc-version>

        <sc-version name="B" label="Growing card">
          <ru-card class="demo">
            <div ruCollapsible [(open)]="open">
              <button ruCollapsibleTrigger class="card-trigger">
                <span class="t">Build logs</span>
                <ru-icon class="ru-chevron" [icon]="ruChevronDown" />
              </button>
              <ru-collapsible-content motion="spring">
                <pre class="log">✓ install  12s
✓ build    31s
✓ upload    5s</pre>
              </ru-collapsible-content>
            </div>
          </ru-card>
        </sc-version>

        <sc-version name="C" label="Well reveal">
          <div ruCollapsible class="demo stack">
            <button ruButton ruCollapsibleTrigger [icon]="ruSliders">Filters</button>
            <ru-collapsible-content motion="spring">
              <div ruWell class="filters">
                @for (f of filters; track f) {
                  <span class="pill">{{ f }}</span>
                }
              </div>
            </ru-collapsible-content>
          </div>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .row-trigger, .card-trigger {
        display: flex; align-items: center; gap: 6px; width: 100%; padding: 6px 0; border: 0; background: none;
        color: var(--fg); font: var(--weight) 14px var(--font); cursor: pointer; border-radius: 8px;
      }
      .row-trigger .ru-chevron, .card-trigger .ru-chevron { color: var(--fg-3); }
      .card-trigger { justify-content: space-between; padding: 0; }
      .body { margin: 6px 0 0; }
      .log { margin: 12px 0 0; padding: 12px 14px; border-radius: 12px; background: var(--l-n2-bg); box-shadow: var(--l-n2); font: 12px/1.6 ui-monospace, monospace; color: var(--fg-2); }
      .stack { display: flex; flex-direction: column; align-items: flex-start; gap: 0; }
      .stack ru-collapsible-content { align-self: stretch; }
      .filters { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; padding: 8px; }
      .pill { padding: 5px 10px; border-radius: var(--r); font-size: 12.5px; color: var(--fg-2); background: var(--l-p1-bg); box-shadow: var(--l-p1); }
    `,
  ],
})
export class DispCollapsiblePage {
  protected readonly open = signal(true);
  protected readonly filters = ['Open', 'Mine', 'Bugs', 'This week', 'High'];
  protected readonly ruChevronDown = ruChevronDown;
  protected readonly ruSliders = ruSlidersHorizontal;
}
