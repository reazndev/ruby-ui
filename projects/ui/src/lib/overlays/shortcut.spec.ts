import { expect, it } from 'vitest';

import { eventKeyName, matchesShortcut } from './shortcut';

it('ignores the keydown without a key that autofill fires', () => {
  // Chrome dispatches a plain Event here, typed as a KeyboardEvent for the listener.
  const event = new KeyboardEvent('keydown');
  Object.defineProperty(event, 'key', { value: undefined });
  expect(matchesShortcut(event, 'mod+k')).toBe(false);
  expect(eventKeyName(event)).toBeNull();
});
