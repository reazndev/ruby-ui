import { DOCUMENT, Injectable, computed, effect, inject, signal } from '@angular/core';
import { RU_BOUNCE, springEasing } from './spring';

export * from './spring';

/** Speed steps: Instant plus three speeds. The index is the value stored in `data-speed`. */
export const RU_SPEEDS = [
  { name: 'Instant', factor: 0 },
  { name: 'Swift', factor: 0.55 },
  { name: 'Default', factor: 0.875 },
  { name: 'Calm', factor: 1.35 },
] as const;

/** Index of Default in RU_SPEEDS. */
const DEFAULT_SPEED = 2;

/** Base durations in ms at speed ×1. CSS mirrors them as `--t-*` tokens. */
export const RU_DURATION = { press: 90, hover: 150, move: 260, enter: 320, morph: 480 } as const;

export const RU_EASE = {
  out: 'cubic-bezier(.23, 1, .32, 1)',
  io: 'cubic-bezier(.65, 0, .35, 1)',
} as const;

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
export class RuMotion {
  private readonly doc = inject(DOCUMENT);
  private readonly win = this.doc.defaultView;
  private readonly reduce = this.win?.matchMedia?.(REDUCE);
  private readonly current = signal(this.systemSpeed());

  /** Index into RU_SPEEDS. Change it with `setSpeed()`. */
  readonly speed = this.current.asReadonly();
  readonly factor = computed(() => RU_SPEEDS[this.speed()].factor);
  readonly instant = computed(() => this.factor() === 0);
  /** The calm spring (`--ease-spring`) as a CSS `linear()` easing string. */
  readonly spring = springEasing(RU_BOUNCE.calm);
  /** The bouncy spring (`--ease-bounce`, ~10% overshoot) for toggles, accordions and playful moves. */
  readonly bouncy = springEasing(RU_BOUNCE.bouncy);

  constructor() {
    effect(() => {
      this.doc.documentElement.dataset['speed'] = String(this.speed());
    });
    this.reduce?.addEventListener('change', () => {
      if (!this.chosen()) this.current.set(this.systemSpeed());
    });
  }

  /** The user picked a speed: apply it, remember it, and let it beat reduced motion this session. */
  setSpeed(index: number): void {
    if (!RU_SPEEDS[index]) return;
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
      if (stored != null && stored !== '' && Number.isInteger(+stored) && RU_SPEEDS[+stored]) return +stored;
    } catch {}
    return this.reduce?.matches ? 0 : DEFAULT_SPEED;
  }
}
