import { expect, it, onTestFinished, vi } from 'vitest';
import { foldChip, unfoldChip } from './chip';

it('folds and unfolds at the fractional layout width inside a scaled parent', () => {
  const chip = document.createElement('span');
  document.body.append(chip);
  onTestFinished(() => chip.remove());
  chip.style.cssText = 'box-sizing: border-box; width: 81.25px; height: 26px';
  // jsdom has no layout. At 90% scale the painted width differs from both layout measurements.
  Object.defineProperty(chip, 'offsetWidth', { value: 81 });
  chip.getBoundingClientRect = () => new DOMRect(0, 0, 73.125, 23.4);
  const animate = vi.fn<(frames: Keyframe[]) => unknown>().mockReturnValue({ finished: Promise.resolve() });
  Object.defineProperty(chip, 'animate', { value: animate });

  unfoldChip(chip, 200);
  foldChip(chip, 200);

  expect(animate.mock.calls[0][0][1]['width']).toBe('81.25px');
  expect(animate.mock.calls[1][0][0]['width']).toBe('81.25px');
});
