import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RubyHoldButton } from './hold-button';
import { provideRubyDefaults } from '../foundations/config/defaults';

// jsdom has no layout observer for the button shape.
beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

@Component({
  imports: [RubyHoldButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button rubyHoldButton>Delete</button>`,
})
class Host {}

/** The duration a hold button reads when the nearest defaults set `duration`. */
function defaultDuration(duration: number): number {
  TestBed.configureTestingModule({
    providers: [provideRubyDefaults({ holdButton: { duration } })],
  });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  return fixture.debugElement
    .query(By.directive(RubyHoldButton))
    .injector.get(RubyHoldButton)
    .duration();
}

/** The duration a hold button reads when its input is set to `duration`. */
function inputDuration(duration: number): number {
  const fixture = TestBed.createComponent(RubyHoldButton);
  fixture.componentRef.setInput('duration', duration);
  fixture.detectChanges();
  return fixture.componentInstance.duration();
}

describe('RubyHoldButton duration', () => {
  it('holds 1200 ms when nothing sets a duration', () => {
    const fixture = TestBed.createComponent(RubyHoldButton);
    fixture.detectChanges();
    expect(fixture.componentInstance.duration()).toBe(1200);
  });

  describe.each([
    ['the nearest defaults', defaultDuration],
    ['the input', inputDuration],
  ])('from %s', (_, read) => {
    it.each([
      [2000, 2000],
      [100, 300],
      [Number.NaN, 1200],
      [Number.POSITIVE_INFINITY, 1200],
    ])('reads %s as %s', (duration, expected) => {
      expect(read(duration)).toBe(expected);
    });
  });
});
