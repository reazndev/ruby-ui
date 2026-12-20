import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';

import { RubyRadioGroup } from './radio';

/** A keydown the handler sees as trusted, since tests cannot dispatch real key presses. */
function trustedKey(key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key, cancelable: true });
  return new Proxy(event, {
    get: (target, prop) => {
      if (prop === 'isTrusted') {
        return true;
      }
      if (prop === 'preventDefault' || prop === 'stopPropagation') {
        return () => target[prop]();
      }
      const value: unknown = Reflect.get(target, prop);
      return value;
    },
  });
}

it('passes cross arrows on and leaves every other key to the browser', () => {
  const fixture = TestBed.createComponent(RubyRadioGroup);
  fixture.detectChanges();
  const press = (key: string) => {
    const event = trustedKey(key);
    fixture.componentInstance['crossArrows'](event);
    return event.defaultPrevented;
  };
  const others = ['Tab', ' ', 'Escape', 'Enter', 'a', 'ArrowDown', 'ArrowUp'];
  expect(others.filter(press)).toEqual([]);
  expect(press('ArrowRight')).toBe(true);
  expect(press('ArrowLeft')).toBe(true);

  fixture.componentRef.setInput('orientation', 'horizontal');
  fixture.detectChanges();
  expect(press('ArrowRight')).toBe(false);
  expect(press('Tab')).toBe(false);
  expect(press('ArrowDown')).toBe(true);
  expect(press('ArrowUp')).toBe(true);
});
