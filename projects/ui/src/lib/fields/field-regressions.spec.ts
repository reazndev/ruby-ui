import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { formatFileSize } from './file-upload';
import { RubyFormFieldImports } from './form-field';
import { RubyOtp } from './otp';
import { passwordBars } from './password';
import { fixtureHost } from '../../fixture-host';
import { RubyTagInput } from '../extras/tag-input';
import { commandScore } from '../foundations/command-score';
import { matchesShortcut } from '../overlays/shortcut';
import { RubyColorPicker } from '../pickers/color-picker';
import { comboValue, optionValue } from '../pickers/combo-parts';
import { RubyDatePicker } from '../pickers/date-picker';
import { RubyDateRangePicker } from '../pickers/date-range-picker';
import { RubyMultiSelect } from '../pickers/multi-select';
import { isTypingKey } from '../pickers/option';
import { RubyTimeField } from '../pickers/time-field';
import { RubyAnnouncer } from '../services/announcer';

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

it('keeps numeric and file size hints finite at the boundaries', () => {
  expect(passwordBars('a'.repeat(16), 16)).toEqual([1, 0, 0]);
  expect(passwordBars('a'.repeat(22) + '3!', 20)).toEqual([1, 1, 1]);
  expect(formatFileSize(-1)).toBe('');
  expect(formatFileSize(5e12)).toMatch(/5\s*TB/);
});

it('ignores autofill key events with no key', () => {
  const event = new KeyboardEvent('keydown');
  expect(matchesShortcut(event, 'mod+k')).toBe(false);
  expect(isTypingKey(event)).toBe(false);
});

it('bounds repeated option searches while still matching long labels and aliases', () => {
  const text = 'a'.repeat(20_000);
  expect(commandScore(text, 'a'.repeat(12_000) + 'b')).toBe(0);
  expect(commandScore(text, text)).toBe(1);
  expect(commandScore(text, 'city', ['city'])).toBeGreaterThan(0);
});

it('keeps the literal option all distinct from the bulk command', () => {
  const value = comboValue('all');
  expect(value).not.toBe('all');
  expect(optionValue(value)).toBe('all');
  const object = { id: 'all' };
  expect(optionValue(comboValue(object))).toBe(object);
});

it('commits a pasted list once and announces one count', () => {
  const fixture = TestBed.createComponent(RubyTagInput);
  const added = vi.spyOn(TestBed.inject(RubyAnnouncer), 'polite').mockResolvedValue();
  const changed = vi.fn();
  fixture.componentInstance.registerOnChange(changed);
  fixture.componentInstance.add('one', 'One', '', ' two ', 'three');
  expect(changed).toHaveBeenCalledExactlyOnceWith(['one', 'two', 'three']);
  expect(added).toHaveBeenCalledExactlyOnceWith('Added 3 tags');
});

it('keeps a completed OTP valid and ignores paste during verification', () => {
  const fixture = TestBed.createComponent(RubyOtp);
  fixture.componentRef.setInput('pattern', '\\d');
  fixture.detectChanges();
  const input = fixtureHost(fixture).querySelector('input')!;
  expect(input.inputMode).toBe('numeric');
  input.value = '123456';
  input.dispatchEvent(new Event('input'));
  expect(input.checkValidity()).toBe(true);
  expect(fixture.componentInstance.value()).toBe('123456');
  fixture.componentRef.setInput('busy', true);
  fixture.detectChanges();
  const paste = Object.assign(new Event('paste'), {
    clipboardData: { getData: () => '999999' },
  });
  input.dispatchEvent(paste);
  expect(fixture.componentInstance.value()).toBe('123456');
});

