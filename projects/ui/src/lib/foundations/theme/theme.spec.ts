import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RubyTheme } from './theme';
import { provideRuby } from '../config/config';
import { type RubyConfigOptions } from '../config/tokens';

const html = () => document.documentElement;

// jsdom has no matchMedia, so the device prefers light.
function start(config: RubyConfigOptions): RubyTheme {
  TestBed.configureTestingModule({ providers: [provideRuby(config)] });
  const theme = TestBed.inject(RubyTheme);
  TestBed.tick();
  return theme;
}

/** Specs share one window: start each test from no media query, no stored theme and no data-theme. */
function clean(): void {
  Reflect.deleteProperty(document.defaultView!, 'matchMedia');
  html().removeAttribute('data-theme');
  localStorage.clear();
}

describe('RubyTheme', () => {
  beforeEach(clean);
  afterEach(() => {
    clean();
    vi.restoreAllMocks();
  });

  it('follows the device by default', () => {
    expect(start({}).mode()).toBe('light');
    expect(html().hasAttribute('data-theme')).toBe(false);
  });

  it('starts in the configured mode and writes it with setAttribute', () => {
    const setAttribute = vi.spyOn(Element.prototype, 'setAttribute');
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    expect(start({ theme: { mode: 'dark' } }).mode()).toBe('dark');
    expect(html().getAttribute('data-theme')).toBe('dark');
    expect(setAttribute).toHaveBeenCalledWith('data-theme', 'dark');
    expect(setItem).not.toHaveBeenCalled();
  });

  it('writes a configured light mode too, so it beats a dark device', () => {
    start({ theme: { mode: 'light' } });
    expect(html().getAttribute('data-theme')).toBe('light');
  });

  it('remembers a pick that differs from the configured mode', () => {
    const theme = start({ theme: { mode: 'dark' } });
    theme.mode.set('light');
    TestBed.tick();
    expect(localStorage.getItem('ru-theme')).toBe('light');
    expect(html().getAttribute('data-theme')).toBe('light');
  });

  it('neither reads nor writes storage without persist', () => {
    localStorage.setItem('ru-theme', 'dark');
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const removeItem = vi.spyOn(Storage.prototype, 'removeItem');
    const theme = start({ theme: { persist: false } });
    expect(theme.mode()).toBe('light');

    theme.mode.set('dark');
    TestBed.tick();
    expect(html().getAttribute('data-theme')).toBe('dark');
    expect(setItem).not.toHaveBeenCalled();
    expect(removeItem).not.toHaveBeenCalled();
  });
});
