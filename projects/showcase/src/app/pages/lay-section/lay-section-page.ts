import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuCard, RuDescriptionList, RuSection } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-section-page',
  imports: [LAY_IMPORTS, NgTemplateOutlet, RuSection, RuCard, RuDescriptionList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Section" lede="Heading, one line and content. Type and spacing only.">
      <sc-versions class="wide">
        <sc-version name="Stacked" label="default">
          <ru-section class="demo-wide" heading="Billing" description="Plan, seats and invoices.">
            <ng-container *ngTemplateOutlet="body" />
          </ru-section>
        </sc-version>
        <sc-version name="Aside" label="layout=aside">
          <ru-section class="demo-wide" layout="aside" heading="Billing" description="Plan, seats and invoices.">
            <ng-container *ngTemplateOutlet="body" />
          </ru-section>
        </sc-version>
      </sc-versions>
    </sc-page>

    <ng-template #body>
      <ru-card>
        <ru-description-list surface="none">
          <div><dt>Plan</dt><dd>Pro, yearly</dd></div>
          <div><dt>Seats</dt><dd>18 of 25</dd></div>
          <div><dt>Next invoice</dt><dd>Dec 1</dd></div>
        </ru-description-list>
      </ru-card>
    </ng-template>
  `,
  styles: [LAY_STYLES, `.wide { grid-template-columns: minmax(0, 1fr); }`],
})
export class LaySectionPage {}
