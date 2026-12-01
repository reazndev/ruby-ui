import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { RuSlidingNumber } from '../effects/sliding-number';
import { RuLayer, RuShape } from '../foundations/shape';

/** Which units show. `auto` drops leading units that are zero for the whole run (days, then hours). */
export type RuCountdownFormat = 'auto' | 'dhms' | 'hms' | 'ms';

/** `inline`: digits in the text flow with colons. `tiles`: one raised tile per unit with its name under it. */
export type RuCountdownLook = 'inline' | 'tiles';

/** A unit of time the countdown can show. */
export type RuCountdownUnit = 'd' | 'h' | 'm' | 's';
type Unit = RuCountdownUnit;

const MS: Record<Unit, number> = { d: 86_400_000, h: 3_600_000, m: 60_000, s: 1000 };
/** Largest value per unit, so wrapping columns roll the short way (59 → 00, not through 60–99). */
const MAX: Record<Unit, number | undefined> = { d: undefined, h: 23, m: 59, s: 59 };
const NAMES: Record<Unit, [string, string]> = { d: ['day', 'days'], h: ['hour', 'hours'], m: ['minute', 'minutes'], s: ['second', 'seconds'] };
const TWO_DIGITS: Intl.NumberFormatOptions = { minimumIntegerDigits: 2, useGrouping: false };

const toTime = (v: Date | number | string | null | undefined): number | null => {
  if (v === null || v === undefined || v === '') return null;
  const t = v instanceof Date ? v.getTime() : typeof v === 'number' ? v : Date.parse(v);
  return Number.isFinite(t) ? t : null;
};

/** Splits a span of time into whole units, largest first, rounding up to the next second. */
function split(ms: number, units: readonly Unit[]): Record<Unit, number> {
  let rest = Math.ceil(Math.max(0, ms) / 1000) * 1000;
  const out = { d: 0, h: 0, m: 0, s: 0 };
  for (const u of units) {
    out[u] = Math.floor(rest / MS[u]);
    rest -= out[u] * MS[u];
  }
  return out;
}

/** "2 hours, 5 minutes": the words a screen reader reads, largest two units that are not zero. */
function spoken(ms: number): string {
  const parts = split(ms, ['d', 'h', 'm', 's']);
  const words = (['d', 'h', 'm', 's'] as const)
    .filter((u) => parts[u] > 0)
    .slice(0, 2)
    .map((u) => `${parts[u]} ${NAMES[u][parts[u] === 1 ? 0 : 1]}`);
  return words.join(', ') || '0 seconds';
}

/**
 * Counts down to a moment (`to`) or through a span of time (`duration`), each unit rolling with the
 * sliding number. A unit that wraps (00 → 59) keeps rolling down instead of spinning back up.
 *
 *   <ru-countdown [to]="launch" />                               days, hours, minutes, seconds
 *   <ru-countdown [duration]="5 * 60_000" format="ms" look="tiles" [paused]="paused()" (ended)="done()" />
 *
 * Screen readers get a `timer` that is not live, so it never announces each second. Its label says
 * the time left in words, updated each minute, and the end is announced once. The clock reads real
 * time, so a hidden tab or a slow frame never drifts it; it stops ticking while the tab is hidden.
 */
@Component({
  selector: 'ru-countdown',
  imports: [RuSlidingNumber, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-countdown',
    role: 'timer',
    'aria-live': 'off',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.data-look]': 'look()',
    '[attr.data-ended]': 'ended() ? "" : null',
    '[attr.data-paused]': 'paused() && !ended() ? "" : null',
  },
  template: `
    @for (u of units(); track u; let last = $last) {
      @if (look() === 'tiles') {
        <span class="ru-countdown-tile">
          <span class="ru-countdown-face" ruShape ruLayer="1">
            <ru-sliding-number [value]="parts()[u]" [format]="u === 'd' ? undefined : twoDigits" [max]="max[u]" [direction]="-1" [announce]="false" />
          </span>
          <span class="ru-countdown-unit" aria-hidden="true">{{ labels()[u] }}</span>
        </span>
      } @else {
        <ru-sliding-number [value]="parts()[u]" [format]="u === units()[0] ? undefined : twoDigits" [max]="u === units()[0] ? undefined : max[u]" [direction]="-1" [announce]="false" />
      }
      @if (!last) {
        <span class="ru-countdown-sep" aria-hidden="true">:</span>
      }
    }
  `,
  styleUrl: './countdown.scss',
})
export class RuCountdown {
  /** The moment to count down to: a Date, epoch milliseconds or an ISO string. Wins over `duration`. */
  readonly to = input<Date | number | string | null>(null);
  /** A span of time in milliseconds to count down from, starting when it is set (or when unpaused). */
  readonly duration = input<number | null>(null);
  /** Holds the clock. With `duration` it resumes from where it stopped; a `to` moment keeps moving. */
  readonly paused = input(false, { transform: booleanAttribute });
  readonly format = input<RuCountdownFormat>('auto');
  readonly look = input<RuCountdownLook>('inline');
  /** Unit names under the tiles. Defaults to English short names. */
  readonly unitLabels = input<Partial<Record<RuCountdownUnit, string>>>({});
  /** Words announced when the time runs out. */
  readonly endedText = input('Time is up');

