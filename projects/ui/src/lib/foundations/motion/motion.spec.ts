import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RubyMotion } from './motion';
import { provideRuby } from '../config/config';
import { type RubyConfigOptions } from '../config/tokens';

const html = () => document.documentElement;
const win = () => document.defaultView!;

/** jsdom has no matchMedia: this one answers the reduced-motion query. */
function reduceMotion(matches: boolean): void {
  Object.defineProperty(win(), 'matchMedia', {
    configurable: true,
    value: (media: string) => Object.assign(new EventTarget(), { matches, media }),
  });
}

function start(config: RubyConfigOptions): RubyMotion {
  TestBed.configureTestingModule({ providers: [provideRuby(config)] });
  const motion = TestBed.inject(RubyMotion);
  TestBed.tick();
  return motion;
}

/** Specs share one window: start each test from no media query, no stored speed and no data-speed. */
function clean(): void {
  Reflect.deleteProperty(win(), 'matchMedia');
  html().removeAttribute('data-speed');
  localStorage.clear();
  sessionStorage.clear();
}

describe('RubyMotion', () => {
  beforeEach(clean);
  afterEach(() => {
    clean();
    vi.restoreAllMocks();
  });

  it('starts at Default', () => {
    expect(start({}).speed()).toBe(2);
    expect(html().getAttribute('data-speed')).toBe('2');
  });

  it('starts at the configured speed name without storing it', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    expect(start({ motion: { speed: 'swift' } }).speed()).toBe(1);
    expect(html().getAttribute('data-speed')).toBe('1');
    expect(setItem).not.toHaveBeenCalled();
  });

  it('takes a speed index too', () => {
    expect(start({ motion: { speed: 3 } }).speed()).toBe(3);
  });

  it('lets a stored pick beat the configured speed', () => {
    localStorage.setItem('ru-speed', '3');
    expect(start({ motion: { speed: 'swift' } }).speed()).toBe(3);
  });

  it('starts at Instant under reduced motion', () => {
    reduceMotion(true);
    expect(start({ motion: { speed: 'swift' } }).speed()).toBe(0);
  });

  it('keeps the configured speed under reduced motion when told to', () => {
    reduceMotion(true);
    expect(start({ motion: { speed: 'swift', respectReducedMotion: false } }).speed()).toBe(1);
  });

  it('neither reads nor writes storage without persist', () => {
    localStorage.setItem('ru-speed', '3');
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const getItem = vi.spyOn(Storage.prototype, 'getItem');
    const motion = start({ motion: { speed: 'swift', persist: false } });
    expect(motion.speed()).toBe(1);

    motion.setSpeed(2);
    expect(motion.speed()).toBe(2);
    expect(setItem).not.toHaveBeenCalled();
    expect(getItem).not.toHaveBeenCalled();
  });
});
