import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyDescriptionList } from '@reazndev/ruby-ui/display';
import { RubyCard, RubySection } from '@reazndev/ruby-ui/layout';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-section-page',
  imports: [LAY_IMPORTS, NgTemplateOutlet, RubySection, RubyCard, RubyDescriptionList, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Section" lede="Heading, one line and content. Type and spacing only.">
      <sc-versions class="wide">
        <sc-version name="Stacked" label="default">
          <ruby-section class="demo-wide" heading="Billing" description="Plan, seats and invoices.">
            <ng-container *ngTemplateOutlet="body" />
          </ruby-section>
        </sc-version>
        <sc-version name="Aside" label='layout="aside"'>
          <ruby-section class="demo-wide" layout="aside" heading="Billing" description="Plan, seats and invoices.">
            <ng-container *ngTemplateOutlet="body" />
          </ruby-section>
        </sc-version>
      </sc-versions>

      <sc-section title="Try it">
        <div class="controls">
          <ruby-segmented [value]="layout()" (valueChange)="layout.set($event ?? 'stacked')" aria-label="layout">
            <button rubyToggle="stacked">Stacked</button>
            <button rubyToggle="aside">Aside</button>
          </ruby-segmented>
          <ruby-segmented [value]="size()" (valueChange)="size.set($event ?? 'md')" aria-label="size">
            <button rubyToggle="md">Page</button>
            <button rubyToggle="sm">Group</button>
          </ruby-segmented>
        </div>
        <div class="tweak">
          <ruby-section
            class="demo-wide"
            [layout]="layout()"
            [size]="size()"
            heading="Billing and invoices for the whole workspace"
            description="Plan, seats and invoices. Changes apply from the next billing period and show on the following invoice."
          >
            <ng-container *ngTemplateOutlet="body" />
          </ruby-section>
        </div>
      </sc-section>
    </sc-page>

    <ng-template #body>
      <ruby-card>
        <ruby-description-list surface="none">
          <div><dt>Plan</dt><dd>Pro, yearly</dd></div>
          <div><dt>Seats</dt><dd>18 of 25</dd></div>
          <div><dt>Next invoice</dt><dd>Dec 1</dd></div>
        </ruby-description-list>
      </ruby-card>
    </ng-template>
  `,
  styles: [LAY_STYLES, `.wide { grid-template-columns: minmax(0, 1fr); } .tweak { display: flex; flex-direction: column; gap: 20px; width: 100%; }`],
})
export class LaySectionPage {
  protected readonly layout = signal<'stacked' | 'aside'>('aside');
  protected readonly size = signal<'md' | 'sm'>('md');
}
