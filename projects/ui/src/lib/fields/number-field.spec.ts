import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { RubyNumberField } from './number-field';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';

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
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

@Component({
  imports: [ReactiveFormsModule, RubyNumberField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-number-field
      [formControl]="seats"
      [readonly]="readonly()"
      aria-label="Seats"
      (touch)="touches = touches + 1"
    />
    <button id="after">After</button>
  `,
})
class NumberHost {
  readonly readonly = signal(false);
  readonly seats = new FormControl<number | null>(null, [Validators.required, Validators.min(2)]);
  touches = 0;
}

function render() {
  const fixture = TestBed.createComponent(NumberHost);
  fixture.detectChanges();
  const root = fixtureHost(fixture);
  const input = root.querySelector('input')!;
  const field = root.querySelector('ruby-number-field')!;
  const increment = root.querySelectorAll<HTMLButtonElement>('.ruby-nf-btn')[1];
  return { fixture, host: fixture.componentInstance, root, input, field, increment };
}

const focusOut = (target: Element, next: Element | null) =>
  target.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: next }));

it('marks the field touched once focus leaves it, not when it moves to a step button', () => {
  const { fixture, host, root, input, field, increment } = render();
  focusOut(input, increment);
  fixture.detectChanges();
  expect(host.seats.touched).toBe(false);
  expect(host.touches).toBe(0);

  focusOut(increment, root.querySelector('#after'));
  fixture.detectChanges();
  expect(host.seats.touched).toBe(true);
  expect(host.touches).toBe(1);
  expect(input.getAttribute('aria-invalid')).toBe('true');
  expect(input.getAttribute('aria-required')).toBe('true');
  // The input carries the spinbutton role, so the state stays off the host.
  expect(field.hasAttribute('aria-invalid')).toBe(false);
  expect(field.hasAttribute('aria-required')).toBe(false);
});

it('reports steps to the form and takes writes and disabling from it', () => {
  const { fixture, host, input, increment } = render();
  host.seats.setValue(3);
  fixture.detectChanges();
  increment.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }));
  increment.click();
  fixture.detectChanges();
  expect(host.seats.value).toBe(4);
  expect(host.seats.dirty).toBe(true);

  host.seats.disable();
  fixture.detectChanges();
  expect(input.disabled).toBe(true);
});

it('keeps a read-only value selectable but unchanged by keys and step buttons', () => {
  const { fixture, host, input, field, increment } = render();
  host.seats.setValue(5);
  host.readonly.set(true);
  fixture.detectChanges();

  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }),
  );
  increment.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }));
  increment.click();
  fixture.detectChanges();

  expect(host.seats.value).toBe(5);
  expect(host.seats.dirty).toBe(false);
  expect(input.readOnly).toBe(true);
  expect(input.disabled).toBe(false);
  expect(field.hasAttribute('data-readonly')).toBe(true);

  host.seats.setValue(8);
  fixture.detectChanges();
  expect(input.getAttribute('aria-valuenow')).toBe('8');
});

it('shows the plain number while it is edited and the format again after', () => {
  // At Instant no rolled-out character stays behind.
  TestBed.inject(RubyMotion).setSpeed(0);
  const fixture = TestBed.createComponent(RubyNumberField);
  fixture.componentRef.setInput('value', 1234.5);
  fixture.componentRef.setInput('step', 0.5);
  fixture.componentRef.setInput('format', { style: 'currency', currency: 'EUR' });
  fixture.detectChanges();
  const field = fixtureHost(fixture);
  const input = field.querySelector('input')!;
  document.body.append(field);
  const shown = () => {
    fixture.detectChanges();
    return field.querySelector('.ruby-nf-roll')?.textContent;
  };
  expect(shown()).toContain('€1,234.50');
  input.focus();
  expect(shown()).not.toContain('€');
  expect(input.value).toBe('1234.5');
  input.blur();
  expect(shown()).toContain('€1,234.50');
  field.remove();
});
