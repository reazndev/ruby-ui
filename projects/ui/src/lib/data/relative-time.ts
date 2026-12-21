import { isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  inject,
  Injectable,
  Pipe,
  type PipeTransform,
  PLATFORM_ID,
  signal,
} from '@angular/core';

import { injectRubyLocale } from '../foundations/config/locale';
import { isNonZero } from '../foundations/numeric';

export type RubyTimeInput = Date | string | number;
export type RubyRelativeStyle = 'long' | 'short' | 'narrow';

const UNITS: ReadonlyArray<readonly [Intl.RelativeTimeFormatUnit, number]> = [
  ['year', 365 * 86400],
  ['month', 30 * 86400],
  ['week', 7 * 86400],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
];

const formatters = new Map<string, Intl.RelativeTimeFormat>();

/** "2h ago", "yesterday", "in 3 days": the largest unit that fits, rounded. */
export function relativeTime(
  value: RubyTimeInput,
  now = Date.now(),
  style: RubyRelativeStyle = 'narrow',
  locale = 'en',
): string {
  const seconds = (new Date(value).getTime() - now) / 1000;
  if (!Number.isFinite(seconds)) {
    return '';
  }
  const fits = UNITS.findIndex(([, s]) => Math.abs(seconds) >= s);
  const index = fits < 0 ? UNITS.length - 1 : fits;
  // 59.6 minutes rounds to 60, which reads as one hour: a full larger unit takes over.
  const larger = UNITS[index - 1];
  const rounded = Math.round(Math.abs(seconds) / UNITS[index][1]) * UNITS[index][1];
  const [unit, size] = index > 0 && rounded >= larger[1] ? larger : UNITS[index];
  const amount = Math.abs(seconds) < 45 ? 0 : Math.round(seconds / size);
  const key = locale + ':' + style;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatters.set(
      key,
      (formatter = new Intl.RelativeTimeFormat(locale, { style, numeric: 'auto' })),
    );
  }
  return formatter.format(amount, unit);
}

/** Values closer to now than this keep ticking; older ones change too slowly to need it. */
const RECENT_MS = 86_400_000;
const TICK_MS = 30_000;

/**
 * One clock for every relative time on the page. The timer starts when the first recent value
 * reads it, and each tick re-renders only the views that read it.
 */
@Injectable({ providedIn: 'root' })
export class RubyRelativeClock {
  private readonly tick = signal(0);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  /** Subscribes the reading view to the next ticks. */
  track(): void {
    if (!isNonZero(this.timer) && this.browser) {
      this.timer = setInterval(() => this.tick.update((n) => n + 1), TICK_MS);
    }
    this.tick();
  }
}

/**
 * Formats a date relative to now. Values within a day of now refresh every 30 seconds on a shared
 * timer, so "now" turns into "1m ago" without a new value.
 *
 *   {{ pushedAt | rubyRelativeTime }}            2h ago
 *   {{ pushedAt | rubyRelativeTime: 'long' }}    2 hours ago
 */
@Pipe({ name: 'rubyRelativeTime', pure: false })
export class RubyRelativeTimePipe implements PipeTransform {
  private readonly locale = injectRubyLocale();
  private readonly clock = inject(RubyRelativeClock);

  transform(value: RubyTimeInput | null | undefined, style: RubyRelativeStyle = 'narrow'): string {
    if (value == null) {
      return '';
    }
    const now = Date.now();
    // Impure, so the template reads the clock on every run and keeps the dependency.
    if (Math.abs(new Date(value).getTime() - now) < RECENT_MS) {
      this.clock.track();
    }
    return relativeTime(value, now, style, this.locale());
  }
}
