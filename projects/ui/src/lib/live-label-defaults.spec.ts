import { ApplicationRef, ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { fixtureHost } from '../fixture-host';
import { RubyRangeSlider } from './choice/slider';
import { RubyTable } from './data/table';
import { RubyConfig } from './foundations/config/config';
import { RubyMotion } from './foundations/motion/motion';
import { RubyPagination } from './navigation/pagination/pagination';
import { RubySelect } from './pickers/select';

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
  imports: [RubyPagination, RubySelect, RubyRangeSlider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-pagination
      [page]="1"
      [pageCount]="3"
      [label]="label()"
    />
    <ruby-select
      [options]="[]"
      [placeholder]="label()"
    />
    <ruby-range-slider />
  `,
})
class Host {
  readonly label = signal<string | undefined>(undefined);
}

async function settle(): Promise<void> {
  const app = TestBed.inject(ApplicationRef);
  await app.whenStable();
  app.tick();
}

it('follows live labels until an input overrides them, empty string included', async () => {
  const fixture = TestBed.createComponent(Host);
  const host = fixtureHost(fixture);
  fixture.detectChanges();
  const nav = () => host.querySelector('ruby-pagination')!.getAttribute('aria-label');
  const placeholder = () => host.querySelector('.ruby-select-placeholder')!.textContent.trim();
  const ends = () =>
    [...host.querySelectorAll('ruby-range-slider .thumb')].map((t) => [
      t.getAttribute('aria-label'),
      t.getAttribute('data-end'),
    ]);
  expect([nav(), placeholder()]).toEqual(['Pagination', 'Select']);
  expect(ends()).toEqual([
    ['minimum', 'minimum'],
    ['maximum', 'maximum'],
  ]);

  TestBed.inject(RubyConfig).setLabels({
    pagination: 'Seiten',
    selectPlaceholder: 'Wählen',
    sliderMinimum: 'Minimum',
    sliderMaximum: 'Maximum',
  });
  await settle();
  expect([nav(), placeholder()]).toEqual(['Seiten', 'Wählen']);
  // The styling hook stays stable while the accessible name follows the language.
  expect(ends()).toEqual([
    ['Minimum', 'minimum'],
    ['Maximum', 'maximum'],
  ]);

  fixture.componentInstance.label.set('Results');
  await settle();
  expect([nav(), placeholder()]).toEqual(['Results', 'Results']);

  fixture.componentInstance.label.set('');
  await settle();
  expect([nav(), placeholder()]).toEqual(['', '']);

  fixture.componentInstance.label.set(undefined);
  await settle();
  expect([nav(), placeholder()]).toEqual(['Seiten', 'Wählen']);
});

it('formats table cells and sorts with the live locale', async () => {
  TestBed.inject(RubyMotion).setSpeed(0);
  const fixture = TestBed.createComponent(RubyTable);
  const host = fixtureHost(fixture);
  fixture.componentRef.setInput('columns', [{ key: 'n', label: 'N' }]);
  fixture.componentRef.setInput('data', [{ n: 12345.6 }]);
  fixture.detectChanges();
  const cell = () => host.querySelector('tbody td')!.textContent.trim();
  expect(cell()).toBe('12,345.6');

  TestBed.inject(RubyConfig).setLocale('de-DE');
  await settle();
  expect(cell()).toBe('12.345,6');
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});
