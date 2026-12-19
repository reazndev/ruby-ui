import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { afterEach, expect, it, vi } from 'vitest';

import { RubyToggleButton } from './toggle-button';

@Component({
  imports: [RubyToggleButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button
    rubyToggleButton
    type="button"
    [(selected)]="bold"
    >Bold</button
  >`,
})
class Host {
  public readonly bold = signal(false);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

it('keeps the pressed state in sync with both the parent and the user', async () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      public observe = vi.fn();
      public unobserve = vi.fn();
      public disconnect = vi.fn();
    },
  );
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const element: unknown = fixture.debugElement.query(By.directive(RubyToggleButton)).nativeElement;
  if (!(element instanceof HTMLButtonElement)) {
    throw new Error('Expected the formatting control to be a native button');
  }
  fixture.componentInstance.bold.set(true);
  await fixture.whenStable();
  expect(element.getAttribute('aria-pressed')).toBe('true');
  element.click();
  await fixture.whenStable();
  expect(fixture.componentInstance.bold()).toBe(false);
  expect(element.getAttribute('aria-pressed')).toBe('false');
});
