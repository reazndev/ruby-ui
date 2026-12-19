import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  type RubyBlockAlign,
  type RubyBlockLayout,
  RubyPricing,
  type RubyPricingPeriod,
} from '@reazndev/ruby-ui/blocks';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { TIERS } from '@showcase/pages/blk-shared/blk-data';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-blk-pricing-page',
  imports: [SC_KIT, RubyPricing, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Pricing"
      lede="Tiers with a monthly or yearly switch; the picked tier sits in a card cut around its badge."
    >
      <sc-section title="Edge badge">
        <ruby-pricing
          class="wide"
          heading="Pick a plan"
          lede="Change or cancel any time."
          [tiers]="tiers"
          [(period)]="shown"
          yearlyNote="−20%"
        />
      </sc-section>

      <sc-section title="Aside">
        <ng-container *rubyLazy>
          <ruby-pricing
            class="wide"
            heading="Pick a plan"
            lede="Change or cancel any time."
            layout="aside"
            [tiers]="tiers"
            [(period)]="shown"
            yearlyNote="−20%"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Start aligned">
        <ng-container *rubyLazy>
          <ruby-pricing
            class="wide"
            heading="Pick a plan"
            lede="Change or cancel any time."
            align="start"
            [tiers]="tiers"
            [(period)]="shown"
            yearlyNote="−20%"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ layout: layout(), align: align() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Layout
            <ruby-select
              [options]="layoutOptions"
              [value]="layout()"
              (valueChange)="layout.set($event ?? 'stacked')"
              aria-label="Layout"
          /></label>
          <label class="ctrl"
            >Align
            <ruby-select
              [options]="alignOptions"
              [value]="align()"
              (valueChange)="align.set($event ?? 'center')"
              aria-label="Align"
          /></label>
        </div>
        <ng-container *rubyLazy>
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
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .wide {
      width: 100%;
    }
  `,
})
export class BlkPricingPage {
  protected readonly tiers = TIERS;
  protected readonly shown = signal<RubyPricingPeriod>('month');
  protected readonly period = signal<RubyPricingPeriod>('month');
  protected readonly layout = signal<RubyBlockLayout>('stacked');
  protected readonly align = signal<RubyBlockAlign>('center');
  protected readonly layoutOptions = pickOptions<RubyBlockLayout>(['stacked', 'aside']);
  protected readonly alignOptions = pickOptions<RubyBlockAlign>(['center', 'start']);
}