it('paints only parsed colors on the picker and its swatches', () => {
  const fixture = TestBed.createComponent(RubyColorPicker);
  fixture.componentRef.setInput('look', 'inline');
  fixture.componentRef.setInput('value', 'url(/invalid)');
  fixture.componentRef.setInput('swatches', ['url(/invalid)', '#ff0000']);
  fixture.detectChanges();
  const host: HTMLElement = fixtureHost(fixture);
  expect(host.style.getPropertyValue('--ruby-color')).toBe('#000000');
  expect(
    host.querySelector<HTMLElement>('.ruby-color-swatch')!.style.getPropertyValue('--swatch'),
  ).toBe('#000000');
});

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    RubyFormFieldImports,
    RubyDatePicker,
    RubyDateRangePicker,
    RubyMultiSelect,
  ],
  template: `
    <ruby-form-field>
      <label
        rubyLabel
        id="due-label"
        >Due</label
      >
      <ruby-date-picker [formControl]="date" />
      <p rubyError="server"></p>
    </ruby-form-field>
    <ruby-form-field>
      <ruby-multi-select
        [options]="[]"
        [formControl]="tags"
      />
    </ruby-form-field>
    <ruby-date-range-picker [formControl]="range" />
  `,
})
class PickerForm {
  readonly date = new FormControl<string | Date | null>('2026-12-17', Validators.required);
  readonly tags = new FormControl<string[]>([], Validators.required);
  readonly range = new FormControl({
    start: new Date(2026, 0, 1),
    end: new Date(2026, 0, 5),
  });
}

it('connects form labels, plain server messages and required picker states', () => {
  const fixture = TestBed.createComponent(PickerForm);
  fixture.detectChanges();
  const host: HTMLElement = fixtureHost(fixture);
  const date = host.querySelector('ruby-date-picker button')!;
  const tags = host.querySelector('ruby-multi-select input')!;
  expect(date.getAttribute('aria-labelledby')).toBe('due-label');
  expect(date.textContent).toContain('17');
  expect(tags.getAttribute('aria-required')).toBe('true');
  expect(tags.hasAttribute('aria-invalid')).toBe(false);
  fixture.componentInstance.tags.markAsTouched();
  fixture.componentInstance.date.markAsTouched();
  fixture.componentInstance.date.setErrors({
    server: { message: '<b>Busy</b>' },
  });
  fixture.detectChanges();
  expect(date.getAttribute('aria-invalid')).toBe('true');
  expect(tags.getAttribute('aria-invalid')).toBe('true');
  expect(host.querySelector('.ruby-error')?.textContent).toBe('<b>Busy</b>');
  expect(host.querySelector('.ruby-error b')).toBeNull();
  fixture.componentInstance.date.setValue(new Date('invalid'));
  fixture.componentInstance.tags.setValue(['unknown']);
  fixture.componentInstance.range.reset();
  fixture.detectChanges();
  expect(date.textContent).not.toContain('17');
  expect(host.querySelector('ruby-chip')?.textContent).toContain('unknown');
  expect(host.querySelector('ruby-date-range-picker')?.textContent).toContain('Pick dates');
});

it('leaves invalid times empty and accepts single digits', () => {
  const fixture = TestBed.createComponent(RubyTimeField);
  const parts = (value: string) => {
    fixture.componentRef.setInput('value', value);
    fixture.detectChanges();
    return Array.from(fixtureHost(fixture).querySelectorAll('[role="spinbutton"]'), (segment) =>
      segment.getAttribute('aria-valuenow'),
    );
  };
  expect(parts('99:99')).toEqual([null, null]);
  expect(parts('9:5')).toEqual(['9', '5']);
  expect(parts('09:30:15')).toEqual([null, null]);
});

it('reads seconds only when the field shows them and still takes HH:mm', () => {
  const fixture = TestBed.createComponent(RubyTimeField);
  fixture.componentRef.setInput('seconds', true);
  const parts = (value: string) => {
    fixture.componentRef.setInput('value', value);
    fixture.detectChanges();
    return Array.from(fixtureHost(fixture).querySelectorAll('[role="spinbutton"]'), (segment) =>
      segment.getAttribute('aria-valuenow'),
    );
  };
  expect(parts('09:30:15')).toEqual(['9', '30', '15']);
  expect(parts('09:30')).toEqual(['9', '30', '0']);
});
