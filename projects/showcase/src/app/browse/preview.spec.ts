import { TestBed } from '@angular/core/testing';
import { RubyMotion } from '@reazndev/ruby-ui';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PREVIEW_HOLD, previewLoop, PreviewState } from './preview';

describe('Gallery autoplay', () => {
  let state: PreviewState;
  let value: string;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ providers: [PreviewState] });
    TestBed.inject(RubyMotion).setSpeed(2);
    state = TestBed.inject(PreviewState);
    state.visible.set(true);
    value = 'initial';
    TestBed.runInInjectionContext(() => {
      previewLoop([
        () => {
          value = 'initial';
        },
        () => {
          value = 'next';
        },
      ]);
    });
    TestBed.tick();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('pauses on hover and resumes when the pointer leaves', () => {
    state.hovered.set(true);
    TestBed.tick();
    vi.advanceTimersByTime(PREVIEW_HOLD);
    expect(value).toBe('initial');
    state.hovered.set(false);
    TestBed.tick();
    vi.advanceTimersByTime(PREVIEW_HOLD);
    expect(value).toBe('next');
  });

  it('keeps a user edit through scrolling and motion changes', () => {
    vi.advanceTimersByTime(PREVIEW_HOLD);
    expect(value).toBe('next');
    state.interacted.set(true);
    value = 'edited';
    state.visible.set(false);
    TestBed.tick();
    expect(value).toBe('edited');
    state.visible.set(true);
    TestBed.inject(RubyMotion).setSpeed(3);
    TestBed.tick();
    vi.advanceTimersByTime(PREVIEW_HOLD * 2);
    expect(value).toBe('edited');
  });
});
