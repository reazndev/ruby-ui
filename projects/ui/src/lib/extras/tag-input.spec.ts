import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RubyTagInput, type RubyTagRejection } from './tag-input';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';
import { type RubyPickOption } from '../pickers/option';
import { RubyOptionTemplate } from '../pickers/option-list';

afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

const isEmail = (v: string) => /^\S+@\S+$/.test(v);

@Component({
  imports: [RubyTagInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label for="to">To</label>
    <ruby-tag-input
      id="to"
      aria-label="Recipients"
      [(value)]="tags"
      [suggestions]="suggestions()"
      [separators]="separators()"
      [transform]="lower"
      [validate]="validate()"
      [max]="max()"
      [addOnBlur]="addOnBlur()"
      [readonly]="readonly()"
      (rejected)="rejections.push($event)"
    />
    <button type="button">Elsewhere</button>
  `,
})
class StringHost {
  readonly tags = signal<string[]>([]);
  readonly suggestions = signal<readonly string[]>([]);
  readonly separators = signal<readonly string[]>([',', ';', '\n', '\t']);
  readonly validate = signal<((v: string) => boolean) | undefined>(undefined);
  readonly max = signal<number | undefined>(undefined);
  readonly addOnBlur = signal(false);
  readonly readonly = signal(false);
  readonly rejections: Array<readonly RubyTagRejection[]> = [];
  readonly lower = (t: string) => t.toLowerCase();
}

interface Person {
  readonly id: number;
  readonly name: string;
}

const PEOPLE: Array<RubyPickOption<Person>> = [
  { value: { id: 1, name: 'Ada' }, label: 'Ada' },
  { value: { id: 2, name: 'Mo' }, label: 'Mo' },
];

@Component({
  imports: [RubyTagInput, RubyOptionTemplate],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-tag-input
      aria-label="People"
      [(value)]="people"
      [suggestions]="options()"
      [filter]="false"
      [loading]="loading()"
      [allowCreate]="false"
      [compareWith]="byId"
      [readonly]="readonly()"
      (queryChange)="search($event)"
      (rejected)="rejections.push($event)"
    >
      <ng-template
        [rubyOption]="options()"
        let-option
      >
        <span class="person-row">{{ option.value.id }}: {{ option.label }}</span>
      </ng-template>
    </ruby-tag-input>
  `,
})
class PeopleHost {
  readonly people = signal<Person[]>([]);
  readonly options = signal<Array<RubyPickOption<Person>>>([]);
  readonly loading = signal(false);
  readonly readonly = signal(false);
  readonly queries: string[] = [];
  readonly rejections: Array<readonly RubyTagRejection[]> = [];
  readonly byId = (a: Person, b: Person) => a.id === b.id;

  search(query: string): void {
    this.queries.push(query);
    const q = query.toLowerCase();
    this.options.set(q === '' ? [] : PEOPLE.filter((o) => o.label.toLowerCase().startsWith(q)));
  }
}

@Component({
  imports: [RubyTagInput, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-tag-input
    aria-label="Tags"
    [formControl]="tags"
    readonly
  />`,
})
class FormHost {
  readonly tags = new FormControl<string[]>(['a'], { nonNullable: true });
}

function render<C>(type: new () => C) {
  const fixture = TestBed.createComponent(type);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const settle = () => fixture.whenStable().then(() => fixture.detectChanges());
  const input = host.querySelector<HTMLInputElement>('ruby-tag-input input')!;
  const chips = () => [...host.querySelectorAll('ruby-chip')].map((c) => c.textContent.trim());
  return { app: fixture.componentInstance, host, settle, input, chips };
}

const rows = () => [...document.querySelectorAll<HTMLElement>('[role="option"]')];

function type(input: HTMLInputElement, text: string): void {
  Object.assign(input, { value: text }).dispatchEvent(new Event('input', { bubbles: true }));
}

function enter(input: HTMLInputElement): void {
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
}

function paste(input: HTMLInputElement, text: string): void {
  const event = new Event('paste', { bubbles: true, cancelable: true });
  Object.assign(event, { clipboardData: { getData: () => text } });
  input.dispatchEvent(event);
}

describe('RubyTagInput', () => {
  beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));

  it('moves the id to the input so a label names it', () => {
    expect.hasAssertions();
    const { host, input } = render(StringHost);
    expect(input.id).toBe('to');
    expect(host.querySelector('ruby-tag-input')!.hasAttribute('id')).toBe(false);
  });

  it('splits on custom separators and transforms each tag', async () => {
    expect.hasAssertions();
    const { app, settle, input } = render(StringHost);
    app.separators.set([' ']);
    await settle();
    type(input, 'Design Motion ');
    await settle();
    expect(app.tags()).toEqual(['design', 'motion']);
    type(input, 'a,b');
    enter(input);
    await settle();
    expect(app.tags()).toEqual(['design', 'motion', 'a,b']);
  });

  it('keeps one rejected entry in the input and reports every rejection', async () => {
    expect.hasAssertions();
    const { app, settle, input } = render(StringHost);
    app.validate.set(isEmail);
    app.tags.set(['ada@x.io']);
    await settle();
    paste(input, 'ADA@x.io, mo@x.io, nope');
    await settle();
    expect(app.tags()).toEqual(['ada@x.io', 'mo@x.io']);
    expect(input.value).toBe('nope');
    expect(app.rejections).toEqual([
      [
        { text: 'ADA@x.io', reason: 'duplicate' },
        { text: 'nope', reason: 'invalid' },
      ],
    ]);
  });

  it('stops at max', async () => {
    expect.hasAssertions();
    const { app, settle, input } = render(StringHost);
    app.max.set(2);
    await settle();
    paste(input, 'a,b,c');
    await settle();
    expect(app.tags()).toEqual(['a', 'b']);
    expect(app.rejections.at(-1)).toEqual([{ text: 'c', reason: 'max' }]);
  });

  it('leaves a suggestion rejected at max unpicked, so a retry reports again', async () => {
    expect.hasAssertions();
    const { app, settle, input } = render(StringHost);
    app.suggestions.set(['alpha', 'beta']);
    app.tags.set(['a']);
    app.max.set(1);
    await settle();
    input.click();
    await vi.waitFor(async () => {
      await settle();
      expect(rows().map((r) => r.textContent.trim())).toEqual(['alpha', 'beta']);
    });
    rows()[0].click();
    await settle();
    expect(rows()[0].getAttribute('aria-selected')).not.toBe('true');
    rows()[0].click();
    await settle();
    expect(app.tags()).toEqual(['a']);
    expect(app.rejections).toEqual([
      [{ text: 'alpha', reason: 'max' }],
      [{ text: 'alpha', reason: 'max' }],
    ]);
    app.max.set(2);
    await settle();
    rows()[0].click();
    await settle();
    expect(app.tags()).toEqual(['a', 'alpha']);
  });

  it('draws its caret in the entry, so a chip that folds or wraps takes it along', () => {
    const { input } = render(StringHost);
    expect(input.parentElement?.className).toBe('ruby-tag-entry');
    expect(input.parentElement?.querySelector('.ruby-caret')).not.toBeNull();
  });

  it('adds the typed text on blur only with addOnBlur', async () => {
    expect.hasAssertions();
    const { app, host, settle, input } = render(StringHost);
    const leave = () =>
      input.dispatchEvent(
        new FocusEvent('focusout', {
          bubbles: true,
          relatedTarget: host.querySelector('button:not([aria-label])'),
        }),
      );
    type(input, 'draft');
    leave();
    await settle();
    expect(app.tags()).toEqual([]);

    app.addOnBlur.set(true);
    await settle();
    leave();
    await settle();
    expect(app.tags()).toEqual(['draft']);
    expect(input.value).toBe('');
  });

  it('removes the last chip on Backspace in an empty input', async () => {
    expect.hasAssertions();
    const { app, settle, input, chips } = render(StringHost);
    app.tags.set(['a', 'b']);
    await settle();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
    await vi.waitFor(async () => {
      await settle();
      expect(app.tags()).toEqual(['a']);
    });
    expect(chips()).toEqual(['a']);
  });

  it('removes one chip per Backspace while earlier ones still play out', async () => {
    expect.hasAssertions();
    const { app, settle, input } = render(StringHost);
    app.tags.set(['a', 'b', 'c']);
    await settle();
    // Two presses in one task: neither removal has reached the value yet.
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
    await vi.waitFor(async () => {
      await settle();
      expect(app.tags()).toEqual(['a']);
    });
  });

  it('searches the server, shows loading and custom rows, and picks typed objects', async () => {
    expect.hasAssertions();
    const { app, settle, input, chips } = render(PeopleHost);
    input.click();
    app.loading.set(true);
    type(input, 'a');
    await settle();
    expect(app.queries).toEqual(['a']);
    app.loading.set(false);
    await vi.waitFor(async () => {
      await settle();
      expect(rows().map((r) => r.textContent.trim())).toEqual(['1: Ada']);
    });
    expect(rows()[0].getAttribute('aria-label')).toBe('Ada');
    rows()[0].click();
    await settle();
    expect(app.people()).toEqual([{ id: 1, name: 'Ada' }]);
    expect(app.options()).toEqual([]);
    expect(chips()).toEqual(['Ada']);
  });

  it('rejects unknown text when new tags are off', async () => {
    expect.hasAssertions();
    const { app, settle, input } = render(PeopleHost);
    type(input, 'zed');
    await settle();
    enter(input);
    await settle();
    expect(app.people()).toEqual([]);
    expect(input.value).toBe('zed');
    expect(app.rejections).toEqual([[{ text: 'zed', reason: 'unknown' }]]);
  });

  describe('read-only', () => {
    it('keeps the chips and the focusable input but takes no edits', async () => {
      expect.hasAssertions();
      const { app, host, settle, input, chips } = render(StringHost);
      app.tags.set(['a', 'b']);
      app.readonly.set(true);
      app.addOnBlur.set(true);
      await settle();
      expect(input.readOnly).toBe(true);
      expect(input.disabled).toBe(false);
      expect(input.getAttribute('aria-readonly')).toBe('true');
      expect(host.querySelector('ruby-tag-input')!.hasAttribute('aria-readonly')).toBe(false);
      expect(input.placeholder).toBe('');
      expect(host.querySelectorAll('.ruby-chip-x')).toHaveLength(0);
      input.focus();
      expect(document.activeElement).toBe(input);

      type(input, 'c,');
      paste(input, 'd,e');
      enter(input);
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
      input.dispatchEvent(
        new FocusEvent('focusout', {
          bubbles: true,
          relatedTarget: host.querySelector('button:not([aria-label])'),
        }),
      );
      await settle();
      expect(app.tags()).toEqual(['a', 'b']);
      expect(chips()).toEqual(['a', 'b']);
      expect(input.value).toBe('');
      expect(app.rejections).toEqual([]);
    });

    it('opens no suggestions and ignores picks', async () => {
      expect.hasAssertions();
      const { app, settle, input } = render(PeopleHost);
      app.readonly.set(true);
      app.options.set(PEOPLE);
      await settle();
      input.click();
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
      await settle();
      expect(rows()).toHaveLength(0);
      expect(input.getAttribute('aria-expanded')).toBe('false');
      expect(app.people()).toEqual([]);
    });

    it('shows form writes and keeps the form value', async () => {
      expect.hasAssertions();
      const { app, settle, input, chips } = render(FormHost);
      app.tags.setValue(['a', 'b']);
      await settle();
      expect(chips()).toEqual(['a', 'b']);
      paste(input, 'c,d');
      await settle();
      expect(app.tags.value).toEqual(['a', 'b']);
      expect(app.tags.dirty).toBe(false);
    });
  });
});
