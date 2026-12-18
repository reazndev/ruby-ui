import { isPlatformBrowser } from '@angular/common';
import { DOCUMENT, Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { RUBY_EASE } from './easing';
import { listen } from '../dom';

export { RUBY_EASE } from './easing';

export * from './spring';

/** Speed steps: Instant plus three speeds. The index is the value stored in `data-speed`. */
export const RUBY_SPEEDS = [
  { name: 'Instant', factor: 0 },
  { name: 'Swift', factor: 0.55 },
  { name: 'Default', factor: 0.875 },
  { name: 'Calm', factor: 1.35 },
] as const;

/** Index of Default in RUBY_SPEEDS. */
const DEFAULT_SPEED = 2;

/** Base durations in ms at speed ×1. CSS mirrors them as `--t-*` tokens. */
export const RUBY_DURATION = { press: 90, hover: 150, move: 260, enter: 320, morph: 480 } as const;

const STORE_KEY = 'ru-speed';
/** Session flag: the user picked a speed in this session, so it beats prefers-reduced-motion. */
const CHOSEN_KEY = 'ru-speed-chosen';
const REDUCE = '(prefers-reduced-motion: reduce)';

/**
 * The global motion speed. Every duration in the library is a base value times `factor()`.
 * Writes `data-speed` on <html>, which the SCSS tokens read.
 *
 * `prefers-reduced-motion` wins over a stored speed: with it on, the page starts at Instant
 * until the user picks a speed with `setSpeed()` in this session. Without a pick, the speed
 * follows the system setting when it changes.
 */
@Injectable({ providedIn: 'root' })
export class RubyMotion {
  private readonly doc = inject(DOCUMENT);
  /** Null on the server, where there is no media query or storage to read. */
  private readonly win = isPlatformBrowser(inject(PLATFORM_ID)) ? this.doc.defaultView : null;
  private readonly reduce = this.win?.matchMedia?.(REDUCE);
  private readonly current = signal(this.systemSpeed());

  /** Index into RUBY_SPEEDS. Change it with `setSpeed()`. */
  readonly speed = this.current.asReadonly();
  readonly factor = computed(() => RUBY_SPEEDS[this.speed()].factor);
  readonly instant = computed(() => this.factor() === 0);
  /** Legacy names for consumers that read the motion presets directly. */
  readonly spring = RUBY_EASE.out;
  readonly bouncy = RUBY_EASE.out;

  constructor() {
    effect(() => {
      // setAttribute, not dataset: the server DOM has no dataset.
      this.doc.documentElement.setAttribute('data-speed', String(this.speed()));
    });
    if (this.reduce) {
      listen(this.reduce, 'change', () => {
        if (!this.chosen()) this.current.set(this.systemSpeed());
      });
    }
  }

  /** The user picked a speed: apply it, remember it, and let it beat reduced motion this session. */
  setSpeed(index: number): void {
    if (!RUBY_SPEEDS[index]) return;
    this.current.set(index);
    try {
      this.win?.localStorage.setItem(STORE_KEY, String(index));
      this.win?.sessionStorage.setItem(CHOSEN_KEY, '1');
    } catch {}
  }

  /** Scales a base duration (ms at speed ×1) by the current speed. */
  ms(base: number): number {
    return base * this.factor();
  }

  private chosen(): boolean {
    try {
      return this.win?.sessionStorage.getItem(CHOSEN_KEY) === '1';
    } catch {
      return false;
    }
  }

  /** Instant under reduced motion (unless picked this session), else the stored speed or Default. */
  private systemSpeed(): number {
    if (this.reduce?.matches && !this.chosen()) return 0;
    try {
      const stored = this.win?.localStorage.getItem(STORE_KEY);
      if (stored != null && stored !== '' && Number.isInteger(+stored) && RUBY_SPEEDS[+stored]) return +stored;
    } catch {}
    return this.reduce?.matches ? 0 : DEFAULT_SPEED;
  }
}
