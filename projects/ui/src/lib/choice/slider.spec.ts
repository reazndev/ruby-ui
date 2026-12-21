import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { RubySlider } from './slider';
import { fixtureHost } from '../../fixture-host';

const originalMatches = Element.prototype.matches;

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    },
  );
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    () => new DOMRect(100, 0, 200, 24),
  );
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

@Component({
  imports: [RubySlider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-slider
    [(value)]="value"
    label="Volume"
  />`,
})
class SliderHost {
  readonly value = signal(60);
}

function render() {
  const fixture = TestBed.createComponent(SliderHost);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const find = (selector: string) => host.querySelector<HTMLElement>(selector)!;
  const pointer = (target: EventTarget, type: string, clientX: number) => {
    target.dispatchEvent(
      new PointerEvent(type, { clientX, pointerId: 1, bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
  };
  return { fixture, value: fixture.componentInstance.value, find, pointer };
}

it('keeps its value when the grip is clicked and moves by the distance dragged', () => {
  const { value, find, pointer } = render();
  // 60 sits at 220px; the grip is drawn inside the end of the fill, so it is grabbed at 210px.
  pointer(find('.thumb'), 'pointerdown', 210);
  expect(value()).toBe(60);
  pointer(document, 'pointermove', 230);
  expect(value()).toBe(70);
  pointer(document, 'pointerup', 230);

  pointer(find('.track'), 'pointerdown', 200);
  expect(value()).toBe(50);
});

it('measures presses from the right edge in right-to-left text', () => {
  vi.spyOn(Element.prototype, 'matches').mockImplementation(function (
    this: Element,
    selector: string,
  ) {
    return selector === ':dir(rtl)' || originalMatches.call(this, selector);
  });
  const { value, find, pointer } = render();
  pointer(find('.track'), 'pointerdown', 140);
  expect(value()).toBe(80);
});

it('leaves its dragging state when focus goes while an arrow key is held', () => {
  const { fixture, find } = render();
  const thumb = find('.thumb');
  thumb.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowRight', repeat: true, bubbles: true }),
  );
  fixture.detectChanges();
  expect(find('ruby-slider').hasAttribute('data-dragging')).toBe(true);
  thumb.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
  fixture.detectChanges();
  expect(find('ruby-slider').hasAttribute('data-dragging')).toBe(false);
});