  /** Fires once when the time runs out. */
  readonly end = output<void>({ alias: 'ended' });

  protected readonly twoDigits = TWO_DIGITS;
  protected readonly max = MAX;

  private readonly now = signal(Date.now());
  /** Duration mode: the moment the span runs out, or the time left while paused. */
  private readonly deadline = signal<number | null>(null);
  private readonly frozen = signal<number | null>(null);

  /** Milliseconds left. */
  readonly remaining = computed(() => {
    const to = toTime(this.to());
    if (to !== null) return Math.max(0, to - this.now());
    const frozen = this.frozen();
    if (frozen !== null) return frozen;
    const deadline = this.deadline();
    return deadline === null ? 0 : Math.max(0, deadline - this.now());
  });
  readonly ended = computed(() => this.remaining() <= 0 && (toTime(this.to()) !== null || this.deadline() !== null || this.frozen() !== null));

  /** The units shown; `auto` decides from the span the countdown started with, so it never drops a unit mid-run. */
  protected readonly units = computed<readonly Unit[]>(() => {
    const f = this.format();
    if (f === 'dhms') return ['d', 'h', 'm', 's'];
    if (f === 'hms') return ['h', 'm', 's'];
    if (f === 'ms') return ['m', 's'];
    const span = this.span();
    return span >= MS.d ? ['d', 'h', 'm', 's'] : span >= MS.h ? ['h', 'm', 's'] : ['m', 's'];
  });
  protected readonly parts = computed(() => split(this.remaining(), this.units()));
  protected readonly labels = computed(() => ({ d: 'days', h: 'hours', m: 'min', s: 'sec', ...this.unitLabels() }));
  /** Updated once a minute (and in the last minute, every ten seconds), so reading it is always close. */
  protected readonly ariaLabel = computed(() => {
    if (this.ended()) return this.endedText();
    const ms = this.remaining();
    const step = ms > MS.m ? MS.m : 10_000;
    return `${spoken(Math.ceil(ms / step) * step)} left`;
  });

  /** The span at the start of the run, which `auto` sizes the units by. */
  private readonly span = signal(0);
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const announcer = inject(LiveAnnouncer);
    // Duration mode: (re)start when the duration changes; pausing freezes the time left.
    effect(() => {
      const d = this.duration();
      untracked(() => {
        if (toTime(this.to()) !== null || d === null) return;
        this.frozen.set(null);
        this.deadline.set(Date.now() + d);
        this.span.set(d);
        if (this.paused()) this.hold(true);
      });
    });
    effect(() => {
      const p = this.paused();
      untracked(() => this.hold(p));
    });
    effect(() => {
      const to = toTime(this.to());
      if (to !== null) untracked(() => this.span.set(Math.max(0, to - Date.now())));
    });
    let wasEnded = false;
    effect(() => {
      const ended = this.ended();
      if (ended && !wasEnded) {
        untracked(() => {
          announcer.announce(this.endedText(), 'polite');
          this.end.emit();
        });
      }
      wasEnded = ended;
    });

    const tick = () => {
      this.now.set(Date.now());
      clearTimeout(this.timer);
      if (document.hidden || this.ended()) return;
      // Next whole second of time left, so every unit flips on the beat.
      const left = this.remaining();
      this.timer = setTimeout(tick, (left % 1000 || 1000) + 5);
    };
    const visible = () => !document.hidden && tick();
    afterNextRender(() => {
      tick();
      document.addEventListener('visibilitychange', visible);
    });
    // Restart the beat whenever the target, duration or pause changes.
    effect(() => {
      this.to();
      this.deadline();
      this.frozen();
      untracked(() => typeof document !== 'undefined' && tick());
    });
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.timer);
      document.removeEventListener('visibilitychange', visible);
    });
  }

  /** Starts a `duration` countdown over from the full span. */
  restart(): void {
    const d = this.duration();
    if (d === null) return;
    this.frozen.set(this.paused() ? d : null);
    this.deadline.set(Date.now() + d);
    this.span.set(d);
  }

  private hold(pause: boolean): void {
    if (toTime(this.to()) !== null) return;
    if (pause && this.frozen() === null && this.deadline() !== null) {
      this.frozen.set(Math.max(0, this.deadline()! - Date.now()));
    } else if (!pause && this.frozen() !== null) {
      this.deadline.set(Date.now() + this.frozen()!);
      this.frozen.set(null);
    }
  }
}
