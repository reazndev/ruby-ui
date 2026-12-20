import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RubyAutocomplete } from './autocomplete';
import { RubyCombobox } from './combobox';
import { RubyMultiSelect } from './multi-select';
import { type RubyPickOption } from './option';
import { RubySelect, RubySelectValueTemplate } from './select';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';

afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

interface Person {
  readonly id: number;
}

const ada: RubyPickOption<Person> = { value: { id: 1 }, label: 'Ada' };
const mo: RubyPickOption<Person> = { value: { id: 2 }, label: 'Mo' };
const zoe: RubyPickOption<Person> = { value: { id: 3 }, label: 'Zoë' };
const ivy: RubyPickOption<Person> = { value: { id: 4 }, label: 'Ivy' };
const byId = (a?: Person, b?: Person) => a?.id === b?.id;

@Component({
  imports: [RubySelect, RubyCombobox, RubyMultiSelect, RubyAutocomplete, RubySelectValueTemplate],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-select
      aria-label="Owner"
      clearable
      [readonly]="locked()"
      [options]="options()"
      [selectedOption]="saved()"
      [compareWith]="byId"
      [(value)]="owner"
      (scrollEnd)="pages = pages + 1"
    />
    <ruby-combobox
      aria-label="Reviewer"
      clearable
      [readonly]="locked()"
      [options]="options()"
      [selectedOption]="saved()"
      [compareWith]="byId"
      [createLabel]="createLabel()"
      [(value)]="reviewer"
      [(open)]="comboOpen"
      (create)="created.push($event)"
    />
    <ruby-multi-select
      aria-label="Watchers"
      clearable
      [options]="options()"
      [selectedOptions]="savedMany()"
      [compareWith]="byId"
      [maxChips]="maxChips()"
      [maxSelected]="max()"
      [(value)]="watchers"
      [(open)]="multiOpen"
    >
      @if (customChips()) {
        <ng-template
          [rubySelectValue]="options()"
          let-person
        >
          <b class="custom-chip">{{ person.label }} #{{ person.value.id }}</b>
        </ng-template>
      }
    </ruby-multi-select>
    <ruby-autocomplete
      aria-label="City"
      [options]="cities()"
      [(open)]="autoOpen"
    />
  `,
})
class Host {
  readonly byId = byId;
  readonly options = signal<ReadonlyArray<RubyPickOption<Person>>>([ada, mo, zoe, ivy]);
  readonly saved = signal<RubyPickOption<Person> | null>(null);
  readonly savedMany = signal<ReadonlyArray<RubyPickOption<Person>>>([]);
  readonly owner = signal<Person | undefined>(undefined);
  readonly reviewer = signal<Person | undefined>(undefined);
  readonly watchers = signal<Person[]>([]);
  readonly createLabel = signal<string | null>(null);
  readonly maxChips = signal<number | null>(null);
  readonly max = signal<number | null>(null);
  readonly customChips = signal(false);
  readonly locked = signal(false);
  readonly cities = signal<string[]>(['Bern', 'Basel']);
  readonly comboOpen = signal(false);
  readonly multiOpen = signal(false);
  readonly autoOpen = signal(false);
  readonly created: string[] = [];
  pages = 0;
}

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const settle = async () => {
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const el = <E extends Element = HTMLElement>(selector: string) =>
    host.querySelector<E>(selector) ?? undefined;
  const input = (picker: string) => host.querySelector<HTMLInputElement>(`${picker} input`)!;
  const chips = () =>
    [...host.querySelectorAll('ruby-multi-select ruby-chip')].map((c) => c.textContent.trim());
  return { app: fixture.componentInstance, host, settle, el, input, chips };
}

const rows = () => [...document.querySelectorAll<HTMLElement>('[role="option"]')];
const rowText = () => rows().map((r) => r.textContent.trim());

function type(input: HTMLInputElement, text: string): void {
  Object.assign(input, { value: text }).dispatchEvent(new Event('input', { bubbles: true }));
}

beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));

describe('selectedOption', () => {
  it('labels a saved value that options do not hold, matched with compareWith', async () => {
    const { app, settle, el, input } = render();
    app.options.set([]);
    app.saved.set({ value: { id: 9 }, label: 'Saved person' });
    app.owner.set({ id: 9 });
    app.reviewer.set({ id: 9 });
    await settle();
    expect(el('ruby-select .ruby-select-value')?.textContent.trim()).toBe('Saved person');
    expect(input('ruby-combobox').value).toBe('Saved person');
  });

  it('prefers a fresh option over the saved one', async () => {
    const { app, settle, input } = render();
    app.saved.set({ value: { id: 1 }, label: 'Old name' });
    app.reviewer.set({ id: 1 });
    await settle();
    expect(input('ruby-combobox').value).toBe('Ada');
  });

  it('labels saved chips and keeps the picked order', async () => {
    const { app, settle, chips } = render();
    app.options.set([mo]);
    app.savedMany.set([{ value: { id: 7 }, label: 'Kai' }]);
    app.watchers.set([{ id: 7 }, { id: 2 }]);
    await settle();
    expect(chips()).toEqual(['Kai', 'Mo']);
  });
});

describe('clearable', () => {
  it('clears the select without opening it', async () => {
    const { app, settle, el } = render();
    app.owner.set(mo.value);
    await settle();
    el('ruby-select .ruby-pick-clear')?.click();
    await settle();
    expect(app.owner()).toBeUndefined();
    expect(el('ruby-select')?.hasAttribute('data-ruby-open')).toBe(false);
    expect(el('ruby-select .ruby-pick-clear')?.hasAttribute('data-empty')).toBe(true);
  });

  it('clears the select with Delete on the trigger', async () => {
    const { app, settle, el } = render();
    app.owner.set(mo.value);
    await settle();
    el('ruby-select')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete' }));
    await settle();
    expect(app.owner()).toBeUndefined();
  });

  it('clears the combobox and the multi-select', async () => {
    expect.hasAssertions();
    const { app, settle, el, input, chips } = render();
    app.reviewer.set(ada.value);
    app.watchers.set([ada.value, mo.value]);
    await settle();
    el('ruby-combobox .ruby-pick-clear')?.click();
    el('ruby-multi-select .ruby-pick-clear')?.click();
    await settle();
    expect(app.reviewer()).toBeUndefined();
    expect(input('ruby-combobox').value).toBe('');
    expect(app.watchers()).toEqual([]);
    await vi.waitFor(async () => {
      await settle();
      expect(chips()).toEqual([]);
    });
  });

  it('hides the clear button while nothing is picked', () => {
    const { el } = render();
    const clear = el('ruby-combobox .ruby-pick-clear');
    expect(clear?.hasAttribute('data-empty')).toBe(true);
    expect(clear?.getAttribute('aria-hidden')).toBe('true');
    expect(clear?.getAttribute('tabindex')).toBe('-1');
  });
});

describe('[(open)]', () => {
  it('opens and closes the combobox and reports its own changes', async () => {
    expect.hasAssertions();
    const { app, settle } = render();
    app.comboOpen.set(true);
    await vi.waitFor(async () => {
      await settle();
      expect(rows()).toHaveLength(4);
    });
    app.comboOpen.set(false);
    await vi.waitFor(async () => {
      await settle();
      expect(rows()).toHaveLength(0);
    });
  });

  it('writes the multi-select list state back to the model', async () => {
    expect.hasAssertions();
    const { app, settle, input } = render();
    input('ruby-multi-select').click();
    await vi.waitFor(async () => {
      await settle();
      expect(app.multiOpen()).toBe(true);
    });
  });

  it('sets the autocomplete model back when there is nothing to show', async () => {
    expect.hasAssertions();
    const { app, settle } = render();
    app.cities.set([]);
    app.autoOpen.set(true);
    await vi.waitFor(async () => {
      await settle();
      expect(app.autoOpen()).toBe(false);
    });
  });
});

describe('combobox create', () => {
  it('offers the typed text and emits it without changing the value', async () => {
    expect.hasAssertions();
    const { app, settle, input } = render();
    app.createLabel.set('Create');
    await settle();
    const field = input('ruby-combobox');
    field.click();
    type(field, ' Kai ');
    await vi.waitFor(async () => {
      await settle();
      expect(rowText()).toEqual(['Create "Kai"']);
    });
    rows()[0].click();
    await settle();
    expect(app.created).toEqual(['Kai']);
    expect(app.reviewer()).toBeUndefined();
  });

  it('keeps the picked value and its selected row after a create, then picks for real', async () => {
    expect.hasAssertions();
    const { app, settle, input } = render();
    app.createLabel.set('Create');
    app.reviewer.set(ada.value);
    await settle();
    const field = input('ruby-combobox');
    const selected = () =>
      rows()
        .filter((r) => r.getAttribute('aria-selected') === 'true')
        .map((r) => r.textContent.trim());
    for (const text of ['Kai', 'Kai']) {
      field.click();
      type(field, text);
      await vi.waitFor(async () => {
        await settle();
        expect(rowText()).toEqual(['Create "Kai"']);
      });
      rows()[0].click();
      await vi.waitFor(async () => {
        await settle();
        expect(rows()).toHaveLength(0);
      });
    }
    expect(app.created).toEqual(['Kai', 'Kai']);
    expect(app.reviewer()).toBe(ada.value);
    expect(field.value).toBe('Ada');
    field.click();
    await vi.waitFor(async () => {
      await settle();
      expect(selected()).toEqual(['Ada']);
    });
    rows()[1].click();
    await settle();
    expect(app.reviewer()).toBe(mo.value);
  });

  it('hides the create row when an option has that label', async () => {
    expect.hasAssertions();
    const { app, settle, input } = render();
    app.createLabel.set('Create');
    await settle();
    const field = input('ruby-combobox');
    field.click();
    type(field, 'zoë');
    await vi.waitFor(async () => {
      await settle();
      expect(rowText()).toEqual(['Zoë']);
    });
  });
});

describe('multi-select limits', () => {
  it('folds chips past maxChips into one count chip', async () => {
    const { app, settle, chips } = render();
    app.maxChips.set(2);
    app.watchers.set([ada.value, mo.value, zoe.value, ivy.value]);
    await settle();
    expect(chips()).toEqual(['Ada', 'Mo', '2 more']);
  });

  it('removes a hidden value with Backspace', async () => {
    const { app, settle, input } = render();
    app.maxChips.set(1);
    app.watchers.set([ada.value, mo.value]);
    await settle();
    input('ruby-multi-select').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }),
    );
    await settle();
    expect(app.watchers()).toEqual([ada.value]);
  });

  it('disables the other options at max', async () => {
    expect.hasAssertions();
    const { app, settle, input } = render();
    app.max.set(2);
    app.watchers.set([ada.value, mo.value]);
    await settle();
    input('ruby-multi-select').click();
    await vi.waitFor(async () => {
      await settle();
      expect(rows()).toHaveLength(4);
    });
    expect(rows().map((r) => r.hasAttribute('data-disabled'))).toEqual([false, false, true, true]);
  });

  it('renders chips with the rubySelectValue template', async () => {
    const { app, settle, el } = render();
    app.customChips.set(true);
    app.watchers.set([mo.value]);
    await settle();
    expect(el('ruby-multi-select .custom-chip')?.textContent).toBe('Mo #2');
    expect(el('ruby-multi-select .ruby-chip-x')?.getAttribute('aria-label')).toContain('Mo');
  });
});

describe('scrollEnd', () => {
  it('reports the end once per arrival', async () => {
    expect.hasAssertions();
    const { app, settle, el } = render();
    el('ruby-select')?.click();
    await vi.waitFor(async () => {
      await settle();
      expect(rows()).toHaveLength(4);
    });
    const viewport = document.querySelector('.ruby-option-list .ruby-scroll-viewport')!;
    viewport.dispatchEvent(new Event('scroll'));
    viewport.dispatchEvent(new Event('scroll'));
    expect(app.pages).toBe(1);
  });
});

describe('readonly', () => {
  it('keeps the select closed and its value', async () => {
    const { app, settle, el } = render();
    app.owner.set(mo.value);
    app.locked.set(true);
    await settle();
    const select = el('ruby-select');
    select?.click();
    select?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete' }));
    await settle();
    expect(app.owner()).toEqual(mo.value);
    expect(select?.hasAttribute('data-ruby-open')).toBe(false);
    expect(select?.getAttribute('aria-readonly')).toBe('true');
    expect(el('ruby-select .ruby-pick-clear')).toBeUndefined();
  });

  it('keeps the select closed on clicks and opening keys, and focusable', async () => {
    expect.hasAssertions();
    const { app, settle, el } = render();
    app.owner.set(mo.value);
    app.locked.set(true);
    await settle();
    const select = el('ruby-select')!;
    const closed = async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
      await settle();
      expect(select.hasAttribute('data-ruby-open')).toBe(false);
      expect(select.getAttribute('aria-expanded')).toBe('false');
      expect(rows()).toHaveLength(0);
    };
    select.querySelector<HTMLElement>('.ruby-select-value')!.click();
    await closed();
    for (const key of ['ArrowDown', 'ArrowUp', 'Enter', ' ', 'M']) {
      select.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      await closed();
    }
    expect(app.owner()).toEqual(mo.value);
    expect(select.tabIndex).toBe(0);
    expect(select.hasAttribute('aria-disabled')).toBe(false);
  });

  it('closes an open select when it turns read only, then opens again once editable', async () => {
    expect.hasAssertions();
    const { app, settle, el } = render();
    const select = el('ruby-select')!;
    select.click();
    await vi.waitFor(async () => {
      await settle();
      expect(rows()).toHaveLength(4);
    });
    app.locked.set(true);
    await vi.waitFor(async () => {
      await settle();
      expect(rows()).toHaveLength(0);
    });
    expect(select.hasAttribute('data-ruby-open')).toBe(false);
    app.locked.set(false);
    await settle();
    select.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await vi.waitFor(async () => {
      await settle();
      expect(rows()).toHaveLength(4);
    });
  });

  it('takes a programmatic value while read only', async () => {
    const { app, settle, el } = render();
    app.locked.set(true);
    app.owner.set(zoe.value);
    await settle();
    expect(el('ruby-select .ruby-select-value')?.textContent.trim()).toBe('Zoë');
  });

  it('keeps the combobox list closed and marks its input', async () => {
    const { app, settle, el, input } = render();
    app.reviewer.set(ada.value);
    app.locked.set(true);
    await settle();
    const field = input('ruby-combobox');
    field.click();
    await settle();
    expect(rows()).toHaveLength(0);
    expect(field.readOnly).toBe(true);
    expect(field.getAttribute('aria-readonly')).toBe('true');
    expect(el('ruby-combobox')?.hasAttribute('aria-readonly')).toBe(false);
    expect(el('ruby-combobox .ruby-pick-clear')).toBeUndefined();
  });
});
