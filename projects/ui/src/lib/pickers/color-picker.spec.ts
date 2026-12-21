import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { RubyColorPicker } from './color-picker';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';

afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

function render(readonly: boolean) {
  const fixture = TestBed.createComponent(RubyColorPicker);
  fixture.componentRef.setInput('look', 'inline');
  fixture.componentRef.setInput('value', '#112233');
  fixture.componentRef.setInput('readonly', readonly);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  document.body.append(host);
  return { fixture, host, cmp: fixture.componentInstance };
}

const key = (el: Element, k: string) =>
  el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));

describe('RubyColorPicker', () => {
  // jsdom has no Web Animations; at Instant nothing animates.
  beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));

  it('changes the value from the keyboard while editable', () => {
    const { fixture, host, cmp } = render(false);
    const thumb = host.querySelector<HTMLElement>('.ruby-color-slider .ruby-color-thumb')!;
    thumb.focus();
    key(thumb, 'ArrowRight');
    fixture.detectChanges();
    expect(cmp.value()).not.toBe('#112233');
    host.remove();
  });

  it('keeps the value and focus while read-only', () => {
    expect.hasAssertions();
    const { fixture, host, cmp } = render(true);
    const thumbs = host.querySelectorAll<HTMLElement>('.ruby-color-thumb');
    for (const thumb of thumbs) {
      thumb.focus();
      key(thumb, 'ArrowRight');
      key(thumb, 'ArrowUp');
      fixture.detectChanges();
      expect(document.activeElement).toBe(thumb);
      expect(thumb.getAttribute('aria-readonly')).toBe('true');
    }
    const swatch = host.querySelector<HTMLButtonElement>('.ruby-color-swatch')!;
    swatch.focus();
    swatch.click();
    key(swatch, 'Enter');
    fixture.detectChanges();
    expect(document.activeElement).toBe(swatch);

    const hex = host.querySelector<HTMLInputElement>('.ruby-color-hex input')!;
    expect(hex.readOnly).toBe(true);
    hex.focus();
    key(hex, 'Enter');
    fixture.detectChanges();

    expect(cmp.value()).toBe('#112233');
    expect(hex.value.toLowerCase()).toBe('#112233');
    expect(document.activeElement).toBe(hex);
    expect(host.hasAttribute('data-readonly')).toBe(true);
    host.remove();
  });

  it('leaves the form and the hue of a grey alone when the hex field only loses focus', () => {
    const { fixture, host, cmp } = render(false);
    fixture.componentRef.setInput('value', '#808080');
    fixture.detectChanges();
    const changes: string[] = [];
    cmp.registerOnChange((value) => changes.push(value));
    const hue = host.querySelector<HTMLElement>('.ruby-color-slider .ruby-color-thumb')!;
    hue.focus();
    key(hue, 'End');
    fixture.detectChanges();
    expect(hue.getAttribute('aria-valuenow')).toBe('360');

    const hex = host.querySelector<HTMLInputElement>('.ruby-color-hex input')!;
    hex.focus();
    hex.blur();
    fixture.detectChanges();
    expect(hue.getAttribute('aria-valuenow')).toBe('360');
    expect(changes).toStrictEqual([]);
    host.remove();
  });

  it('drops the alpha of a typed hex from the field too', () => {
    const { fixture, host, cmp } = render(false);
    const hex = host.querySelector<HTMLInputElement>('.ruby-color-hex input')!;
    hex.focus();
    hex.value = '#44556680';
    hex.blur();
    fixture.detectChanges();
    expect(cmp.value()).toBe('#445566');
    expect(hex.value).toBe('#445566');
    host.remove();
  });
});
