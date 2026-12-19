import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';

import { RubyInView } from './in-view';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';

@Component({ imports: [RubyInView], template: '<section rubyInView></section>' })
class EntryHost {}

it('cancels an offscreen entry before its page is discarded', () => {
  const disconnect = vi.fn();
  const animation = { pause: vi.fn(), cancel: vi.fn() };
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe = vi.fn();
      disconnect = disconnect;
    },
  );
  try {
    TestBed.configureTestingModule({
      providers: [
        { provide: RubyMotion, useValue: { instant: () => false, ms: (n: number) => n } },
      ],
    });
    const fixture = TestBed.createComponent(EntryHost);
    const host: HTMLElement = fixtureHost(fixture);
    Object.defineProperty(host.querySelector('section'), 'animate', { value: () => animation });
    fixture.detectChanges();
    expect(animation.pause).toHaveBeenCalledOnce();
    fixture.destroy();
    expect(disconnect).toHaveBeenCalledOnce();
    expect(animation.cancel).toHaveBeenCalledOnce();
  } finally {
    vi.unstubAllGlobals();
  }
});
