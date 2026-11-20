import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RuSplitAccordion, RuSplitAccordionItem, RuSplitLook } from '../signature/split-accordion/split-accordion';

export interface RuFaqItem {
  readonly question: string;
  readonly answer: string;
}

/**
 * Questions and answers on the split-stack accordion: closed questions fuse into one card, an
 * open one splits away from its neighbours. One open at a time.
 *
 *   <ru-faq [items]="faq" />
 */
@Component({
  selector: 'ru-faq',
  imports: [RuSplitAccordion, RuSplitAccordionItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-split-accordion [look]="look()">
      @for (item of items(); track item.question; let i = $index) {
        <ru-split-accordion-item [value]="i" [title]="item.question">{{ item.answer }}</ru-split-accordion-item>
      }
    </ru-split-accordion>
  `,
  styles: `
    :host { display: block; }
  `,
})
export class RuFaq {
  readonly items = input.required<readonly RuFaqItem[]>();
  readonly look = input<RuSplitLook>('stack');
}
