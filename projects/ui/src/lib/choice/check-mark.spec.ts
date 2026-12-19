import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';

import { RubyCheckMark } from './check-mark';
import { fixtureHost } from '../../fixture-host';

it('keeps one decorative face and focus ring across checkbox state changes', () => {
  const fixture = TestBed.createComponent(RubyCheckMark);
  const host = fixtureHost(fixture);
  fixture.componentRef.setInput('checked', false);
  fixture.detectChanges();
  const face = host.querySelector('.ruby-css-face');
  expect(face?.getAttribute('aria-hidden')).toBe('true');
  expect(host.querySelector('.ruby-css-ring')?.getAttribute('aria-hidden')).toBe('true');
  expect(host.querySelector('svg.ruby-shape')).toBeNull();
  fixture.componentRef.setInput('checked', true);
  fixture.detectChanges();
  expect(host.querySelector('.ruby-css-face')).toBe(face);
  expect(host.querySelectorAll('.ruby-shape')).toHaveLength(1);
  expect(host.hasAttribute('data-checked')).toBe(true);
  fixture.destroy();
  expect(host.querySelector('.ruby-shape, .ruby-shape-ring')).toBeNull();
  expect(host.hasAttribute('data-shaped')).toBe(false);
});
