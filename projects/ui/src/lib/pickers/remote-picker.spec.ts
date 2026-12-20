import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RubyCombobox } from './combobox';
import { RubyMultiSelect, type RubyMultiSelectLook } from './multi-select';
import { type RubyPickOption } from './option';
import { RubyOptionEmptyTemplate } from './option-list';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';

// setSpeed stores the pick and writes data-speed; specs share one window, so put both back.
afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

interface Person {
  readonly email: string;
}

const PEOPLE: Array<RubyPickOption<Person | null>> = [
  { value: { email: 'ada@example.com' }, label: 'Ada' },
  { value: { email: 'mo@example.com' }, label: 'Mo' },
];

// Throws on a nullish value, so a reset that reaches it fails the test.
function byEmail(a?: Person | null, b?: Person | null): boolean {
  if (a == null || b == null) {
    throw new TypeError('compareWith got a nullish value');
  }
  return a.email === b.email;
}

/** A server search: each query swaps in fresh results, and an empty query clears them at once. */
@Component({
  imports: [RubyCombobox, RubyMultiSelect, RubyOptionEmptyTemplate],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-combobox
      aria-label="Reviewer"
      [options]="options()"
      [filter]="false"
      [compareWith]="byEmail"
      [(value)]="reviewer"
      (queryChange)="search($event)"
    />
    <ruby-multi-select
      aria-label="Watchers"
      [options]="options()"
      [filter]="false"
      [look]="look()"
      [compareWith]="byEmail"
      [(value)]="watchers"
      (queryChange)="search($event)"
    >
      <ng-template
        rubyOptionEmpty
        let-query
      >
        <span class="watcher-empty">No watcher for {{ query }}</span>
      </ng-template>
    </ruby-multi-select>
  `,
})
class Host {
  readonly byEmail = byEmail;
  readonly options = signal<ReadonlyArray<RubyPickOption<Person | null>>>(PEOPLE);
  readonly look = signal<RubyMultiSelectLook>('chips');
  readonly reviewer = signal<Person | null | undefined>(undefined);
  readonly watchers = signal<Array<Person | null>>([]);

  search(query: string): void {
    const q = query.toLowerCase();
    this.options.set(
      q === ''
        ? []
        : PEOPLE.filter((o) => o.label.toLowerCase().includes(q)).map((o) => ({
            ...o,
            value: o.value && { ...o.value },
          })),
    );
  }
}

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const settle = () => fixture.whenStable().then(() => fixture.detectChanges());
  const input = (picker: string) => host.querySelector<HTMLInputElement>(`${picker} input`)!;
  const chips = () => [...host.querySelectorAll('ruby-chip')].map((c) => c.textContent.trim());
  return { app: fixture.componentInstance, host, settle, input, chips };
}

const rows = () => [...document.querySelectorAll<HTMLElement>('[role="option"]')];

function type(input: HTMLInputElement, text: string): void {
  Object.assign(input, { value: text }).dispatchEvent(new Event('input', { bubbles: true }));
}

describe('Server search pickers', () => {
  beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));

  it('keeps the combobox label when the results clear on the pick', async () => {
    expect.hasAssertions();
    const { app, settle, input } = render();
    const field = input('ruby-combobox');
    field.click();
    type(field, 'mo');
    await vi.waitFor(async () => {
      await settle();
      expect(rows().map((r) => r.textContent.trim())).toEqual(['Mo']);
    });
    rows()[0].click();
    await settle();
    expect(app.reviewer()).toEqual({ email: 'mo@example.com' });
    expect(app.options()).toEqual([]);
    expect(field.value).toBe('Mo');
  });

  it('keeps chip labels when the results clear on the pick', async () => {
    expect.hasAssertions();
    const { app, settle, input, chips } = render();
    const field = input('ruby-multi-select');
    field.click();
    type(field, 'ad');
    await vi.waitFor(async () => {
      await settle();
      expect(rows().map((r) => r.textContent.trim())).toEqual(['Ada']);
    });
    rows()[0].click();
    await settle();
    expect(app.options()).toEqual([]);
    expect(chips()).toEqual(['Ada']);
  });

  it('remembers labels picked in count mode', async () => {
    expect.hasAssertions();
    const { app, host, settle, input, chips } = render();
    app.look.set('count');
    await settle();
    const field = input('ruby-multi-select');
    field.click();
    type(field, 'mo');
    await vi.waitFor(async () => {
      await settle();
      expect(rows()).toHaveLength(1);
    });
    rows()[0].click();
    await settle();
    expect(app.options()).toEqual([]);
    expect(host.querySelector('.ruby-multi-count')).not.toBeNull();

    app.look.set('chips');
    await settle();
    expect(chips()).toEqual(['Mo']);
  });

  it('passes an unmatched multi-select query to the empty template', async () => {
    expect.hasAssertions();
    const { settle, input } = render();
    const field = input('ruby-multi-select');
    field.click();
    type(field, 'qqq');
    await vi.waitFor(async () => {
      await settle();
      expect(document.querySelector('.watcher-empty')?.textContent).toBe('No watcher for qqq');
    });
  });

  it('treats a null combobox value as empty without calling compareWith', async () => {
    expect.hasAssertions();
    const { app, settle, input } = render();
    app.reviewer.set(PEOPLE[0].value);
    await settle();
    expect(input('ruby-combobox').value).toBe('Ada');

    app.reviewer.set(null);
    await settle();
    expect(input('ruby-combobox').value).toBe('');
    input('ruby-combobox').click();
    await vi.waitFor(async () => {
      await settle();
      expect(rows()).toHaveLength(2);
    });
    expect(rows().some((r) => r.getAttribute('aria-selected') === 'true')).toBe(false);
  });
});
