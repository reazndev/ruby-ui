import { LOCALE_ID, Pipe, PipeTransform, inject } from '@angular/core';

export type RuTimeInput = Date | string | number;
export type RuRelativeStyle = 'long' | 'short' | 'narrow';

const UNITS: readonly (readonly [Intl.RelativeTimeFormatUnit, number])[] = [
  ['year', 365 * 86400],
  ['month', 30 * 86400],
  ['week', 7 * 86400],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
];

/** "2h ago", "yesterday", "in 3 days": the largest unit that fits, rounded. */
export function relativeTime(value: RuTimeInput, now = Date.now(), style: RuRelativeStyle = 'narrow', locale = 'en'): string {
  const seconds = (new Date(value).getTime() - now) / 1000;
  const [unit, size] = UNITS.find(([, s]) => Math.abs(seconds) >= s) ?? UNITS[UNITS.length - 1];
  const amount = Math.abs(seconds) < 45 ? 0 : Math.round(seconds / size);
  return new Intl.RelativeTimeFormat(locale, { style, numeric: 'auto' }).format(amount, unit);
}

/**
 * Formats a date relative to now. Pure: it updates when the value changes, not as time passes.
 *
 *   {{ pushedAt | ruRelativeTime }}            2h ago
 *   {{ pushedAt | ruRelativeTime: 'long' }}    2 hours ago
 */
@Pipe({ name: 'ruRelativeTime' })
export class RuRelativeTimePipe implements PipeTransform {
  private readonly locale = inject(LOCALE_ID);

  transform(value: RuTimeInput | null | undefined, style: RuRelativeStyle = 'narrow'): string {
    return value == null ? '' : relativeTime(value, Date.now(), style, this.locale);
  }
}
