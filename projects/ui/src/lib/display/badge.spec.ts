import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';

import { RubyBadge } from './badge';
import { fixtureHost } from '../../fixture-host';

it('shows the plus only above the maximum and keeps it rendered to ease its width', () => {
  const fixture = TestBed.createComponent(RubyBadge);
  const plus = () => fixtureHost(fixture).querySelector('.ruby-badge-over');
  fixture.componentRef.setInput('count', 99);
  fixture.detectChanges();
  const before = plus();
  expect(before?.hasAttribute('data-shown')).toBe(false);

  fixture.componentRef.setInput('count', 120);
  fixture.detectChanges();
  expect(plus()).toBe(before);
  expect(before?.hasAttribute('data-shown')).toBe(true);
});
