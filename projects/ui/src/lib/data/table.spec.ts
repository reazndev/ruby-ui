import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, expect, it } from 'vitest';

import { type RubyColumn, RubyTable, RubyTableImports } from './table';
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

interface File {
  readonly id: number;
  readonly name: string;
  readonly size: number;
  readonly locked?: boolean;
}

const files: File[] = [
  { id: 1, name: 'a', size: 30 },
  { id: 2, name: 'b', size: 10, locked: true },
  { id: 3, name: 'c', size: 20 },
  { id: 4, name: 'd', size: 40 },
];

function renderFiles(inputs: Record<string, unknown> = {}) {
  TestBed.inject(RubyMotion).setSpeed(0);
  const fixture = TestBed.createComponent(RubyTable<File>);
  const host = fixtureHost(fixture);
  fixture.componentRef.setInput('columns', [{ key: 'name', label: 'Name' }]);
  fixture.componentRef.setInput('data', files);
  fixture.componentRef.setInput('selectable', true);
  fixture.componentRef.setInput('rowKey', (row: File) => row.id);
  Object.entries(inputs).forEach(([name, value]) => fixture.componentRef.setInput(name, value));
  fixture.detectChanges();
  const rows = () => [...host.querySelectorAll<HTMLElement>('tbody tr.ruby-table-row')];
  const click = (index: number, init: MouseEventInit = {}) => {
    rows()[index].dispatchEvent(new MouseEvent('click', { bubbles: true, ...init }));
    fixture.detectChanges();
  };
  const box = (index: number) => rows()[index].querySelector<HTMLElement>('ruby-checkbox')!;
  const ids = () => fixture.componentInstance.selection().map((row) => row.id);
  return { fixture, host, rows, click, box, ids };
}

it('activates a row without selecting it when selectOnRowClick is off', () => {
  const { fixture, click, box, ids } = renderFiles({ selectOnRowClick: false });
  const activated: File[] = [];
  fixture.componentInstance.rowActivate.subscribe((row) => activated.push(row));
  click(0);
  expect(activated).toEqual([files[0]]);
  expect(ids()).toEqual([]);
  box(0).click();
  fixture.detectChanges();
  expect(ids()).toEqual([1]);
});

it('keeps unselectable rows out of clicks, select-all and ranges', () => {
  const { fixture, host, click, box, ids } = renderFiles({
    rowSelectable: (row: File) => row.locked !== true,
  });
  expect(box(1).hasAttribute('data-disabled')).toBe(true);
  click(1);
  expect(ids()).toEqual([]);
  const all = host.querySelector<HTMLElement>('th ruby-checkbox')!;
  all.click();
  fixture.detectChanges();
  expect(ids()).toEqual([1, 3, 4]);
  expect(all.getAttribute('aria-checked')).toBe('true');
  all.click();
  fixture.detectChanges();
  click(0);
  click(2, { shiftKey: true });
  expect(ids()).toEqual([1, 3]);
});

it('extends and shrinks a Shift range from the last row toggled alone', () => {
  const { fixture, click, box, ids } = renderFiles({ selection: [files[3]] });
  click(0);
  click(2, { shiftKey: true });
  expect(ids()).toEqual([4, 1, 2, 3]);
  click(1, { shiftKey: true });
  expect(ids()).toEqual([4, 1, 2]);
  // On a checkbox, by pointer and by Shift+Space.
  box(3).click();
  fixture.detectChanges();
  expect(ids()).toEqual([1, 2]);
  box(2).dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, shiftKey: true }));
  fixture.detectChanges();
  expect(ids()).toEqual([1, 2, 3, 4]);
  box(3).dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }));
  fixture.detectChanges();
  expect(ids()).toEqual([1, 2, 4]);
  expect(box(2).getAttribute('aria-checked')).toBe('false');
});

it('drops the Shift anchor when the app changes the selection', () => {
  const { fixture, click, ids } = renderFiles();
  click(0);
  fixture.componentRef.setInput('selection', []);
  fixture.detectChanges();
  click(2, { shiftKey: true });
  expect(ids()).toEqual([3]);
});

