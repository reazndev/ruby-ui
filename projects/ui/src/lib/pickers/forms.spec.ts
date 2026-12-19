import { ChangeDetectionStrategy, Component, LOCALE_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RubyCombobox } from './combobox';
import { RubyDatePicker } from './date-picker';
import { RubyDateRangePicker } from './date-range-picker';
import { RubyMultiSelect } from './multi-select';
import { type RubyPickOption } from './option';
import { RubySelect } from './select';
import { RubyTimeField } from './time-field';
import { fixtureHost } from '../../fixture-host';
import { RubyTagInput } from '../extras/tag-input';
import { RubyNumberField } from '../fields/number-field';
import { RubyMotion } from '../foundations/motion/motion';

// setSpeed stores the pick and writes data-speed; specs share one window, so put both back.
afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

const STATUSES: Array<RubyPickOption<string>> = [
  { value: 'todo', label: 'Todo' },
  { value: 'doing', label: 'In progress' },
  { value: 'done', label: 'Done' },
];

function render<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  fixture.detectChanges();
  return { fixture, host: fixtureHost(fixture), cmp: fixture.componentInstance };
}

const text = (el: Element | null) => el?.textContent.trim();

describe('Picker forms', () => {
  // jsdom has no Web Animations; at Instant nothing animates.
  beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));

  describe('reactive forms', () => {
    reactiveForms();
  });

  describe('editing before blur', () => {
    editingBeforeBlur();
  });

  describe('signal forms', () => {
    signalForms();
  });
});

describe('Mobile date pickers', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ['date', 'Due date'],
    ['range', 'Trip dates'],
  ])('opens a named %s drawer and closes it on preset selection', async (kind, label) => {
    expect.hasAssertions();
    vi.stubGlobal('matchMedia', (media: string) =>
      Object.assign(new EventTarget(), { matches: media === '(max-width: 560px)', media }),
    );
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture =
      kind === 'date'
        ? TestBed.createComponent(RubyDatePicker)
        : TestBed.createComponent(RubyDateRangePicker);
    fixture.componentRef.setInput('aria-label', label);
    fixture.detectChanges();
    const trigger = fixtureHost(fixture).querySelector('button')!;
    trigger.click();
    fixture.detectChanges();
    const dialog = document.querySelector('ruby-drawer [role="dialog"]');
    expect(dialog?.getAttribute('aria-label')).toBe(label);
    expect(dialog?.querySelector('.ruby-cal-day[autofocus]')).toBeTruthy();
    dialog?.querySelector<HTMLButtonElement>('.ruby-date-presets button')?.click();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
    });
  });
});

describe('Picker input behavior', () => {
  it.each([
    ['de-DE', '2,5', 2.5],
    ['en-US', '1,234.50', 1234.5],
    ['de-DE', '1.234,50', 1234.5],
    ['en-US', '1,234', 1234],
    ['de-DE', '1,234', 1.234],
  ] as const)('forwards the number field id and parses %s input %s', (locale, data, expected) => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: locale }] });
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(RubyNumberField);
    fixture.componentRef.setInput('id', 'total');
    fixture.componentRef.setInput('step', 0.001);
    fixture.detectChanges();
    const host: HTMLElement = fixtureHost(fixture);
    const input = host.querySelector<HTMLInputElement>('#total')!;
    expect(host.id).toBe('');
    fixture.componentInstance.focus();
    expect(document.activeElement).toBe(input);
    input.dispatchEvent(
      new InputEvent('beforeinput', {
        bubbles: true,
        cancelable: true,
        inputType: 'insertFromPaste',
        data,
      }),
    );
    expect(Number(input.value)).toBe(expected);
    input.blur();
    expect(fixture.componentInstance.value()).toBe(expected);
  });

  it('compares refreshed options by key and reports the combobox query', () => {
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(RubyCombobox);
    const changes: string[] = [];
    fixture.componentInstance.queryChange.subscribe((q) => changes.push(q));
    fixture.componentRef.setInput('id', 'owner');
    fixture.componentRef.setInput('value', { id: 2 });
    fixture.componentRef.setInput('options', [{ label: 'Ada', value: { id: 2 } }]);
    fixture.componentRef.setInput(
      'compareWith',
      (a?: { id: number }, b?: { id: number }) => a?.id === b?.id,
    );
    fixture.componentRef.setInput('filter', false);
    fixture.detectChanges();
    const input = fixtureHost(fixture).querySelector<HTMLInputElement>('#owner')!;
    expect(input.value).toBe('Ada');
    fixture.componentInstance.focus();
    expect(document.activeElement).toBe(input);
    input.value = 'admin';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(changes).toEqual(['admin']);
  });

  it('applies date restrictions to typed segments', () => {
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(RubyDatePicker);
    fixture.componentRef.setInput('look', 'segments');
    fixture.componentRef.setInput('date', new Date(2027, 0, 2));
    fixture.componentRef.setInput('min', new Date(2027, 0, 2));
    fixture.componentRef.setInput('max', new Date(2027, 0, 4));
    fixture.componentRef.setInput('dateDisabled', (d: Date) => d.getDate() === 3);
    fixture.detectChanges();
    const day = fixtureHost(fixture).querySelector<HTMLElement>('[aria-label="Day"]')!;
    const move = (key: string) => {
      day.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      fixture.detectChanges();
      return fixture.componentInstance.date()?.getDate();
    };
    expect(move('ArrowDown')).toBeUndefined();
    expect(move('ArrowUp')).toBe(2);
    expect(move('ArrowUp')).toBeUndefined();
    expect(move('ArrowUp')).toBe(4);
    expect(move('ArrowUp')).toBeUndefined();
  });
});

