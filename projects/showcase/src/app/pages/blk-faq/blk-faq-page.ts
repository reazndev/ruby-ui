import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyBlockAlign, RubyBlockLayout, RubyButton, RubyFaq, RubySegmented, RubyToggle, rubyMessageCircle } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { FAQ } from '../blk-shared/blk-data';
import { ScBlockSettings } from '../blk-shared/blk-settings';

@Component({
  selector: 'sc-blk-faq-page',
  imports: [SC_KIT, RubyFaq, RubyButton, RubySegmented, RubyToggle, ScBlockSettings],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="FAQ" lede="Questions on the split-stack accordion; an open answer splits away from the rest.">
      <sc-block-settings [(layout)]="layout" [(align)]="align" />
      <ruby-segmented [value]="open() ?? -1" (valueChange)="open.set($event === -1 ? null : ($event ?? null))" aria-label="Open question">
        <button [rubyToggle]="-1">All closed</button>
        @for (q of faq.slice(0, 3); track q.question; let i = $index) {
          <button [rubyToggle]="i">Question {{ i + 1 }}</button>
        }
      </ruby-segmented>
      <sc-section title="Centred stack">
        <ruby-faq class="wide" heading="Questions" lede="Short answers to what people ask first." [layout]="layout()" [align]="align()" [items]="faq" [(value)]="open">
          <a rubyBlockHead rubyButton variant="secondary" href="#" [icon]="chat">Ask us</a>
        </ruby-faq>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .wide { width: 100%; }
  `,
})
export class BlkFaqPage {
  protected readonly faq = FAQ;
  protected readonly chat = rubyMessageCircle;
  protected readonly layout = signal<RubyBlockLayout>('stacked');
  protected readonly align = signal<RubyBlockAlign>('center');
  protected readonly open = signal<number | null>(0);
}
