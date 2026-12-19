import { expect, it } from 'vitest';

import { trackScrollDirection } from './scroll-direction';

it('accumulates small scrolls, ignores jitter and reveals controls at the top', () => {
  const feed = document.createElement('div');
  const changes: Array<[boolean, number]> = [];
  const stop = trackScrollDirection(feed, (down, y) => changes.push([down, y]));
  const scroll = (y: number) => {
    feed.scrollTop = y;
    feed.dispatchEvent(new Event('scroll'));
  };
  [2, 4, 6, 5, 10, 14, 8, 2, 0, -4].forEach(scroll);
  stop();
  scroll(100);
  expect(changes).toEqual([
    [true, 6],
    [true, 14],
    [false, 8],
    [false, 2],
    [false, 0],
  ]);
});
