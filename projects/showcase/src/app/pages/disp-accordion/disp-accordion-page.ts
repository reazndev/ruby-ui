import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  RU_ACCORDION,
  RuSplitAccordion,
  RuSplitAccordionItem,
  ruCreditCard,
  ruPackage,
  ruRotateCcw,
  ruShieldCheck,
} from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-disp-accordion-page',
  imports: [LAY_IMPORTS, RU_ACCORDION, RuSplitAccordion, RuSplitAccordionItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Accordion" lede="One or several collapsibles; the chevron turns on the spring.">
      <sc-versions>
        <sc-version name="ru-split-accordion" label="Split stack · default">
          <ru-split-accordion class="demo" look="stack" value="ship">
            @for (item of items; track item.id) {
              <ru-split-accordion-item [value]="item.id" [title]="item.title" [icon]="item.icon">{{ item.body }}</ru-split-accordion-item>
            }
          </ru-split-accordion>
        </sc-version>
        <sc-version name="ru-accordion" label="Tray">
          <ru-accordion class="demo" value="ship" collapsible>
            @for (item of items; track item.id) {
              <ru-accordion-item [value]="item.id">
                <button ruAccordionTrigger><ru-icon ruLead [icon]="item.icon" />{{ item.title }}</button>
                <ru-accordion-content>{{ item.body }}</ru-accordion-content>
              </ru-accordion-item>
            }
          </ru-accordion>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [LAY_STYLES],
})
export class DispAccordionPage {
  protected readonly items = [
    { id: 'pay', title: 'Payment', icon: ruCreditCard, body: 'Cards, SEPA and invoices. Charged on the first.' },
    { id: 'ship', title: 'Shipping', icon: ruPackage, body: 'Ships in two days from Zürich. Free over €80.' },
    { id: 'ret', title: 'Returns', icon: ruRotateCcw, body: 'Thirty days, no questions. Labels are prepaid.' },
    { id: 'war', title: 'Warranty', icon: ruShieldCheck, body: 'Two years on every part we make.' },
  ];
}
