import { ChangeDetectionStrategy, Component, ViewEncapsulation, inject, input } from '@angular/core';
import { RuAccordion, RuAccordionItem } from '../display/accordion';
import { RU_BLOCK_OPTIONS, RuBlock, RuBlockOptions } from './block';

export interface RuFaqItem {
  readonly question: string;
  readonly answer: string;
}

/**
 * Questions and answers on the accordion's split stack: closed questions fuse into one card, an
 * open one splits away from its neighbours. One open at a time. Takes the shared block heading;
 * the list is at most `--faq-width` (640px) wide and lines up with the heading.
 *
 *   <ru-faq heading="Questions" [items]="faq" />
 */
@Component({
  selector: 'ru-faq',
  imports: [RuBlock, RuAccordion, RuAccordionItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RU_BLOCK_OPTIONS],
  host: { class: 'ru-faq' },
  template: `
    <ru-block [options]="options">
      <ng-container ngProjectAs="[ruBlockHead]"><ng-content select="[ruBlockHead]" /></ng-container>
      <div class="ru-faq-body">
        <ru-accordion class="ru-faq-list">
          @for (item of items(); track item.question; let i = $index) {
            <ru-accordion-item [value]="i" [title]="item.question">{{ item.answer }}</ru-accordion-item>
          }
        </ru-accordion>
      </div>
    </ru-block>
  `,
  styles: `
    .ru-faq { display: block; }
    .ru-faq-body { display: flex; flex-direction: column; align-items: var(--block-align); }
    .ru-faq-list { width: min(100%, var(--faq-width, 640px)); }
  `,
})
export class RuFaq {
  readonly items = input.required<readonly RuFaqItem[]>();

  protected readonly options = inject(RuBlockOptions);
}
