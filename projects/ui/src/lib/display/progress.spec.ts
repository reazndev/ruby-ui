import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';

import { RubyProgress } from './progress';
import { fixtureHost } from '../../fixture-host';

it('passes the clamped value and range to the progress label and clears it when indeterminate', () => {
  const fixture = TestBed.createComponent(RubyProgress);
  const host: HTMLElement = fixtureHost(fixture);
  fixture.componentRef.setInput('min', 2);
  fixture.componentRef.setInput('max', 8);
  fixture.componentRef.setInput('value', 10);
  fixture.componentRef.setInput(
    'valueLabel',
    (n: number, max: number, min: number) => `${n - min} of ${max - min} files`,
  );
  fixture.detectChanges();
  expect(host.getAttribute('aria-valuetext')).toBe('6 of 6 files');
  fixture.componentRef.setInput('value', null);
  fixture.detectChanges();
  expect(host.hasAttribute('aria-valuetext')).toBe(false);
});

it('renders an indeterminate ring without Web Animations', () => {
  const fixture = TestBed.createComponent(RubyProgress);
  fixture.componentRef.setInput('variant', 'ring');
  expect(() => fixture.detectChanges()).not.toThrow();
  expect(fixtureHost(fixture).getAttribute('data-variant')).toBe('ring');
});
