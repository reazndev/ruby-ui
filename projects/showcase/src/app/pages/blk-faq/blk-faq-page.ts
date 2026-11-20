import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuBlock, RuButton, RuFaq, ruMessageCircle } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { FAQ } from '../blk-shared/blk-data';

@Component({
  selector: 'sc-blk-faq-page',
  imports: [SC_KIT, RuBlock, RuFaq, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="FAQ" lede="Questions on the split-stack accordion; an open answer splits away from the rest.">
      <sc-versions class="stack">
        <sc-version name="A" label="Centred stack">
          <ru-block class="wide" heading="Questions" lede="Short answers to what people ask first.">
            <ru-faq class="narrow" [items]="faq" />
          </ru-block>
        </sc-version>
        <sc-version name="B" label="Aside heading">
          <ru-block class="wide" layout="aside" heading="Questions" lede="Still stuck? We answer within a day.">
            <a ruBlockAside ruButton variant="secondary" href="#" [icon]="chat">Ask us</a>
            <ru-faq [items]="faq" look="tray" />
          </ru-block>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .stack { grid-template-columns: minmax(0, 1fr); }
    .wide { width: 100%; }
    .narrow { max-width: 640px; margin-inline: auto; }
  `,
})
export class BlkFaqPage {
  protected readonly faq = FAQ;
  protected readonly chat = ruMessageCircle;
}
