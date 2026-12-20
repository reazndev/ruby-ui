import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { RubyTabsImports } from './tabs';
import { fixtureHost } from '../../../fixture-host';
import { RubyMotion } from '../../foundations/motion/motion';

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    },
  );
  TestBed.inject(RubyMotion).setSpeed(0);
});
afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

@Component({
  imports: [RubyTabsImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-tabs [(value)]="tab">
      <ruby-tab-list aria-label="Project">
        <button
          rubyTab
          value="a"
          >A</button
        >
        <button
          rubyTab
          value="b"
          >B</button
        >
        <button
          rubyTab
          value="c"
          >C</button
        >
      </ruby-tab-list>
      <div
        rubyTabPanel
        value="a"
        ><p class="plain">Always here</p></div
      >
      <div
        rubyTabPanel
        value="b"
      >
        <ng-template
          rubyTabContent
          let-value
          let-active="active"
        >
          <p class="lazy">{{ value }} {{ active() }}</p>
        </ng-template>
      </div>
      <div
        rubyTabPanel
        value="c"
        keepMounted
      >
        <ng-template
          rubyTabContent
          let-active="active"
        >
          <p class="kept">{{ active() }}</p>
        </ng-template>
      </div>
    </ruby-tabs>
  `,
})
class LazyTabs {
  readonly tab = signal('a');
}

it('creates tab content only while its panel shows, or keeps it with keepMounted', () => {
  const fixture = TestBed.createComponent(LazyTabs);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const tab = (value: string) => {
    fixture.componentInstance.tab.set(value);
    fixture.detectChanges();
  };
  expect(host.querySelector('.plain')).not.toBeNull();
  expect(host.querySelector('.lazy')).toBeNull();
  expect(host.querySelector('.kept')).toBeNull();

  tab('b');
  expect(host.querySelector('.lazy')!.textContent.trim()).toBe('b true');

  tab('c');
  expect(host.querySelector('.lazy')).toBeNull();
  expect(host.querySelector('.kept')!.textContent.trim()).toBe('true');

  tab('a');
  expect(host.querySelector('.kept')!.textContent.trim()).toBe('false');
  expect(host.querySelector('.plain')).not.toBeNull();
});

@Component({
  imports: [RubyTabsImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-tabs variant="pill">
      <ruby-tab-nav aria-label="Settings">
        <a
          rubyTabLink
          href="/profile"
          [active]="current() === 'profile'"
          >Profile</a
        >
        <a
          rubyTabLink
          href="/billing"
          [active]="current() === 'billing'"
          >Billing</a
        >
      </ruby-tab-nav>
      <p class="outlet">Routed content</p>
    </ruby-tabs>
  `,
})
class LinkTabs {
  readonly current = signal('profile');
}

it('keeps tab links as links in a navigation landmark and marks the active one', () => {
  const fixture = TestBed.createComponent(LinkTabs);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const nav = host.querySelector('ruby-tab-nav')!;
  expect(nav.getAttribute('role')).toBe('navigation');
  expect(host.querySelector('[role="tablist"], [role="tab"]')).toBeNull();
  const [profile, billing] = host.querySelectorAll('a');
  expect(profile.getAttribute('aria-current')).toBe('page');
  expect(profile.hasAttribute('data-active')).toBe(true);
  expect(billing.hasAttribute('aria-current')).toBe(false);
  expect(billing.hasAttribute('tabindex')).toBe(false);
  expect(host.querySelector('.ruby-tabs-panels .outlet')).not.toBeNull();

  fixture.componentInstance.current.set('billing');
  fixture.detectChanges();
  expect(billing.getAttribute('aria-current')).toBe('page');
  expect(profile.hasAttribute('data-active')).toBe(false);
});
