import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { NgpPagination } from 'ng-primitives/pagination';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { RubyPagination } from './pagination';
import { fixtureHost } from '../../../fixture-host';
import { provideRubyDefaults } from '../../foundations/config/defaults';

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    },
  );
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
});
afterEach(() => vi.unstubAllGlobals());

@Component({
  imports: [RubyPagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideRubyDefaults({ pagination: { size: 5, edges: true } })],
  template: `
    <ruby-pagination
      [page]="1"
      [pageCount]="20"
    />
    <ruby-pagination
      class="own"
      [page]="1"
      [pageCount]="20"
      [size]="9"
      edges="false"
    />
  `,
})
class Pages {}

it('reads size and edges from the nearest defaults and lets the inputs win', () => {
  const fixture = TestBed.createComponent(Pages);
  fixture.detectChanges();
  const [shared, own] = fixtureHost(fixture).querySelectorAll('ruby-pagination');
  const count = (el: Element, selector: string) => el.querySelectorAll(selector).length;
  expect(count(shared, '[data-page], .ruby-page-gap')).toBe(5);
  expect(count(shared, '.ruby-page-step')).toBe(4);
  expect(count(own, '[data-page], .ruby-page-gap')).toBe(9);
  expect(count(own, '.ruby-page-step')).toBe(2);
});

function render(inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(RubyPagination);
  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }
  fixture.detectChanges();
  const pages: number[] = [];
  fixture.debugElement.injector.get(NgpPagination).pageChange.subscribe((p) => pages.push(p));
  const host = fixtureHost(fixture);
  const step = (label: string) => host.querySelector<HTMLElement>(`[aria-label="${label}"]`)!;
  const slots = () =>
    [...host.querySelectorAll('[data-page], .ruby-page-gap')].map((el) =>
      el.classList.contains('ruby-page-gap') ? null : Number(el.getAttribute('data-page')),
    );
  return { fixture, host, pages, step, slots };
}

it('renders router links for numbers and arrows and leaves new-tab clicks to the browser', () => {
  const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  const { host, pages, step } = render({
    page: 2,
    pageCount: 5,
    linkFor: (p: number) => ['/results', p],
  });
  const three = host.querySelector<HTMLAnchorElement>('a[data-page="3"]')!;
  expect(three.getAttribute('href')).toBe('/results/3');
  expect(host.querySelector('a[data-page="2"]')!.getAttribute('aria-current')).toBe('page');
  expect(step('Next page').tagName).toBe('A');
  expect(step('Next page').getAttribute('href')).toBe('/results/3');
  expect(step('Previous page').getAttribute('href')).toBe('/results/1');

  three.addEventListener('click', (e) => e.preventDefault(), { once: true });
  three.dispatchEvent(new MouseEvent('click', { ctrlKey: true, cancelable: true, bubbles: true }));
  expect(navigate).not.toHaveBeenCalled();
  expect(pages).toEqual([]);

  three.click();
  expect(navigate).toHaveBeenCalledOnce();
  expect(pages).toEqual([3]);
});

it('turns arrows into native links with hrefFor and disables the one at the end', () => {
  const { step } = render({ page: 1, pageCount: 3, hrefFor: (p: number) => `?page=${p}` });
  expect(step('Next page').getAttribute('href')).toBe('?page=2');
  const previous = step('Previous page');
  expect(previous.tagName).toBe('BUTTON');
  expect(previous.hasAttribute('disabled')).toBe(true);
});

it('runs up to the next page with a gap after it when the total is unknown', () => {
  const { fixture, pages, step, slots } = render({ page: 3, hasNext: true });
  expect(slots()).toEqual([1, 2, 3, 4, null]);
  expect(step('Last page')).toBeNull();
  step('Next page').click();
  expect(pages).toEqual([4]);

  fixture.componentRef.setInput('page', 9);
  fixture.componentRef.setInput('hasNext', false);
  fixture.detectChanges();
  expect(slots()).toEqual([1, null, 5, 6, 7, 8, 9]);
  expect(step('Next page').hasAttribute('disabled')).toBe(true);
  expect(step('Previous page').hasAttribute('disabled')).toBe(false);
});

it('lets hasPrevious decide the previous arrow for cursor paging', () => {
  const { step } = render({ page: 4, pageCount: 9, hasPrevious: false });
  expect(step('Previous page').hasAttribute('disabled')).toBe(true);
  expect(step('Next page').hasAttribute('disabled')).toBe(false);
});

it('shows custom page labels and uses them as the accessible name', () => {
  const months = ['Jan', 'Feb', 'Mar'];
  const { host } = render({ page: 1, pageCount: 3, pageLabel: (p: number) => months[p - 1] });
  const first = host.querySelector('[data-page="1"]')!;
  expect(first.textContent.trim()).toBe('Jan');
  expect(first.hasAttribute('aria-label')).toBe(false);
  expect(host.hasAttribute('data-labels')).toBe(true);
});
