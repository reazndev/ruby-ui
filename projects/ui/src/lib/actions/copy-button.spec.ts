import { Clipboard } from '@angular/cdk/clipboard';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, expect, it, vi } from 'vitest';

import { RubyCopyButton } from './copy-button';
import { fixtureHost } from '../../fixture-host';

@Component({
  imports: [RubyCopyButton],
  template: `<button
    rubyCopyButton
    value="https://example.com"
    >Copy link</button
  >`,
})
class Host {}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it('keeps its width while it says Copied', () => {
  vi.useFakeTimers();
  vi.spyOn(TestBed.inject(Clipboard), 'copy').mockReturnValue(true);
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(106);
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const button = fixtureHost(fixture).querySelector('button')!;
  button.click();
  fixture.detectChanges();
  expect(button.hasAttribute('data-copied')).toBe(true);
  expect(button.style.minWidth).toBe('106px');

  vi.runAllTimers();
  fixture.detectChanges();
  expect(button.hasAttribute('data-copied')).toBe(false);
  expect(button.style.minWidth).toBe('');
});
