import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RU_ACCORDION, RuAccordionVariant, ruCreditCard, ruPackage, ruRotateCcw, ruShieldCheck } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-disp-accordion-page',
  imports: [LAY_IMPORTS, RU_ACCORDION],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Accordion" lede="One or several collapsibles; the chevron turns on the spring.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-accordion class="demo" [variant]="v.variant" [value]="v.open" collapsible>
              @for (item of items; track item.id) {
                <ru-accordion-item [value]="item.id">
                  <button ruAccordionTrigger><ru-icon ruLead [icon]="item.icon" />{{ item.title }}</button>
                  <ru-accordion-content motion="spring">{{ item.body }}</ru-accordion-content>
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
  protected readonly versions: { name: string; label: string; variant: RuAccordionVariant; open: string }[] = [
    { name: 'A', label: 'Split stack', variant: 'split', open: 'ship' },
    { name: 'B', label: 'Tray rise', variant: 'tray', open: 'ship' },
    { name: 'C', label: 'One card', variant: 'card', open: 'ship' },
  ];
  protected readonly items = [
    { id: 'pay', title: 'Payment', icon: ruCreditCard, body: 'Cards, SEPA and invoices. Charged on the first.' },
    { id: 'ship', title: 'Shipping', icon: ruPackage, body: 'Ships in two days from Zürich. Free over €80.' },
    { id: 'ret', title: 'Returns', icon: ruRotateCcw, body: 'Thirty days, no questions. Labels are prepaid.' },
    { id: 'war', title: 'Warranty', icon: ruShieldCheck, body: 'Two years on every part we make.' },
  ];
}
