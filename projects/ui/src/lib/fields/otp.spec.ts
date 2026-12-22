import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { RubyFormFieldImports } from './form-field';
import { RubyOtp } from './otp';
import { fixtureHost } from '../../fixture-host';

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
afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

@Component({
  imports: [ReactiveFormsModule, RubyOtp],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-otp
      [formControl]="code"
      [readonly]="readonly()"
      aria-label="Code"
    />
  `,
})
class Host {
  readonly code = new FormControl('12');
  readonly readonly = signal(true);
}

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const root = fixtureHost(fixture);
  document.body.append(root);
  return {
    fixture,
    host: fixture.componentInstance,
    otp: root.querySelector<HTMLElement>('ruby-otp')!,
    input: root.querySelector('input')!,
  };
}

function paste(input: HTMLInputElement, text: string): Event {
  const event = new Event('paste', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } });
  input.dispatchEvent(event);
  return event;
}

it('keeps a read-only code focusable and unchanged by typing and pasting', () => {
  const { fixture, host, otp, input } = render();

  expect(input.readOnly).toBe(true);
  expect(input.disabled).toBe(false);
  expect(otp.hasAttribute('data-readonly')).toBe(true);

  input.focus();
  expect(document.activeElement).toBe(input);

  // The browser drops keystrokes into a read-only input; a paste still fires its event.
  expect(paste(input, '987654').defaultPrevented).toBe(true);
  fixture.detectChanges();

  expect(host.code.value).toBe('12');
  expect(host.code.dirty).toBe(false);

  host.code.setValue('4829');
  fixture.detectChanges();
  expect(input.value).toBe('4829');
});

it('copies the whole code, not only the selected last character', () => {
  const { fixture, host, input } = render();
  host.code.setValue('482913');
  fixture.detectChanges();

  const setData = vi.fn();
  const event = new Event('copy', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', { value: { setData } });
  input.dispatchEvent(event);

  expect(setData).toHaveBeenCalledWith('text/plain', '482913');
  expect(event.defaultPrevented).toBe(true);
});

it('accepts a paste again once read-only turns off', () => {
  const { fixture, host, otp, input } = render();
  host.readonly.set(false);
  fixture.detectChanges();

  expect(input.readOnly).toBe(false);
  expect(otp.hasAttribute('data-readonly')).toBe(false);

  paste(input, '987654');
  fixture.detectChanges();
  expect(host.code.value).toBe('987654');
});

@Component({
  imports: [ReactiveFormsModule, RubyOtp, RubyFormFieldImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-form-field>
      <ruby-otp [formControl]="code" />
      <span rubyDescription>Sent by email</span>
    </ruby-form-field>
  `,
})
class FieldHost {
  readonly code = new FormControl('');
}

it('is described by its form field', async () => {
  const fixture = TestBed.createComponent(FieldHost);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  const root = fixtureHost(fixture);
  const id = root.querySelector('[rubyDescription]')!.id;
  expect(id).not.toBe('');
  expect(root.querySelector('input')!.getAttribute('aria-describedby')).toContain(id);
});
