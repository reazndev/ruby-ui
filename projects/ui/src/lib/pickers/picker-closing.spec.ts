import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RubyCombobox } from './combobox';
import { RubyMultiSelect } from './multi-select';
import { heldWhileClosing, type RubyPickOption } from './option';
import { RubySelect } from './select';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';

const PEOPLE: Array<RubyPickOption<string>> = [
  { value: 'ada', label: 'Ada' },
  { value: 'mo', label: 'Mo' },
  { value: 'deniz', label: 'Deniz' },
];

const { getAnimations } = Element.prototype;

// setSpeed stores the pick and writes data-speed; specs share one window, so put both back.
afterEach(() => {
  Object.defineProperty(Element.prototype, 'getAnimations', {
    configurable: true,
    value: getAnimations,
  });
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

const rows = () => [...document.querySelectorAll<HTMLElement>('[role="option"]')];
const press = (target: HTMLElement, key: string) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

function render(picker: typeof RubySelect<string> | typeof RubyCombobox<string>, inputs = {}) {
  const fixture = TestBed.createComponent<RubySelect<string> | RubyCombobox<string>>(picker);
  Object.entries({ options: PEOPLE, ...inputs }).forEach(([name, value]) =>
    fixture.componentRef.setInput(name, value),
  );
  fixture.detectChanges();
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
    await fixture.whenStable();
    fixture.detectChanges();
  };
  return { host: fixtureHost(fixture), settle };
}

/** Keeps every exit animation running until the test ends. */
function holdExit(): void {
  const running = { playState: 'running', finished: new Promise(() => undefined), cancel: vi.fn() };
  Object.defineProperty(Element.prototype, 'getAnimations', {
    configurable: true,
    value: () => [running],
  });
}

describe('Closing pickers', () => {
  beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));

  it('holds what the list drew until it opens again', () => {
    const live = signal('filtered');
    const closing = signal(false);
    const view = heldWhileClosing(live, closing);
    expect(view()).toBe('filtered');
    closing.set(true);
    live.set('all');
    expect(view()).toBe('filtered');
    closing.set(false);
    expect(view()).toBe('all');
  });

  it('opens a closing select again on a click and on Enter', async () => {
    const { host, settle } = render(RubySelect);
    host.click();
    await settle();
    expect(rows()).toHaveLength(3);
    holdExit();
    press(host, 'Escape');
    await settle();
    expect(host.getAttribute('aria-expanded')).toBe('false');
    host.click();
    await settle();
    expect(host.getAttribute('aria-expanded')).toBe('true');
    press(host, 'Escape');
    await settle();
    press(host, 'Enter');
    await settle();
    expect(host.getAttribute('aria-expanded')).toBe('true');
    expect(host.getAttribute('aria-activedescendant')).toBe(rows()[0].id);
  });

  it('keeps every letter typed before the search field takes focus', async () => {
    expect.hasAssertions();
    const { host, settle } = render(RubySelect, { search: true });
    press(host, 'd');
    press(host, 'e');
    await vi.waitFor(async () => {
      await settle();
      expect(document.querySelector<HTMLInputElement>('.ruby-pick-search input')?.value).toBe('de');
    });
    expect(rows()).toHaveLength(1);
  });

  it('selects the combobox label again after Escape drops a search', async () => {
    const { host, settle } = render(RubyCombobox, { value: 'ada' });
    document.body.append(host);
    const input = host.querySelector('input')!;
    input.focus();
    input.click();
    await settle();
    Object.assign(input, { value: 'mo' }).dispatchEvent(new Event('input', { bubbles: true }));
    await settle();
    press(input, 'Escape');
    await settle();
    expect(input.value).toBe('Ada');
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, 3]);
  });
});

describe('A multi-select search', () => {
  it('goes when focus leaves the field, and stays while the window is away', async () => {
    const fixture = TestBed.createComponent<RubyMultiSelect<string>>(RubyMultiSelect);
    fixture.componentRef.setInput('options', PEOPLE);
    fixture.detectChanges();
    const host = fixtureHost(fixture);
    document.body.append(host);
    const input = host.querySelector('input')!;
    const text = async () => {
      await fixture.whenStable();
      fixture.detectChanges();
      return input.value;
    };
    expect(input.parentElement?.querySelector('.ruby-caret')).not.toBeNull();
    input.focus();
    input.value = 'de';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    // A window that loses focus keeps its active element.
    input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    expect(await text()).toBe('de');
    input.blur();
    expect(await text()).toBe('');
    host.remove();
  });
});

describe('A pointer that rests on the list', () => {
  beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));

  it('leaves the highlight with the keyboard until the pointer moves', async () => {
    const { host, settle } = render(RubySelect, { value: 'mo' });
    press(host, 'Enter');
    await settle();
    const [first, picked] = rows();
    expect(host.getAttribute('aria-activedescendant')).toBe(picked.id);
    first.dispatchEvent(new Event('pointerenter'));
    await settle();
    expect(host.getAttribute('aria-activedescendant')).toBe(picked.id);
    document.dispatchEvent(new Event('pointermove'));
    first.dispatchEvent(new Event('pointerenter'));
    await settle();
    expect(host.getAttribute('aria-activedescendant')).toBe(first.id);
  });
});
