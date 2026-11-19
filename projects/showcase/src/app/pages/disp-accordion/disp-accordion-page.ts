import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  RU_ACCORDION,
  RuAccordionVariant,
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
        <sc-version name="A" label="Split stack">
          <ru-split-accordion class="demo" look="stack" value="ship">
            @for (item of items; track item.id) {
              <ru-split-accordion-item [value]="item.id" [title]="item.title" [icon]="item.icon">{{ item.body }}</ru-split-accordion-item>
            }
          </ru-split-accordion>
        </sc-version>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-accordion class="demo" [variant]="v.variant" value="ship" collapsible>
              @for (item of items; track item.id) {
                <ru-accordion-item [value]="item.id">
                  <button ruAccordionTrigger><ru-icon ruLead [icon]="item.icon" />{{ item.title }}</button>
                  <ru-accordion-content>{{ item.body }}</ru-accordion-content>
                </ru-accordion-item>
              }
            </ru-accordion>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: [LAY_STYLES],
})
export class DispAccordionPage {
  protected readonly versions: { name: string; label: string; variant: RuAccordionVariant }[] = [
    { name: 'B', label: 'Tray rise', variant: 'tray' },
    { name: 'C', label: 'One card', variant: 'card' },
  ];
  protected readonly items = [
    { id: 'pay', title: 'Payment', icon: ruCreditCard, body: 'Cards, SEPA and invoices. Charged on the first.' },
    { id: 'ship', title: 'Shipping', icon: ruPackage, body: 'Ships in two days from Zürich. Free over €80.' },
    { id: 'ret', title: 'Returns', icon: ruRotateCcw, body: 'Thirty days, no questions. Labels are prepaid.' },
    { id: 'war', title: 'Warranty', icon: ruShieldCheck, body: 'Two years on every part we make.' },
  ];
}
