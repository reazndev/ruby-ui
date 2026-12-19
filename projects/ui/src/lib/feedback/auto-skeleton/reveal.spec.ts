import { expect, it } from 'vitest';

import { revealAt } from './reveal';

it('starts the reveal at the nearest edge of each piece', () => {
  const box = { top: 10, bottom: 30, left: 40, right: 80 };
  expect(revealAt(box, 'top', 100, 50)).toBe(0.2);
  expect(revealAt(box, 'bottom', 100, 50)).toBe(0.4);
  expect(revealAt(box, 'left', 100, 50)).toBe(0.4);
  expect(revealAt(box, 'right', 100, 50)).toBe(0.2);
  expect(revealAt(box, 'center', 100, 50)).toBe(0);
});
