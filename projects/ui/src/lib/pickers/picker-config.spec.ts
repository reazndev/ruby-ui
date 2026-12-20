import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RubyAutocomplete } from './autocomplete';
import { RubyCombobox } from './combobox';
import { RubyMultiSelect } from './multi-select';
import { type RubyPickOption } from './option';
import {
  RubyOptionEmptyTemplate,
  RubyOptionGroupTemplate,
  RubyOptionTemplate,
} from './option-list';
import { RubySelect, RubySelectValueTemplate } from './select';
import { fixtureHost } from '../../fixture-host';
import { provideRubyDefaults } from '../foundations/config/defaults';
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

const PEOPLE: Array<RubyPickOption<Person>> = [
  { value: { email: 'ada@example.com' }, label: 'Ada', group: 'Design' },
  { value: { email: 'deniz@example.com' }, label: 'Deniz Wiker', group: 'Design' },
  { value: { email: 'mo@example.com' }, label: 'Mo', group: 'Support' },
];

@Component({
  imports: [
    RubySelect,
    RubyCombobox,
    RubySelectValueTemplate,
    RubyOptionTemplate,
    RubyOptionEmptyTemplate,
    RubyOptionGroupTemplate,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-select
      search
      aria-label="Owner"
      [options]="options()"
      [filter]="filter()"
      [emptyText]="emptyText()"
      [(value)]="owner"
      (queryChange)="queries.push($event)"
    >
      <ng-template
        [rubySelectValue]="options()"
        let-person
      >
        <b class="picked">{{ person.value.email }}</b>
      </ng-template>
      <ng-template
        [rubyOption]="options()"
        let-person
        let-picked="selected"
      >
        <span class="row">{{ person.value.email }}{{ picked ? ' (picked)' : '' }}</span>
      </ng-template>
      @if (customEmpty()) {
        <ng-template
          rubyOptionEmpty
          let-query
        >
          <span class="empty">Nobody called {{ query }}</span>
        </ng-template>
      }
      <ng-template
        rubyOptionGroup
        let-name
      >
        <span class="group">Team {{ name }}</span>
      </ng-template>
    </ruby-select>

    <ruby-combobox
      id="combo"
      aria-label="Reviewer"
      [options]="options()"
    >
      <ng-template
        rubyOptionEmpty
        let-query
      >
        <span class="combo-empty">No reviewer for {{ query }}</span>
      </ng-template>
      <ng-template
        rubyOptionGroup
        let-name
      >
        <span class="combo-group">{{ name }} team</span>
      </ng-template>
    </ruby-combobox>
  `,
})
class Host {
  readonly options = signal(PEOPLE);
  readonly filter = signal(true);
  readonly emptyText = signal<string | null>(null);
  readonly customEmpty = signal(false);
  readonly owner = signal<Person | undefined>(undefined);
  readonly queries: string[] = [];
}

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const select = fixture.debugElement
    .query(By.directive(RubySelect))
    .injector.get(RubySelect<Person>);
  const settle = () => fixture.whenStable().then(() => fixture.detectChanges());
  return { fixture, host, select, settle };
}

const searchInput = () =>
  document.querySelector<HTMLInputElement>('[ngpselectdropdown] input') ??
  document.querySelector<HTMLInputElement>('.ruby-pick-search input');
const rowTexts = () =>
  [...document.querySelectorAll('.ruby-pick-search ~ ruby-option-list [role="option"]')].map(
    (row) => row.textContent.trim(),
  );

function type(input: HTMLInputElement, text: string): void {
  Object.assign(input, { value: text }).dispatchEvent(new Event('input', { bubbles: true }));
}

describe('Select search', () => {
  beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));

  it('opens on a typed letter, reports each query and clears it on close', async () => {
    expect.hasAssertions();
    const { fixture, host, select, settle } = render();
    host
      .querySelector('ruby-select')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'd', bubbles: true }));
    await vi.waitFor(async () => {
      await settle();
      expect(searchInput()?.value).toBe('d');
    });
    type(searchInput()!, 'den');
    type(searchInput()!, '');
    expect(fixture.componentInstance.queries).toEqual(['d', 'den', '']);

    type(searchInput()!, 'mo');
    select.open.set(false);
    await vi.waitFor(async () => {
      await settle();
      expect(fixture.componentInstance.queries.at(-1)).toBe('');
    });
    expect(fixture.componentInstance.queries).toEqual(['d', 'den', '', 'mo', '']);
  });

  it('keeps the order of remote results when filter is off', async () => {
    expect.hasAssertions();
    const { fixture, select, settle } = render();
    fixture.componentInstance.filter.set(false);
    select.open.set(true);
    await vi.waitFor(async () => {
      await settle();
      expect(searchInput()).toBeTruthy();
    });
    type(searchInput()!, 'qqq');
    // The server answers in its own order, unrelated to the local ranking.
    fixture.componentInstance.options.set([PEOPLE[2], PEOPLE[0]]);
    await settle();
    expect(rowTexts()).toEqual(['mo@example.com', 'ada@example.com']);
  });

  it('shows the empty text, then the empty template with the query', async () => {
    expect.hasAssertions();
    const { fixture, select, settle } = render();
    fixture.componentInstance.emptyText.set('Nobody here');
    select.open.set(true);
    await vi.waitFor(async () => {
      await settle();
      expect(searchInput()).toBeTruthy();
    });
    type(searchInput()!, 'qqq');
    await settle();
    expect(document.querySelector('ruby-option-empty')?.textContent.trim()).toBe('Nobody here');

    fixture.componentInstance.customEmpty.set(true);
    await settle();
    expect(document.querySelector('ruby-option-empty .empty')?.textContent).toBe(
      'Nobody called qqq',
    );
  });
});

describe('Picker templates', () => {
  beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));

  it('renders the picked value, rows and group headings from typed templates', async () => {
    expect.hasAssertions();
    const { fixture, host, select, settle } = render();
    fixture.componentInstance.owner.set(PEOPLE[1].value);
    await settle();
    expect(host.querySelector('ruby-select .picked')?.textContent).toBe('deniz@example.com');

    select.open.set(true);
    await vi.waitFor(async () => {
      await settle();
      expect(rowTexts()).toHaveLength(3);
    });
    expect(rowTexts()[1]).toBe('deniz@example.com (picked)');
    const groups = [...document.querySelectorAll('ruby-option-group')];
    expect(groups.map((g) => g.textContent.trim())).toEqual(['Team Design', 'Team Support']);
    expect(groups.every((g) => g.getAttribute('aria-hidden') === 'true')).toBe(true);
    // Options still name their group for screen readers.
    expect(document.querySelector('[role="option"]')?.getAttribute('aria-label')).toBe(
      'Design, Ada',
    );
  });

  it('names ungrouped custom rows after their label, and leaves default rows alone', async () => {
    expect.hasAssertions();
    const ungrouped = PEOPLE.map(({ group: _group, ...option }) => option);
    const rowNames = () =>
      [...document.querySelectorAll('[role="option"]')].map((row) =>
        row.getAttribute('aria-label'),
      );

    const { fixture, select, settle } = render();
    fixture.componentInstance.options.set(ungrouped);
    select.open.set(true);
    await vi.waitFor(async () => {
      await settle();
      expect(rowNames()).toEqual(['Ada', 'Deniz Wiker', 'Mo']);
    });
    fixture.destroy();

    const plain = TestBed.createComponent(RubySelect<Person>);
    plain.componentRef.setInput('options', ungrouped);
    plain.componentRef.setInput('open', true);
    await vi.waitFor(async () => {
      await plain.whenStable();
      plain.detectChanges();
      expect(rowNames()).toEqual([null, null, null]);
    });
  });

  it('shares the empty and group templates with the combobox', async () => {
    expect.hasAssertions();
    const { host, settle } = render();
    const input = host.querySelector<HTMLInputElement>('#combo')!;
    input.click();
    await vi.waitFor(async () => {
      await settle();
      expect(document.querySelector('.combo-group')?.textContent).toBe('Design team');
    });
    type(input, 'qqq');
    await settle();
    expect(document.querySelector('.combo-empty')?.textContent).toBe('No reviewer for qqq');
  });
});

describe('Picker app defaults', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRubyDefaults({
          select: { search: true, searchIcon: false, placement: 'top-start' },
          autocomplete: { openOnFocus: false, clearable: false },
          combobox: { placement: 'top' },
          multiSelect: { placement: 'top-end' },
        }),
      ],
    });
    TestBed.inject(RubyMotion).setSpeed(0);
  });

  it('start from the app defaults', () => {
    const select = TestBed.createComponent(RubySelect).componentInstance;
    expect([select.search(), select.searchIcon(), select.placement()]).toEqual([
      true,
      false,
      'top-start',
    ]);
    const auto = TestBed.createComponent(RubyAutocomplete).componentInstance;
    expect([auto.openOnFocus(), auto.clearable()]).toEqual([false, false]);
    expect(TestBed.createComponent(RubyCombobox).componentInstance.placement()).toBe('top');
    expect(TestBed.createComponent(RubyMultiSelect).componentInstance.placement()).toBe('top-end');
  });

  it('let an input on the element win', () => {
    const fixture = TestBed.createComponent(RubySelect);
    fixture.componentRef.setInput('search', false);
    fixture.componentRef.setInput('placement', 'bottom-end');
    expect([fixture.componentInstance.search(), fixture.componentInstance.placement()]).toEqual([
      false,
      'bottom-end',
    ]);
  });
});

const byEmail = (a?: Person, b?: Person): boolean => a?.email === b?.email;
// Fresh objects, as a server returns them: only compareWith matches them to the picked values.
const fromServer = (option: RubyPickOption<Person>, label = option.label) => ({
  ...option,
  value: { ...option.value },
  label,
});

@Component({
  imports: [RubySelect, RubyCombobox, RubyMultiSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-select
      aria-label="Owner"
      [options]="options()"
      [filter]="filter()"
      [loading]="loading()"
      [compareWith]="byEmail"
      [(value)]="owner"
    />
    <ruby-combobox
      aria-label="Reviewer"
      [options]="options()"
      [filter]="filter()"
      [loading]="loading()"
      [compareWith]="byEmail"
      [(value)]="reviewer"
    />
    <ruby-multi-select
      aria-label="Watchers"
      [options]="options()"
      [filter]="filter()"
      [loading]="loading()"
      [compareWith]="byEmail"
      [(value)]="watchers"
    />
  `,
})
class RemoteHost {
  readonly byEmail = byEmail;
  readonly options = signal<ReadonlyArray<RubyPickOption<Person>>>(PEOPLE);
  readonly filter = signal(false);
  readonly loading = signal(false);
  readonly owner = signal<Person | undefined>(undefined);
  readonly reviewer = signal<Person | undefined>(undefined);
  readonly watchers = signal<Person[]>([]);
}

function renderRemote() {
  const fixture = TestBed.createComponent(RemoteHost);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const labels = () => ({
    select: host.querySelector('ruby-select .ruby-select-value')?.textContent.trim(),
    combobox: host.querySelector<HTMLInputElement>('ruby-combobox input')?.value,
    chips: [...host.querySelectorAll('ruby-chip')].map((chip) => chip.textContent.trim()),
  });
  return { app: fixture.componentInstance, labels, settle: () => fixture.detectChanges() };
}

describe('Picker server search labels', () => {
  beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));

  it('keeps picked labels while results swap or load, and lets fresh labels win', () => {
    const { app, labels, settle } = renderRemote();
    app.owner.set(PEOPLE[1].value);
    app.reviewer.set(PEOPLE[0].value);
    app.watchers.set([PEOPLE[0].value, PEOPLE[2].value]);
    settle();

    app.options.set([fromServer(PEOPLE[2])]);
    settle();
    app.loading.set(true);
    app.options.set([]);
    settle();
    expect(labels()).toEqual({ select: 'Deniz Wiker', combobox: 'Ada', chips: ['Ada', 'Mo'] });

    app.loading.set(false);
    app.options.set([fromServer(PEOPLE[0], 'Ada L.'), fromServer(PEOPLE[1], 'Deniz W.')]);
    settle();
    app.options.set([]);
    settle();
    expect(labels()).toEqual({ select: 'Deniz W.', combobox: 'Ada L.', chips: ['Ada L.', 'Mo'] });
  });

  it('forgets a label once its value is cleared or changed', () => {
    const { app, labels, settle } = renderRemote();
    app.owner.set(PEOPLE[1].value);
    app.reviewer.set(PEOPLE[1].value);
    settle();

    app.owner.set(undefined);
    app.reviewer.set(PEOPLE[2].value);
    settle();
    app.options.set([]);
    settle();
    app.owner.set(PEOPLE[1].value);
    settle();
    // Deniz is not in the empty results anymore, and no other value kept the option.
    expect(labels().select).toBe('Select');
    expect(labels().combobox).toBe('Mo');

    app.reviewer.set(PEOPLE[1].value);
    settle();
    expect(labels().combobox).toBe('');
  });

  it('keeps the local filter behaviour: a label leaves with its option', () => {
    const { app, labels, settle } = renderRemote();
    app.filter.set(true);
    app.owner.set(PEOPLE[1].value);
    settle();
    expect(labels().select).toBe('Deniz Wiker');

    app.options.set([PEOPLE[2]]);
    settle();
    expect(labels().select).toBe('Select');
  });
});
