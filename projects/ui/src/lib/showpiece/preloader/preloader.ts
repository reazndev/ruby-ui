import {
  afterNextRender,
  computed,
  DestroyRef,
  Directive,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';

import { RubyMotion } from '../../foundations/motion/motion';
import { injectRubyLabels } from '../../services/labels';

/** `intro` plays whatever the progress; `wait` holds until progress reaches 1; `exit` reveals the page. */
export type RubyPreloaderPhase = 'intro' | 'wait' | 'exit' | 'done';

/** Without a bound `progress`, it steps through these values over the intro, like a real load. */
const SIMULATED = [
  [0.1, 0.06],
  [0.2, 0.18],
  [0.34, 0.31],
  [0.46, 0.47],
  [0.6, 0.62],
  [0.74, 0.77],
  [0.88, 0.91],
  [1, 1],
] as const;

/**
 * The lifecycle every preloader shares: an intro, a hold until `progress` reaches 1, an exit, then
 * `(done)`. It covers its positioned parent; give it `position: fixed` to cover the page. At
 * Instant there is no motion: with no bound progress it is done at once, otherwise it shows still
 * until progress reaches 1 and then disappears.
 */
@Directive({
  host: {
    role: 'progressbar',
    '[attr.aria-label]': 'labels.loading',
    'aria-valuemin': '0',
    'aria-valuemax': '100',
    '[attr.aria-valuenow]': 'percent()',
    '[attr.data-phase]': 'phase()',
  },
})
export abstract class RubyPreloader {
  protected readonly labels = injectRubyLabels();
  /** Load progress 0..1. Leave unset to simulate a load over the intro. */
  readonly progress = input<number | null>(null);
  readonly done = output<void>();

  readonly phase = signal<RubyPreloaderPhase>('intro');
  /** Progress on show, 0..1. */
  protected readonly value = signal(0);
  protected readonly percent = computed(() => Math.round(this.value() * 100));
  protected readonly motion = inject(RubyMotion);

  /** Base ms at speed ×1. */
  protected abstract readonly introBase: number;
  protected abstract readonly exitBase: number;
  /** Base ms to hold the finished state before the exit starts. */
  protected readonly holdBase: number = 0;

  private timers: Array<ReturnType<typeof setTimeout>> = [];
  private leaving = false;

  constructor() {
    afterNextRender(() => this.play());
    effect(() => {
      const bound = this.progress();
      if (bound === null) {
        return;
      }
      this.value.set(Number.isFinite(bound) ? Math.min(1, Math.max(0, bound)) : 1);
      untracked(() => this.phase() === 'wait' && this.value() >= 1 && this.exit());
    });
    inject(DestroyRef).onDestroy(() => this.clear());
  }

  /** Plays from the top, for example on a route change. */
  play(): void {
    this.clear();
    const bound = this.progress() !== null;
    if (!bound) {
      this.value.set(0);
    }
    if (this.motion.instant()) {
      this.phase.set('wait');
      this.onStill();
      if (!bound) {
        this.value.set(1);
      }
      if (this.value() >= 1) {
        this.finish();
      }
      return;
    }
    this.phase.set('intro');
    const intro = this.motion.ms(this.introBase);
    this.onIntro(intro);
    if (!bound) {
      SIMULATED.forEach(([at, v]) => this.after(intro * at, () => this.value.set(v)));
    }
    this.after(intro, () => {
      this.phase.set('wait');
      if (this.value() >= 1) {
        this.exit();
      }
    });
  }

  /** Starts the intro motion; `duration` is already scaled by the speed. */
  protected onIntro(_duration: number): void {
    // A hook for subclasses.
  }
  /** Shows the resting state with no motion (Instant). */
  protected onStill(): void {
    // A hook for subclasses.
  }
  /** Starts the exit motion; `duration` is already scaled by the speed (0 at Instant). */
  protected onExit(_duration: number): void {
    // A hook for subclasses.
  }

  /** Runs `fn` after `ms`, cancelled when the preloader replays or is destroyed. */
  protected after(ms: number, fn: () => void): void {
    this.timers.push(setTimeout(fn, ms));
  }

  private exit(): void {
    if (this.leaving) {
      return;
    }
    this.leaving = true;
    this.after(this.motion.ms(this.holdBase), () => {
      this.phase.set('exit');
      const duration = this.motion.ms(this.exitBase);
      this.onExit(duration);
      this.after(duration, () => this.finish());
    });
  }

  private finish(): void {
    this.phase.set('done');
    this.done.emit();
  }

  private clear(): void {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    this.leaving = false;
  }
}
