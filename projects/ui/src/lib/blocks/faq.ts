import { ChangeDetectionStrategy, Component, ViewEncapsulation, inject, input, model } from '@angular/core';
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
 *   <ru-faq heading="Questions" [items]="faq" [(value)]="open" />   open = signal<number | null>(0)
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
        <ru-accordion class="ru-faq-list" [value]="value()" (valueChange)="opened($event)">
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
  /** The open question's index, or null when all are closed. Two-way, like the accordion's. */
  readonly value = model<number | null>(null);

  protected readonly options = inject(RuBlockOptions);

  protected opened(value: unknown): void {
    this.value.set(typeof value === 'number' ? value : null);
  }
}
