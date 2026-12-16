import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { RubyMotion } from '../foundations/motion/motion';
import { RubyTable } from './table';

it('toggles only rows on the current page and ignores hidden selections in the header', () => {
  TestBed.inject(RubyMotion).setSpeed(0);
  const fixture = TestBed.createComponent(RubyTable);
  const [first, second, third] = ['A', 'B', 'C'].map((name) => ({ name }));
  fixture.componentRef.setInput('columns', [{ key: 'name', label: 'File' }]);
  fixture.componentRef.setInput('selectable', true);
  fixture.componentRef.setInput('selection', [first]);
  const page = (...rows: { name: string }[]) => {
    fixture.componentRef.setInput('data', rows);
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('th ruby-checkbox')!;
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
