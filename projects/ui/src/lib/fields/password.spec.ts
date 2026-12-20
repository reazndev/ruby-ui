import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { type RubyPasswordScorer, RubyPasswordStrength } from './password';
import { fixtureHost } from '../../fixture-host';

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

function render(value: string, scorer?: RubyPasswordScorer) {
  const fixture = TestBed.createComponent(RubyPasswordStrength);
  fixture.componentRef.setInput('value', value);
  fixture.componentRef.setInput('minLength', 8);
  if (scorer) {
    fixture.componentRef.setInput('scorer', scorer);
  }
  fixture.detectChanges();
  const root = fixtureHost(fixture);
  return {
    level: () =>
      root
        .querySelector<HTMLElement>('.ruby-strength-bars')!
        .style.getPropertyValue('--ruby-strength-level'),
    hint: () => root.querySelector('.ruby-strength-hint')!.textContent.replace(/\s+/g, ' ').trim(),
  };
}

it('rates with a custom scorer and keeps the bars between empty and full', () => {
  const common: RubyPasswordScorer = (password) =>
    password === 'password1' ? [1, 0, 0] : [1, 1.5, 1];
  const weak = render('password1', common);
  expect(weak.level()).toBe('1');
  expect(weak.hint()).toBe('Seems fairly secure.');

  const strong = render('k7!mQz#2', common);
  expect(strong.level()).toBe('3');
  expect(strong.hint()).toBe('Seems very secure.');
});

it('scores by length, digits and symbols when no scorer is given', () => {
  expect(render('abcdefgh').level()).toBe('1');
  expect(render('abc').hint()).toContain('5');
});
