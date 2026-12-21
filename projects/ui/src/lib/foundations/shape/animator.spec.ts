import { TestBed } from '@angular/core/testing';
import { afterEach, expect, it, vi } from 'vitest';

import { RubyShapeAnimator } from './animator';

afterEach(() => vi.unstubAllGlobals());

it('draws a shape again when its box resizes after the frame painted it', () => {
  let resized: ResizeObserverCallback | undefined;
  let frame: FrameRequestCallback | undefined;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: ResizeObserverCallback) {
        resized = callback;
      }
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    },
  );
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frame = callback;
    return 1;
  });
  const animator = TestBed.inject(RubyShapeAnimator);
  const el = document.createElement('div');
  const measure = vi.fn(() => null);
  const shape = { measure };
  animator.observe(el, shape);

  animator.queue(shape);
  frame!(0);
  expect(measure).toHaveBeenCalledTimes(1);

  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- The animator reads only the target of an entry.
  resized!([{ target: el } as unknown as ResizeObserverEntry], {} as ResizeObserver);
  expect(measure).toHaveBeenCalledTimes(2);
});
