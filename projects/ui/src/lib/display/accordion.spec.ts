import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { RubyAccordionImports } from './accordion';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';

@Component({
  imports: [RubyAccordionImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-accordion [(value)]="expanded">
      <ruby-accordion-item
        value="billing"
        title="Fallback"
        [keepMounted]="keep()"
      >
        <ng-template rubyAccordionTitle>Billing <strong>2</strong></ng-template>
        <ng-template rubyAccordionBody><input aria-label="Notes" /></ng-template>
      </ruby-accordion-item>
      <ruby-accordion-item
        value="other"
        title="Other"
        ><p>Details</p></ruby-accordion-item
      >
    </ruby-accordion>
  `,
})
class Host {
  readonly expanded = signal<string | null>(null);
  readonly keep = signal(false);
}

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    },
  );
  vi.stubGlobal('AnimationEvent', class extends Event {});
  TestBed.inject(RubyMotion).setSpeed(0);
});

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

it('keeps the template in the heading and mounts the body only while expanded', () => {
  const fixture = TestBed.createComponent(Host);
  const host: HTMLElement = fixtureHost(fixture);
  fixture.detectChanges();
  expect(host.querySelector('button strong')?.textContent).toBe('2');
  expect(host.querySelector('button')?.textContent).not.toContain('Fallback');
  expect(host.querySelector('input')).toBeNull();
  expect(host.querySelector('p')?.textContent).toBe('Details');
  // Content that changes while its item is open eases to its new height.
  expect(host.querySelector('p')?.closest('[rubyAnimateHeight]')).not.toBeNull();
  fixture.componentInstance.expanded.set('billing');
  fixture.detectChanges();
  expect(host.querySelector('input')).not.toBeNull();
  fixture.componentInstance.expanded.set(null);
  fixture.detectChanges();
  expect(host.querySelector('input')).toBeNull();
});

it('preserves the input when mounted and opens on a browser find match', () => {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.keep.set(true);
  fixture.detectChanges();
  const host: HTMLElement = fixtureHost(fixture);
  const field = host.querySelector('input');
  expect(field).not.toBeNull();
  host.querySelector('.ruby-accordion-content')!.dispatchEvent(new Event('beforematch'));
  fixture.detectChanges();
  expect(host.querySelector('button')?.getAttribute('aria-expanded')).toBe('true');
  fixture.componentInstance.expanded.set(null);
  fixture.detectChanges();
  expect(host.querySelector('input')).toBe(field);
});
