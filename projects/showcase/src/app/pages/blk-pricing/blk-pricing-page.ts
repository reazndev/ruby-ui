import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyBlockAlign, RubyBlockLayout, RubyPricing, RubyPricingPeriod } from '@reazndev/ruby-ui/blocks';
import { SC_KIT } from '../../kit/kit';
import { TIERS } from '../blk-shared/blk-data';
import { ScBlockSettings } from '../blk-shared/blk-settings';

@Component({
  selector: 'sc-blk-pricing-page',
  imports: [SC_KIT, RubyPricing, ScBlockSettings],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Pricing" lede="Tiers with a monthly or yearly switch; the picked tier sits in a card cut around its badge.">
      <sc-block-settings [(layout)]="layout" [(align)]="align" />
      <sc-section title="Edge badge">
        <ruby-pricing
          class="wide"
          heading="Pick a plan"
          lede="Change or cancel any time."
          [layout]="layout()"
          [align]="align()"
          [tiers]="tiers"
          [(period)]="period"
          yearlyNote="−20%"
        />
      </sc-section>
    </sc-page>
  `,
  styles: `
    .wide { width: 100%; }
  `,
})
export class BlkPricingPage {
  protected readonly tiers = TIERS;
  protected readonly period = signal<RubyPricingPeriod>('month');
  protected readonly layout = signal<RubyBlockLayout>('stacked');
  protected readonly align = signal<RubyBlockAlign>('center');
}
