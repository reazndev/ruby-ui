import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { RubyAutocomplete } from './autocomplete';
import { RubyCombobox } from './combobox';
import { RubyMultiSelect } from './multi-select';
import { type RubyPickOption } from './option';
import { fixtureHost } from '../../fixture-host';
import { RubyTagInput } from '../extras/tag-input';
import { RubyMotion } from '../foundations/motion/motion';

const fruit: ReadonlyArray<RubyPickOption<string>> = [
  { value: 'apple', label: 'Apple' },
  { value: 'pear', label: 'Pear' },
];

@Component({
  imports: [RubyCombobox, RubyMultiSelect, RubyAutocomplete, RubyTagInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-combobox
      aria-label="Fruit"
      [options]="fruit"
      [readonly]="locked()"
      [(value)]="one"
      (openChange)="opens.push($event)"
      (queryChange)="queries.push($event)"
    />
    <ruby-multi-select
      aria-label="Fruits"
      [options]="fruit"
      [readonly]="locked()"
      [(value)]="many"
      (openChange)="opens.push($event)"
      (queryChange)="queries.push($event)"
    />
    <ruby-autocomplete
      aria-label="City"
      [options]="cities"
      [readonly]="locked()"
      [(value)]="city"
      (openChange)="opens.push($event)"
    />
    <ruby-tag-input
      aria-label="Tags"
      [suggestions]="cities"
      [filter]="false"
      [readonly]="locked()"
      [(value)]="tags"
      (queryChange)="queries.push($event)"
    />
  `,
})
class Host {
  readonly fruit = fruit;
  readonly cities = ['Bern', 'Basel'];
  readonly locked = signal(true);
  readonly one = signal<string | undefined>('apple');
  readonly many = signal<string[]>(['pear']);
  readonly city = signal('Bern');
  readonly tags = signal<string[]>(['red']);
  readonly opens: boolean[] = [];
  readonly queries: string[] = [];
}

const pickers = ['ruby-combobox', 'ruby-multi-select', 'ruby-autocomplete', 'ruby-tag-input'];

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const settle = async () => {
    await fixture.whenStable();
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 20));
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const input = (picker: string) => host.querySelector<HTMLInputElement>(`${picker} input`)!;
  return { app: fixture.componentInstance, host, settle, input };
}

const options = () => document.querySelectorAll('[role="option"]').length;

function press(target: HTMLElement, key: string): void {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

afterEach(() => document.querySelectorAll('[ngpComboboxDropdown]').forEach((d) => d.remove()));
beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));

describe('read-only combobox fields', () => {
  for (const picker of pickers) {
    it(`${picker} stays closed on opening keys and stays focusable`, async () => {
      const { app, settle, input } = render();
      await settle();
      const field = input(picker);
      field.focus();
      expect(document.activeElement).toBe(field);
      for (const key of ['ArrowDown', 'ArrowUp', 'Backspace', 'a']) {
        press(field, key);
        await settle();
      }
      expect(field.getAttribute('aria-expanded')).toBe('false');
      expect(field.readOnly).toBe(true);
      expect(field.disabled).toBe(false);
      expect(field.getAttribute('aria-readonly')).toBe('true');
      expect(options()).toBe(0);
      expect(app.opens).toEqual([]);
      expect(app.queries).toEqual([]);
      expect([app.one(), app.many(), app.city(), app.tags()]).toEqual([
        'apple',
        ['pear'],
        'Bern',
        ['red'],
      ]);
    });
  }

  for (const picker of ['ruby-combobox', 'ruby-multi-select']) {
    it(`${picker} ignores the chevron button`, async () => {
      const { app, host, settle, input } = render();
      await settle();
      host.querySelector<HTMLButtonElement>(`${picker} [ngpComboboxButton]`)!.click();
      await settle();
      expect(input(picker).getAttribute('aria-expanded')).toBe('false');
      expect(app.opens).toEqual([]);
    });
  }

  for (const picker of pickers) {
    it(`${picker} opens while editable and closes when read-only turns on`, async () => {
      const { app, settle, input } = render();
      app.locked.set(false);
      await settle();
      const field = input(picker);
      field.focus();
      press(field, 'ArrowDown');
      await settle();
      expect(field.getAttribute('aria-expanded')).toBe('true');
      app.locked.set(true);
      await settle();
      expect(field.getAttribute('aria-expanded')).toBe('false');
      expect([app.one(), app.many(), app.city(), app.tags()]).toEqual([
        'apple',
        ['pear'],
        'Bern',
        ['red'],
      ]);
    });
  }
});
