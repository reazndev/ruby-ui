import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import {
  RubyPriceAmount,
  RubyPriceFeature,
  type RubyPriceTier,
  RubyPricing,
  type RubyPricingPeriod,
} from './pricing';
import { fixtureHost } from '../../fixture-host';

const tiers: RubyPriceTier[] = [
  { name: 'Starter', monthly: 0, yearly: 0, features: ['Five projects'], cta: 'Start free' },
  {
    name: 'Enterprise',
    monthly: 'Custom',
    yearly: 'Custom',
    features: ['SSO', 'Audit log'],
    cta: 'Talk to sales',
    href: '/sales',
  },
];

@Component({
  imports: [RubyPricing, RubyPriceAmount, RubyPriceFeature],
  template: `
    <ruby-pricing
      [tiers]="tiers"
      [periods]="periods()"
      (choose)="chosen.set($event.name)"
    >
      @if (custom()) {
        <ng-template
          rubyPriceAmount
          let-tier
          let-period="period"
          let-price="price"
          >{{ tier.name }}:{{ period }}:{{ price }}</ng-template
        >
        <ng-template
          rubyPriceFeature
          let-feature
          let-tier="tier"
          let-index="index"
          >{{ index }}-{{ feature }}</ng-template
        >
      }
    </ruby-pricing>
  `,
})
class PricingHost {
  readonly tiers = tiers;
  readonly custom = signal(false);
  readonly periods = signal<readonly RubyPricingPeriod[]>(['month', 'year']);
  readonly chosen = signal('');
}

function render(custom = false) {
  const fixture = TestBed.createComponent(PricingHost);
  fixture.componentInstance.custom.set(custom);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const text = (selector: string) =>
    [...host.querySelectorAll(selector)].map((el) => el.textContent.trim());
  return { fixture, host, text };
}

describe('Pricing', () => {
  it('shows text prices as they are and rolls numbers', () => {
    const { host, text } = render();
    expect(host.querySelectorAll('ruby-sliding-number')).toHaveLength(1);
    expect(text('.ruby-price-value')).toEqual(['Custom']);
    expect(host.querySelectorAll('.ruby-price-per')).toHaveLength(1);
  });

  it('makes a tier with href a link that still reports the choice', () => {
    const { fixture, host } = render();
    const link = host.querySelector<HTMLAnchorElement>('a.ruby-price-cta');
    expect(link?.getAttribute('href')).toBe('/sales');
    expect(host.querySelectorAll('button.ruby-price-cta')).toHaveLength(1);
    link?.addEventListener('click', (e) => e.preventDefault());
    link?.click();
    expect(fixture.componentInstance.chosen()).toBe('Enterprise');
  });

  it('hands the section templates to every tier', () => {
    const { text } = render(true);
    expect(text('.ruby-price-amount')).toEqual(['Starter:month:0', 'Enterprise:month:Custom']);
    expect(text('.ruby-price-features li')).toEqual(['0-Five projects', '0-SSO', '1-Audit log']);
  });

  it('hides the switch with one period and prices tiers for it', () => {
    const { fixture, host, text } = render(true);
    expect(host.querySelector('ruby-segmented')).not.toBeNull();
    fixture.componentInstance.periods.set(['year']);
    fixture.detectChanges();
    expect(host.querySelector('ruby-segmented')).toBeNull();
    expect(text('.ruby-price-amount')[0]).toBe('Starter:year:0');
  });
});
