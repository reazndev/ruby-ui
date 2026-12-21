import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';

import { RubyInView } from './in-view';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';

@Component({ imports: [RubyInView], template: '<section rubyInView></section>' })
class EntryHost {}

/** Renders an entry with a stand-in animation and observer, and hands both to the test. */
function entry(test: (parts: ReturnType<typeof setup>) => void): void {
  try {
    test(setup());
  } finally {
    vi.unstubAllGlobals();
  }
}

function setup() {
  let deliver: ((entries: ReadonlyArray<{ isIntersecting: boolean }>) => void) | undefined;
  const disconnect = vi.fn();
  const animation = { pause: vi.fn(), play: vi.fn(), cancel: vi.fn() };
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe = vi.fn();
      disconnect = disconnect;
      constructor(callback: NonNullable<typeof deliver>) {
        deliver = callback;
      }
    },
  );
  TestBed.configureTestingModule({
    providers: [{ provide: RubyMotion, useValue: { instant: () => false, ms: (n: number) => n } }],
  });
  const fixture = TestBed.createComponent(EntryHost);
  const host: HTMLElement = fixtureHost(fixture);
  Object.defineProperty(host.querySelector('section'), 'animate', { value: () => animation });
  fixture.detectChanges();
  const cross = (...states: boolean[]) =>
    deliver!(states.map((isIntersecting) => ({ isIntersecting })));
  return { fixture, animation, disconnect, cross };
}

it('cancels an offscreen entry before its page is discarded', () => {
  expect.hasAssertions();
  entry(({ fixture, animation, disconnect }) => {
    expect(animation.pause).toHaveBeenCalledOnce();
    fixture.destroy();
    expect(disconnect).toHaveBeenCalledOnce();
    expect(animation.cancel).toHaveBeenCalledOnce();
  });
});

it('enters when a busy page reports several crossings at once', () => {
  expect.hasAssertions();
  entry(({ animation, cross }) => {
    cross(false);
    expect(animation.play).not.toHaveBeenCalled();
    cross(false, true);
    expect(animation.play).toHaveBeenCalledOnce();
  });
});
