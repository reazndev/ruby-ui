import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { RubyQuotes, RubyQuoteTemplate } from './quotes';
import { fixtureHost } from '../../fixture-host';

const quotes = [
  { text: 'Fast.', name: 'Ada', role: 'CTO' },
  { text: 'Calm.', name: 'Bo', role: 'Designer' },
  { text: 'Kind.', name: 'Cy', role: 'PM' },
];

@Component({
  imports: [RubyQuotes, RubyQuoteTemplate],
  template: `
    <ruby-quotes [quotes]="quotes">
      @if (custom()) {
        <ng-template
          rubyQuote
          let-quote
          let-index="index"
          ><p class="mine">{{ index }}:{{ quote.name }}</p></ng-template
        >
      }
    </ruby-quotes>
  `,
})
class QuotesHost {
  readonly quotes = quotes;
  readonly custom = signal(false);
}

function render(custom: boolean) {
  const fixture = TestBed.createComponent(QuotesHost);
  fixture.componentInstance.custom.set(custom);
  fixture.detectChanges();
  const cards = [
    ...fixtureHost(fixture).querySelectorAll(
      '.ruby-marquee-group .ruby-quote-card, .ruby-quote-card',
    ),
  ].filter((card) => !card.closest('.ruby-marquee-copy'));
  return cards;
}

describe('Quotes', () => {
  it('draws the built-in figure without a template', () => {
    const cards = render(false);
    expect(cards.map((c) => c.querySelector('blockquote')?.textContent)).toEqual([
      'Fast.',
      'Calm.',
      'Kind.',
    ]);
  });

  it('fills each card with the template and the quote index', () => {
    const cards = render(true);
    expect(cards.map((c) => c.querySelector('figure'))).toEqual([null, null, null]);
    expect(cards.map((c) => c.querySelector('.mine')?.textContent)).toEqual([
      '0:Ada',
      '1:Bo',
      '2:Cy',
    ]);
  });
});
