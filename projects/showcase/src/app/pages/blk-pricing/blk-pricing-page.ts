import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuPricing, RuPricingPeriod } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { TIERS } from '../blk-shared/blk-data';

@Component({
  selector: 'sc-blk-pricing-page',
  imports: [SC_KIT, RuPricing],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Pricing" lede="Tiers with a monthly or yearly switch; the picked tier is raised and notched.">
      <sc-versions class="stack">
        <sc-version name="A" label="Edge badge">
          <ru-pricing [tiers]="tiers" [(period)]="period" yearlyNote="−20%" look="edge" />
        </sc-version>
        <sc-version name="B" label="Corner badge">
          <ru-pricing [tiers]="tiers" [(period)]="period" yearlyNote="−20%" look="corner" />
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .stack { grid-template-columns: minmax(0, 1fr); }
    ru-pricing { width: 100%; }
  `,
})
export class BlkPricingPage {
  protected readonly tiers = TIERS;
  protected readonly period = signal<RuPricingPeriod>('month');
}