function reactiveForms() {
  @Component({
    imports: [ReactiveFormsModule, RubySelect, RubyCombobox, RubyMultiSelect, RubyTagInput],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
      <ruby-select
        [options]="statuses"
        [formControl]="status"
        aria-label="Status"
      />
      <ruby-combobox
        [options]="statuses"
        [formControl]="owner"
        aria-label="Owner"
      />
      <ruby-multi-select
        [options]="statuses"
        [formControl]="labels"
        aria-label="Labels"
      />
      <ruby-tag-input
        [formControl]="tags"
        aria-label="Tags"
      />
    `,
  })
  class Host {
    readonly statuses = STATUSES;
    readonly status = new FormControl<string | null>('doing');
    readonly owner = new FormControl<string | null>('done');
    readonly labels = new FormControl<string[]>(['todo', 'done'], { nonNullable: true });
    readonly tags = new FormControl<string[]>(['design'], { nonNullable: true });
  }

  it('shows the form value', () => {
    const { host } = render(Host);
    expect(text(host.querySelector('ruby-select .ruby-select-value'))).toBe('In progress');
    expect(host.querySelector<HTMLInputElement>('ruby-combobox input')!.value).toBe('Done');
    expect([...host.querySelectorAll('ruby-multi-select ruby-chip')].map(text)).toEqual([
      'Todo',
      'Done',
    ]);
    expect([...host.querySelectorAll('ruby-tag-input ruby-chip')].map(text)).toEqual(['design']);
  });

  it('writes later form values and treats null as empty', () => {
    const { fixture, host, cmp } = render(Host);
    cmp.status.setValue('done');
    cmp.owner.setValue(null);
    fixture.detectChanges();
    expect(text(host.querySelector('ruby-select .ruby-select-value'))).toBe('Done');
    expect(host.querySelector<HTMLInputElement>('ruby-combobox input')!.value).toBe('');
  });

  it('reports a user pick to the form', () => {
    const { fixture, host, cmp } = render(Host);
    // Type-ahead on a closed select picks the match, like a native select.
    host
      .querySelector('ruby-select')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 't', bubbles: true }));
    fixture.detectChanges();
    expect(cmp.status.value).toBe('todo');
    expect(cmp.status.dirty).toBe(true);
  });

  it('reports a removed chip to the form', () => {
    const { fixture, host, cmp } = render(Host);
    host
      .querySelector('ruby-multi-select input')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
    fixture.detectChanges();
    expect(cmp.labels.value).toEqual(['todo']);
  });

  it('marks the control touched when focus leaves it', () => {
    const { host, cmp } = render(Host);
    host
      .querySelector('ruby-combobox')!
      .dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    expect(cmp.owner.touched).toBe(true);
  });

  it('follows the form when it disables the control', () => {
    const { fixture, host, cmp } = render(Host);
    cmp.status.disable();
    cmp.owner.disable();
    fixture.detectChanges();
    expect(host.querySelector('ruby-select')!.hasAttribute('data-disabled')).toBe(true);
    expect(host.querySelector<HTMLInputElement>('ruby-combobox input')!.disabled).toBe(true);
  });
}

function editingBeforeBlur() {
  @Component({
    imports: [ReactiveFormsModule, RubyNumberField, RubyDatePicker, RubyTimeField],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
      <ruby-number-field [formControl]="days" />
      <ruby-date-picker
        look="segments"
        aria-label="Start date"
        [formControl]="date"
      />
      <ruby-time-field [formControl]="time" />
    `,
  })
  class Editor {
    readonly days = new FormControl(7);
    readonly date = new FormControl(new Date(2028, 1, 29));
    readonly time = new FormControl('18:00', { updateOn: 'blur' });
  }

  function edit() {
    const { host, fixture, cmp } = render(Editor);
    const segment = (name: string) =>
      host.querySelector<HTMLElement>(`[role="spinbutton"][aria-label="${name}"]`)!;
    const press = (el: HTMLElement, key: string) => {
      el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      fixture.detectChanges();
    };
    return { host, fixture, cmp, segment, press };
  }

  it.each([
    ['ArrowUp', 13],
    ['ArrowDown', 11],
    ['PageUp', 22],
  ] as const)('steps typed text with %s', (key, expected) => {
    const { host, cmp, press } = edit();
    const input = host.querySelector('input')!;
    input.focus();
    input.value = '12';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    press(input, key);
    expect(cmp.days.value).toBe(expected);
  });

  it('clears partial dates and times even after the form value became empty', () => {
    expect.hasAssertions();
    const { fixture, cmp, segment, press } = edit();
    for (const name of ['Year', 'Minutes']) {
      segment(name).focus();
      press(segment(name), 'Backspace');
      segment(name).blur();
    }
    expect(cmp.date.value).toBeUndefined();
    expect(cmp.time.value).toBeNull();
    cmp.date.reset();
    cmp.time.reset();
    fixture.detectChanges();
    for (const name of ['Month', 'Day', 'Year', 'Hours', 'Minutes']) {
      expect(segment(name).hasAttribute('data-empty')).toBe(true);
    }
  });

  it('commits on leaving the time field, including after a direct click on Minutes', () => {
    const { cmp, segment, press } = edit();
    segment('Hours').focus();
    press(segment('Hours'), 'ArrowUp');
    segment('Minutes').click();
    expect(document.activeElement).toBe(segment('Minutes'));
    expect(cmp.time.touched).toBe(false);
    expect(cmp.time.value).toBe('18:00');
    press(segment('Minutes'), 'ArrowUp');
    segment('Minutes').blur();
    expect(cmp.time.value).toBe('19:01');
  });
}

