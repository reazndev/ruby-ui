import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuBlockAlign, RuBlockLayout, RuButton, RuFaq, ruMessageCircle } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { FAQ } from '../blk-shared/blk-data';
import { ScBlockSettings } from '../blk-shared/blk-settings';

@Component({
  selector: 'sc-blk-faq-page',
  imports: [SC_KIT, RuFaq, RuButton, ScBlockSettings],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="FAQ" lede="Questions on the split-stack accordion; an open answer splits away from the rest.">
      <sc-block-settings [(layout)]="layout" [(align)]="align" />
      <sc-section title="Centred stack">
        <ru-faq class="wide" heading="Questions" lede="Short answers to what people ask first." [layout]="layout()" [align]="align()" [items]="faq">
          <a ruBlockHead ruButton variant="secondary" href="#" [icon]="chat">Ask us</a>
        </ru-faq>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .wide { width: 100%; }
  `,
})
export class BlkFaqPage {
  protected readonly faq = FAQ;
  protected readonly chat = ruMessageCircle;
  protected readonly layout = signal<RuBlockLayout>('stacked');
  protected readonly align = signal<RuBlockAlign>('center');
}
