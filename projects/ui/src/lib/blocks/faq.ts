import { ChangeDetectionStrategy, Component, ViewEncapsulation, inject, input, model } from '@angular/core';
import { RubyAccordion, RubyAccordionItem } from '../display/accordion';
import { RUBY_BLOCK_OPTIONS, RubyBlock, RubyBlockOptions } from './block';

export interface RubyFaqItem {
  readonly question: string;
  readonly answer: string;
}

/**
 * Questions and answers on the accordion's split stack: closed questions fuse into one card, an
 * open one splits away from its neighbours. One open at a time. Takes the shared block heading;
 * the list is at most `--faq-width` (640px) wide and lines up with the heading.
 *
 *   <ruby-faq heading="Questions" [items]="faq" />
 *   <ruby-faq heading="Questions" [items]="faq" [(value)]="open" />   open = signal<number | null>(0)
 */
@Component({
  selector: 'ruby-faq',
  imports: [RubyBlock, RubyAccordion, RubyAccordionItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RUBY_BLOCK_OPTIONS],
  host: { class: 'ruby-faq' },
  template: `
    <ruby-block [options]="options">
      <ng-container ngProjectAs="[rubyBlockHead]"><ng-content select="[rubyBlockHead]" /></ng-container>
      <div class="ruby-faq-body">
        <ruby-accordion class="ruby-faq-list" [value]="value()" (valueChange)="opened($event)">
          @for (item of items(); track item.question; let i = $index) {
            <ruby-accordion-item [value]="i" [title]="item.question">{{ item.answer }}</ruby-accordion-item>
          }
        </ruby-accordion>
      </div>
    </ruby-block>
  `,
  styles: `
    .ruby-faq { display: block; }
    .ruby-faq-body { display: flex; flex-direction: column; align-items: var(--block-align); }
    .ruby-faq-list { width: min(100%, var(--faq-width, 640px)); }
  `,
})
export class RubyFaq {
  readonly items = input.required<readonly RubyFaqItem[]>();
  /** The open question's index, or null when all are closed. Two-way, like the accordion's. */
  readonly value = model<number | null>(null);

  protected readonly options = inject(RubyBlockOptions);

  protected opened(value: unknown): void {
    this.value.set(typeof value === 'number' ? value : null);
  }
}