function signalForms() {
  @Component({
    imports: [FormField, RubySelect, RubyMultiSelect],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
      <ruby-select
        [options]="statuses"
        [formField]="issue.status"
        aria-label="Status"
      />
      <ruby-multi-select
        [options]="statuses"
        [formField]="issue.labels"
        aria-label="Labels"
      />
    `,
  })
  class Host {
    readonly statuses = STATUSES;
    readonly model = signal({ status: 'todo', labels: ['doing'] });
    readonly issue = form(this.model);
  }

  it('binds the value both ways', () => {
    const { fixture, host, cmp } = render(Host);
    expect(text(host.querySelector('ruby-select .ruby-select-value'))).toBe('Todo');
    expect([...host.querySelectorAll('ruby-multi-select ruby-chip')].map(text)).toEqual([
      'In progress',
    ]);

    host
      .querySelector('ruby-select')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'i', bubbles: true }));
    fixture.detectChanges();
    expect(cmp.model().status).toBe('doing');

    cmp.model.update((m) => ({ ...m, labels: [] }));
    fixture.detectChanges();
    expect(host.querySelectorAll('ruby-multi-select ruby-chip').length).toBe(0);
  });

  it('marks the field touched when focus leaves it', () => {
    const { host, cmp } = render(Host);
    host.querySelector('ruby-select')!.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    expect(cmp.issue.status().touched()).toBe(true);
  });
}