it('extends a Shift range with the refreshed row objects', () => {
  const { fixture, click, ids } = renderFiles();
  click(0);
  const fresh = files.map((row) => ({ ...row }));
  fixture.componentRef.setInput('data', fresh);
  fixture.detectChanges();
  click(2, { shiftKey: true });
  expect(ids()).toEqual([1, 2, 3]);
  expect(fixture.componentInstance.selection().every((row) => fresh.includes(row))).toBe(true);
});

it('keeps at most one row in single mode, with no header checkbox', () => {
  const { host, click, box, fixture, ids } = renderFiles({ selectionMode: 'single' });
  expect(host.querySelector('th ruby-checkbox')).toBeNull();
  click(0);
  click(2, { shiftKey: true });
  expect(ids()).toEqual([3]);
  box(3).click();
  fixture.detectChanges();
  expect(ids()).toEqual([4]);
});

it('sorts computed columns with their own compare', () => {
  const columns: Array<RubyColumn<File, 'half'>> = [
    { key: 'name', label: 'Name' },
    { key: 'half', label: 'Half', value: (row) => row.size / 2 },
    { key: 'size', label: 'Size', sortable: true, compare: (a, b) => (a.id % 2) - (b.id % 2) },
  ];
  // @ts-expect-error: a row key outside the declared extra keys is rejected.
  const typo: RubyColumn<File, 'half'> = { key: 'naem', label: 'Typo' };
  expect(typo.key).toBe('naem');
  const { fixture, host, rows } = renderFiles({ columns, selectable: false });
  expect(rows()[0].querySelectorAll('td')[1].textContent.trim()).toBe('15');
  host.querySelector<HTMLElement>('button.ruby-table-sort')!.click();
  fixture.detectChanges();
  expect(rows().map((row) => row.querySelector('td')!.textContent.trim())).toEqual([
    'b',
    'd',
    'a',
    'c',
  ]);
});

it('pins sticky columns and the checkbox column beside a sticky start', () => {
  const { host } = renderFiles({
    columns: [
      { key: 'name', label: 'Name', sticky: 'start' },
      { key: 'size', label: 'Size' },
      { key: 'id', label: 'Id', sticky: 'end' },
    ],
  });
  const cells = [...host.querySelectorAll<HTMLElement>('tbody tr:first-child td')];
  expect(cells.map((cell) => cell.getAttribute('data-sticky'))).toEqual([
    'start',
    'start',
    null,
    'end',
  ]);
  expect(cells[0].style.position).toBe('sticky');
  expect(cells[3].style.position).toBe('sticky');
});

@Component({
  imports: [RubyTableImports],
  template: `
    <ruby-table
      [data]="rows"
      [columns]="columns"
      [rowKey]="key"
      [(expanded)]="open"
    >
      <ng-template
        rubyExpandedRow
        [rubyExpandedRowOf]="rows"
        let-row
        >Size {{ row.size }}</ng-template
      >
    </ruby-table>
  `,
})
class ExpandHost {
  readonly rows = files;
  readonly columns: Array<RubyColumn<File>> = [{ key: 'name', label: 'Name', sortable: true }];
  readonly open = signal<readonly unknown[]>([3]);
  readonly key = (row: File) => row.id;
}

it('shows the detail of expanded keys under their rows', () => {
  TestBed.inject(RubyMotion).setSpeed(0);
  const fixture = TestBed.createComponent(ExpandHost);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const body = () => [...host.querySelectorAll('tbody tr')].map((tr) => tr.textContent.trim());
  expect(body()).toEqual(['a', 'b', 'c', 'Size 20', 'd']);
  expect(host.querySelector('.ruby-table-detail td')!.getAttribute('colspan')).toBe('1');
  fixture.componentInstance.open.set([1]);
  fixture.detectChanges();
  expect(body()).toEqual(['a', 'Size 30', 'b', 'c', 'd']);
  host.querySelector<HTMLElement>('button.ruby-table-sort')!.click();
  host.querySelector<HTMLElement>('button.ruby-table-sort')!.click();
  fixture.detectChanges();
  expect(body()).toEqual(['d', 'c', 'b', 'a', 'Size 30']);
});
