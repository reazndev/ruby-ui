import { DOCUMENT, Injectable, computed, effect, inject, signal } from '@angular/core';
import { RU_BOUNCE, springEasing } from './spring';

export * from './spring';

/** Speed steps: Instant plus five speeds. The index is the value stored in `data-speed`. */
export const RU_SPEEDS = [
  { name: 'Instant', factor: 0 },
  { name: 'Swift', factor: 0.55 },
  { name: 'Brisk', factor: 0.75 },
  { name: 'Default', factor: 1 },
  { name: 'Calm', factor: 1.35 },
  { name: 'Slow', factor: 1.8 },
] as const;

/** Base durations in ms at speed ×1. CSS mirrors them as `--t-*` tokens. */
export const RU_DURATION = { press: 90, hover: 150, move: 260, enter: 320, morph: 480 } as const;

export const RU_EASE = {
  out: 'cubic-bezier(.23, 1, .32, 1)',
  io: 'cubic-bezier(.65, 0, .35, 1)',
} as const;

const STORE_KEY = 'ru-speed';

/**
 * The global motion speed. Every duration in the library is a base value times `factor()`.
 * Reduced motion starts at Instant. Writes `data-speed` on <html>, which the SCSS tokens read.
 */
@Injectable({ providedIn: 'root' })
export class RuMotion {
  private readonly doc = inject(DOCUMENT);
  private readonly win = this.doc.defaultView;

  /** Index into RU_SPEEDS. */
  readonly speed = signal(this.initialSpeed());
  readonly factor = computed(() => RU_SPEEDS[this.speed()].factor);
  readonly instant = computed(() => this.factor() === 0);
  /** The calm spring (`--ease-spring`) as a CSS `linear()` easing string. */
  readonly spring = springEasing(RU_BOUNCE.calm);
  /** The bouncy spring (`--ease-bounce`, ~10% overshoot) for toggles, accordions and playful moves. */
  readonly bouncy = springEasing(RU_BOUNCE.bouncy);

  constructor() {
    effect(() => {
      const value = String(this.speed());
      this.doc.documentElement.dataset['speed'] = value;
      try {
        this.win?.localStorage.setItem(STORE_KEY, value);
      } catch {}
    });
  }

  /** Scales a base duration (ms at speed ×1) by the current speed. */
  ms(base: number): number {
    return base * this.factor();
  }

  private initialSpeed(): number {
    try {
      const stored = this.win?.localStorage.getItem(STORE_KEY);
      if (stored !== null && stored !== undefined && RU_SPEEDS[+stored]) return +stored;
    } catch {}
    return this.win?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 3;
  }
}
