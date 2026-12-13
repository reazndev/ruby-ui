import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { beforeEach, describe, expect, it } from 'vitest';
import { RubyTagInput } from '../extras/tag-input';
import { RubyMotion } from '../foundations/motion/motion';
import { RubyCombobox } from './combobox';
import { RubyMultiSelect } from './multi-select';
import { RubyPickOption } from './option';
import { RubySelect } from './select';

const STATUSES: RubyPickOption<string>[] = [
  { value: 'todo', label: 'Todo' },
  { value: 'doing', label: 'In progress' },
  { value: 'done', label: 'Done' },
];

function render<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  fixture.detectChanges();
  return { fixture, host: fixture.nativeElement as HTMLElement, cmp: fixture.componentInstance };
}

const text = (el: Element | null) => el?.textContent?.trim();

describe('Picker forms', () => {
  // jsdom has no Web Animations; at Instant nothing animates.
  beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));

  describe('reactive forms', () => {
    @Component({
      imports: [ReactiveFormsModule, RubySelect, RubyCombobox, RubyMultiSelect, RubyTagInput],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <ruby-select [options]="statuses" [formControl]="status" aria-label="Status" />
        <ruby-combobox [options]="statuses" [formControl]="owner" aria-label="Owner" />
        <ruby-multi-select [options]="statuses" [formControl]="labels" aria-label="Labels" />
        <ruby-tag-input [formControl]="tags" aria-label="Tags" />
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
      expect([...host.querySelectorAll('ruby-multi-select ruby-chip')].map(text)).toEqual(['Todo', 'Done']);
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
      host.querySelector('ruby-select')!.dispatchEvent(new KeyboardEvent('keydown', { key: 't', bubbles: true }));
      fixture.detectChanges();
      expect(cmp.status.value).toBe('todo');
      expect(cmp.status.dirty).toBe(true);
    });

    it('reports a removed chip to the form', () => {
      const { fixture, host, cmp } = render(Host);
      host.querySelector('ruby-multi-select input')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
      fixture.detectChanges();
      expect(cmp.labels.value).toEqual(['todo']);
    });

    it('marks the control touched when focus leaves it', () => {
      const { host, cmp } = render(Host);
      host.querySelector('ruby-combobox')!.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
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
  });

  describe('signal forms', () => {
    @Component({
      imports: [FormField, RubySelect, RubyMultiSelect],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <ruby-select [options]="statuses" [formField]="issue.status" aria-label="Status" />
        <ruby-multi-select [options]="statuses" [formField]="issue.labels" aria-label="Labels" />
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
      expect([...host.querySelectorAll('ruby-multi-select ruby-chip')].map(text)).toEqual(['In progress']);

      host.querySelector('ruby-select')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'i', bubbles: true }));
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
  });
});
