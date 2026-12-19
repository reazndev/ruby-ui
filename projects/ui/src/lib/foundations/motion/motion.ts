import { isPlatformBrowser } from '@angular/common';
import { computed, DOCUMENT, effect, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

import { withFallback } from '../with-fallback';
import { RUBY_EASE } from './easing';
import { RUBY_CONFIG, type RubySpeedInput } from '../config/tokens';
import { listen } from '../dom';

/** Speed steps: Instant plus three speeds. The index is the value stored in `data-speed`. */
export const RUBY_SPEEDS = [
  { name: 'Instant', factor: 0 },
  { name: 'Swift', factor: 0.55 },
  { name: 'Default', factor: 0.875 },
  { name: 'Calm', factor: 1.35 },
] as const;

/** Index of Default in RUBY_SPEEDS. */
const DEFAULT_SPEED = 2;

/** The RUBY_SPEEDS index of a speed name (`'swift'`) or index, or Default for anything else. */
function speedIndex(speed: RubySpeedInput | undefined): number {
  const index =
    typeof speed === 'number'
      ? speed
      : RUBY_SPEEDS.findIndex((s) => s.name.toLowerCase() === speed);
  return Object.hasOwn(RUBY_SPEEDS, index) ? index : DEFAULT_SPEED;
}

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
 * `provideRuby({ motion })` sets the starting speed, whether picks are remembered (`persist`) and
 * whether `prefers-reduced-motion` counts (`respectReducedMotion`, on by default). With it on,
 * reduced motion wins over a stored speed: the page starts at Instant until the user picks a speed
 * with `setSpeed()` in this session. Without a pick, the speed follows the system setting when it
 * changes.
 */
@Injectable({ providedIn: 'root' })
export class RubyMotion {
  private readonly doc = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  /** Null on the server, where there is no media query or storage to read. */
  private readonly win: Partial<Window> | null = this.browser ? this.doc.defaultView : null;
  private readonly config = inject(RUBY_CONFIG).motion;
  private readonly start = speedIndex(this.config?.speed);
  private readonly persist = this.config?.persist ?? true;
  private readonly respect = this.config?.respectReducedMotion ?? true;
  private readonly reduce = this.respect ? this.win?.matchMedia?.(REDUCE) : undefined;
  /** The user picked a speed in this page, also when picks are not remembered. */
  private picked = false;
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
      // The server cannot see reduced motion, so it leaves data-speed to the CSS media query.
      if (!this.browser && this.respect) {
        return;
      }
      // setAttribute, not dataset: the server DOM has no dataset.
      this.doc.documentElement.setAttribute('data-speed', String(this.speed()));
    });
    if (this.reduce) {
      listen(this.reduce, 'change', () => {
        if (!this.chosen()) {
          this.current.set(this.systemSpeed());
        }
      });
    }
  }

  /** The user picked a speed: apply it, remember it, and let it beat reduced motion this session. */
  setSpeed(index: number): void {
    if (!Object.hasOwn(RUBY_SPEEDS, index)) {
      return;
    }
    this.current.set(index);
    this.picked = true;
    if (!this.persist) {
      return;
    }
    withFallback(
      () => {
        this.win?.localStorage?.setItem(STORE_KEY, String(index));
        this.win?.sessionStorage?.setItem(CHOSEN_KEY, '1');
      },
      () => undefined,
    );
  }

  /** Scales a base duration (ms at speed ×1) by the current speed. */
  ms(base: number): number {
    return base * this.factor();
  }

  private chosen(): boolean {
    if (this.picked) {
      return true;
    }
    if (!this.persist) {
      return false;
    }
    return withFallback(
      () => {
        return this.win?.sessionStorage?.getItem(CHOSEN_KEY) === '1';
      },
      () => {
        return false;
      },
    );
  }

  /** Instant under reduced motion (unless picked this session), else the stored or configured speed. */
  private systemSpeed(): number {
    if (this.reduce?.matches === true && !this.chosen()) {
      return 0;
    }
    return this.storedSpeed() ?? (this.reduce?.matches === true ? 0 : this.start);
  }

  private storedSpeed(): number | null {
    if (!this.persist) {
      return null;
    }
    return withFallback(
      () => {
        const stored = this.win?.localStorage?.getItem(STORE_KEY);
        if (
          stored != null &&
          stored !== '' &&
          Number.isInteger(+stored) &&
          Boolean(RUBY_SPEEDS[+stored])
        ) {
          return +stored;
        }
        return null;
      },
      () => null,
    );
  }
}
