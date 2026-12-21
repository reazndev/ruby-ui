import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';

import { RubyKbd } from './kbd';
import { fixtureHost } from '../../fixture-host';

const send = (type: 'keydown' | 'keyup', key: string, code: string) =>
  document.dispatchEvent(new KeyboardEvent(type, { key, code, bubbles: true }));

function heldKeys(keys: string, platform: 'apple' | 'other' = 'other') {
  const fixture = TestBed.createComponent(RubyKbd);
  fixture.componentRef.setInput('keys', keys);
  fixture.componentRef.setInput('platform', platform);
  fixture.detectChanges();
  return () => {
    fixture.detectChanges();
    return [...fixtureHost(fixture).querySelectorAll('.ruby-kbd-key[data-press]')].map((key) =>
      key.textContent.trim(),
    );
  };
}

it('releases a shifted key when Shift is let go first', () => {
  const held = heldKeys('shift+?');
  send('keydown', 'Shift', 'ShiftLeft');
  send('keydown', '?', 'Slash');
  expect(held()).toEqual(['Shift', '?']);
  send('keyup', 'Shift', 'ShiftLeft');
  expect(held()).toEqual(['?']);
  send('keyup', '/', 'Slash');
  expect(held()).toEqual([]);
});

it('releases every key with Meta, since macOS sends no keyup for the others', () => {
  const held = heldKeys('mod+k', 'apple');
  send('keydown', 'Meta', 'MetaLeft');
  send('keydown', 'k', 'KeyK');
  expect(held()).toContain('K');
  send('keyup', 'Meta', 'MetaLeft');
  expect(held()).toEqual([]);
});
