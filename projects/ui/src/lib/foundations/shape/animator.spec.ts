import { TestBed } from '@angular/core/testing';
import { afterEach, expect, it, vi } from 'vitest';

import { RubyShapeAnimator } from './animator';

afterEach(() => vi.unstubAllGlobals());

it('draws a shape again when its box resizes after the frame painted it', () => {
  let resized: ((entries: ReadonlyArray<{ target: Element }>) => void) | undefined;
  let frame: FrameRequestCallback | undefined;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
      constructor(callback: NonNullable<typeof resized>) {
        resized = callback;
      }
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

  resized!([{ target: el }]);
  expect(measure).toHaveBeenCalledTimes(2);
});
