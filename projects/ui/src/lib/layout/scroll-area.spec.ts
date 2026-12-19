import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { RubyProse } from './prose';
import { RubyScrollArea } from './scroll-area';
import { scrollMetrics } from './scroll-metrics';
import { fixtureHost } from '../../fixture-host';
import { RubySplitPane } from '../extras/split-pane';
import { rubySizes } from '../foundations/layout/sizes';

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

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('measures both axes, including RTL and elastic overscroll', () => {
  const viewport = document.createElement('div');
  Object.defineProperties(viewport, {
    scrollHeight: { value: 350 },
    clientHeight: { value: 150 },
    scrollWidth: { value: 400 },
    clientWidth: { value: 100 },
  });
  viewport.dir = 'rtl';
  viewport.scrollLeft = -290;
  viewport.scrollTop = 230;
  expect(scrollMetrics(viewport, true)).toMatchObject({ pos: 10, start: 10, end: 28 });
  expect(scrollMetrics(viewport, false)).toMatchObject({ pos: 200, start: 28, end: 0 });
});

it('keeps a single viewport and separate thumbs when switching directions', () => {
  const schedule = vi.spyOn(rubySizes, 'afterLayout');
  const fixture = TestBed.createComponent(RubyScrollArea);
  fixture.detectChanges();
  const host: HTMLElement = fixtureHost(fixture);
  const viewport = host.querySelector<HTMLElement>('.ruby-scroll-viewport')!;
  expect(host.querySelectorAll('.ruby-scroll-thumb')).toHaveLength(1);
  fixture.componentRef.setInput('orientation', 'both');
  fixture.componentRef.setInput('edge', 'blur');
  fixture.detectChanges();
  expect(host.querySelector('.ruby-scroll-viewport')).toBe(viewport);
  expect(viewport.tabIndex).toBe(0);
  expect(host.querySelectorAll('ruby-progressive-blur')).toHaveLength(4);
  Object.defineProperties(viewport, {
    scrollHeight: { value: 200 },
    clientHeight: { value: 100 },
    scrollWidth: { value: 600 },
    clientWidth: { value: 200 },
  });
  const [x, y] = host.querySelectorAll<HTMLElement>('.ruby-scroll-track');
  Object.defineProperty(x, 'clientWidth', { value: 180 });
  Object.defineProperty(y, 'clientHeight', { value: 100 });
  viewport.scrollLeft = 400;
  viewport.scrollTop = 50;
  const measure = schedule.mock.lastCall![0];
  const write = measure([]);
  if (write) {
    write();
  }
  expect(x.style.getPropertyValue('--thumb-size')).toBe('60px');
  expect(x.style.getPropertyValue('--thumb-pos')).toBe('120px');
  expect(y.style.getPropertyValue('--thumb-size')).toBe('50px');
  expect(y.style.getPropertyValue('--thumb-pos')).toBe('25px');
  expect(host.style.getPropertyValue('--fade-x-end')).toBe('0px');
  expect(host.style.getPropertyValue('--fade-y-end')).toBe('28px');
  const wheel = new WheelEvent('wheel', { deltaY: -1, cancelable: true });
  viewport.dispatchEvent(wheel);
  expect(wheel.defaultPrevented).toBe(false);
  fixture.componentRef.setInput('orientation', 'horizontal');
  fixture.componentRef.setInput('edge', 'none');
  fixture.detectChanges();
  expect(host.querySelectorAll('.ruby-scroll-thumb')).toHaveLength(1);
  expect(host.querySelectorAll('ruby-progressive-blur')).toHaveLength(0);
  expect(viewport.style.maskImage).toBe('');
});

@Component({
  imports: [RubySplitPane, RubyProse],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-split-pane
      [collapsible]="enabled()"
      [(collapsed)]="hidden"
      [(size)]="size"
      [snaps]="[20, 40, 60]"
    >
      <nav rubyStart>Files</nav>
      <article
        rubyEnd
        rubyProse
        ><h2>Project</h2
        ><ul
          ><li>Docs</li></ul
        ></article
      >
    </ruby-split-pane>
  `,
})
class SplitHost {
  readonly enabled = signal(false);
  readonly hidden = signal(false);
  readonly size = signal(40);
}

it('collapses only on request, restores the previous split and scopes prose to the article', () => {
  const fixture = TestBed.createComponent(SplitHost);
  fixture.detectChanges();
  const host: HTMLElement = fixtureHost(fixture);
  const pane = host.querySelector('ruby-split-pane')!;
  expect(pane.querySelector('.ruby-split-toggle')).toBeNull();
  expect(pane.querySelector('article.ruby-prose h2')?.textContent).toBe('Project');
  expect(pane.querySelector('nav.ruby-prose')).toBeNull();
  fixture.componentInstance.enabled.set(true);
  fixture.detectChanges();
  const toggle = pane.querySelector<HTMLButtonElement>('.ruby-split-toggle')!;
  expect(toggle.getAttribute('aria-expanded')).toBe('true');
  toggle.click();
  fixture.detectChanges();
  expect(fixture.componentInstance.hidden()).toBe(true);
  expect(pane.hasAttribute('data-collapsed')).toBe(true);
  expect(pane.querySelector('[role="separator"]')?.hasAttribute('inert')).toBe(true);
  expect(toggle.getAttribute('aria-label')).toBe('Restore pane');
  expect(pane.querySelector('.ruby-split-ticks')).toBeNull();
  toggle.click();
  fixture.detectChanges();
  expect(fixture.componentInstance.size()).toBe(40);
  expect(fixture.componentInstance.hidden()).toBe(false);
  expect(toggle.getAttribute('aria-label')).toBe('Collapse pane');
  expect(pane.querySelectorAll('.ruby-split-ticks i')).toHaveLength(3);
});

it('keeps the arrow keys aligned with the divider when the start pane is on the right', () => {
  const fixture = TestBed.createComponent(SplitHost);
  fixture.detectChanges();
  const host: HTMLElement = fixtureHost(fixture);
  const split = host.querySelector('ruby-split-pane')!;
  split.setAttribute('dir', 'rtl');
  const handle = split.querySelector('[role="separator"]')!;
  handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
  expect(fixture.componentInstance.size()).toBe(60);
  handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
  expect(fixture.componentInstance.size()).toBe(40);
});
