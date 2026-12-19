import { TestBed } from '@angular/core/testing';
import { afterEach, expect, it } from 'vitest';

import { RubyTable } from './table';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';

// setSpeed stores the pick and writes data-speed; specs share one window, so put both back.
afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

it('toggles only rows on the current page and ignores hidden selections in the header', () => {
  TestBed.inject(RubyMotion).setSpeed(0);
  const fixture = TestBed.createComponent(RubyTable);
  const [first, second, third] = ['A', 'B', 'C'].map((name) => ({ name }));
  fixture.componentRef.setInput('columns', [{ key: 'name', label: 'File' }]);
  fixture.componentRef.setInput('selectable', true);
  fixture.componentRef.setInput('selection', [first]);
  const page = (...rows: Array<{ name: string }>) => {
    fixture.componentRef.setInput('data', rows);
    fixture.detectChanges();
    return fixtureHost(fixture).querySelector<HTMLElement>('th ruby-checkbox')!;
  };
  expect(page().getAttribute('aria-checked')).toBe('false');
  expect(page(first, second).getAttribute('aria-checked')).toBe('mixed');
  const header = page(second, third);
  expect(header.getAttribute('aria-checked')).toBe('false');
  header.click();
  fixture.detectChanges();
  expect(fixture.componentInstance.selection()).toEqual([first, second, third]);
  expect(header.getAttribute('aria-checked')).toBe('true');
  header.click();
  expect(fixture.componentInstance.selection()).toEqual([first]);
});

it('keeps server order and selects by key across refetches', () => {
  TestBed.inject(RubyMotion).setSpeed(0);
  const fixture = TestBed.createComponent(RubyTable);
  const host = fixtureHost(fixture);
  const rows = [{ id: 2 }, { id: 1 }];
  const activated: unknown[] = [];
  fixture.componentInstance.rowActivate.subscribe((row) => activated.push(row));
  fixture.componentRef.setInput('columns', [{ key: 'id', label: 'Id', sortable: true }]);
  fixture.componentRef.setInput('data', rows);
  fixture.componentRef.setInput('selection', [{ id: 2 }, { id: 3 }]);
  fixture.componentRef.setInput('rowKey', (row: { id: number }) => row.id);
  fixture.componentRef.setInput('sortMode', 'server');
  fixture.componentRef.setInput('selectable', true);
  fixture.detectChanges();
  host.querySelector('button.ruby-table-sort')?.dispatchEvent(new MouseEvent('click'));
  fixture.detectChanges();
  expect(fixture.componentInstance.sort()).toEqual({ key: 'id', dir: 'asc' });
  const first = host.querySelector<HTMLElement>('tbody tr')!;
  expect(first.textContent.trim()).toBe('2');
  expect(first.hasAttribute('data-selected')).toBe(true);
  first.click();
  expect(activated).toEqual([rows[0]]);
  expect(fixture.componentInstance.selection()).toEqual([{ id: 3 }]);
  const all = host.querySelector<HTMLElement>('th ruby-checkbox')!;
  fixture.detectChanges();
  all.click();
  const refreshed = rows.map((row) => ({ ...row }));
  fixture.componentRef.setInput('data', refreshed);
  fixture.detectChanges();
  expect(all.getAttribute('aria-checked')).toBe('true');
  expect(fixture.componentInstance.selection()[1]).toBe(refreshed[0]);
  all.click();
  expect(fixture.componentInstance.selection()).toEqual([{ id: 3 }]);
});
