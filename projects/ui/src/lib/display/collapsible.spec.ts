import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { RubyCollapsibleImports } from './collapsible';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';
import { requireElement } from '../foundations/targets';

// setSpeed stores the pick and writes data-speed; specs share one window, so put both back.
afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

@Component({
  imports: [RubyCollapsibleImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      rubyCollapsible
      [(open)]="open"
    >
      <button rubyCollapsibleTrigger>Details</button>
      <ruby-collapsible-content>
        <p class="eager">Always here</p>
        <ng-template rubyCollapsibleLazy><p class="lazy">Built on open</p></ng-template>
      </ruby-collapsible-content>
    </div>
  `,
})
class Host {
  readonly open = signal(false);
}

describe('RubyCollapsibleLazy', () => {
  // jsdom has no ResizeObserver, which the content's height animation uses.
  beforeAll(() => {
    const browser: Partial<typeof globalThis> = globalThis;
    browser.AnimationEvent ??= class extends Event {
      readonly animationName = '';
      readonly elapsedTime = 0;
      readonly pseudoElement = '';
    };
  });

  it('builds lazy content on the first open and keeps it', () => {
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixtureHost(fixture);
    const setOpen = (open: boolean) => {
      fixture.componentInstance.open.set(open);
      fixture.detectChanges();
    };

    expect(el.querySelector('.eager')).not.toBeNull();
    expect(el.querySelector('.lazy')).toBeNull();
    setOpen(true);
    const lazy = el.querySelector('.lazy');
    expect(lazy?.closest('.ruby-disclosure-inner')).not.toBeNull();
    setOpen(false);
    expect(el.querySelector('.lazy')).toBe(lazy);
  });
  it('does not query animations without a pending disclosure marker', async () => {
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = fixtureHost(fixture);
    const panel = requireElement(root.querySelector('ruby-collapsible-content'), HTMLElement);
    const inner = requireElement(panel.firstElementChild, HTMLElement);
    const outside = vi.fn((): Animation[] => []);
    const inside = vi.fn((): Animation[] => []);
    panel.getAnimations = outside;
    inner.getAnimations = inside;
    const next = async () => {
      await Promise.resolve();
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      await Promise.resolve();
    };

    await next();
    expect(outside).not.toHaveBeenCalled();
    expect(inside).not.toHaveBeenCalled();

    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    expect(panel.hasAttribute('data-enter')).toBe(true);
    await next();
    fixture.detectChanges();
    expect(outside).toHaveBeenCalled();
    expect(inside).toHaveBeenCalled();
    expect(panel.hasAttribute('data-enter')).toBe(false);
  });
  it('does not query animations or mark a disclosure that starts open', async () => {
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    const panel = fixtureHost(fixture).querySelector<HTMLElement>('ruby-collapsible-content')!;
    const query = vi.fn((): Animation[] => []);
    Object.defineProperty(panel, 'getAnimations', {
      configurable: true,
      writable: true,
      value: query,
    });
    requireElement(panel.firstElementChild, HTMLElement).getAnimations = query;
    await Promise.resolve();
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    expect(panel.hasAttribute('data-open')).toBe(true);
    expect(panel.hasAttribute('data-enter')).toBe(false);
    expect(query).not.toHaveBeenCalled();
  });
  it('does not re-query animations if a native end event already cleared the marker', async () => {
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const panel = fixtureHost(fixture).querySelector<HTMLElement>('ruby-collapsible-content')!;
    let finish!: () => void;
    const finished = new Promise<void>((resolve) => (finish = resolve));
    const query = vi.fn(() => [{ finished }]);
    Object.defineProperty(panel, 'getAnimations', {
      configurable: true,
      writable: true,
      value: query,
    });
    requireElement(panel.firstElementChild, HTMLElement).getAnimations = () => [];

    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    await Promise.resolve();
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    expect(query).toHaveBeenCalledTimes(1);

    panel.dispatchEvent(new Event('animationend'));
    fixture.detectChanges();
    expect(panel.hasAttribute('data-enter')).toBe(false);
    finish();
    await Promise.resolve();
    await Promise.resolve();
    expect(query).toHaveBeenCalledTimes(1);
  });
});
