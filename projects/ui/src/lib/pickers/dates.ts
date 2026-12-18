import { FactoryProvider, InjectionToken, inject } from '@angular/core';
import { NgpDatePickerFirstDayOfWeekNumber, injectDatePickerConfig, provideDatePickerConfig, transformToFirstDayOfWeekNumber } from 'ng-primitives/date-picker';
import { RUBY_CONFIG } from '../foundations/config/config';

/** Small date helpers for the calendar (native Date, local time). */

type DatePickerConfig = ReturnType<typeof injectDatePickerConfig>;
/** ng-primitives' config token; the package exports only the provider function. */
const CONFIG_TOKEN = (provideDatePickerConfig({})[0] as { provide: InjectionToken<DatePickerConfig> }).provide;

/**
 * The app's first day of the week: `provideDatePickerConfig`, else `provideRuby({ dates })`, else
 * Monday. 1 is Monday … 7 Sunday.
 */
export function appFirstDayOfWeek(): NgpDatePickerFirstDayOfWeekNumber {
  const own = inject(CONFIG_TOKEN, { optional: true, skipSelf: true })?.firstDayOfWeek;
  return transformToFirstDayOfWeekNumber(own ?? inject(RUBY_CONFIG).dates?.firstDayOfWeek ?? 1);
}

/**
 * The calendars provide the config themselves for a Monday default, so they hand on an app-level
 * one instead of hiding it.
 */
export const CALENDAR_CONFIG: FactoryProvider = { provide: CONFIG_TOKEN, useFactory: () => ({ firstDayOfWeek: appFirstDayOfWeek() }) };

/** A number that orders days and ignores the time of day. */
export const dayKey = (d: Date) => d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();

export const sameDay = (a: Date | null | undefined, b: Date | null | undefined) => !!a && !!b && dayKey(a) === dayKey(b);

export const addDays = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);

/** The first day of d's week; `firstDayOfWeek` is 1 (Monday) … 7 (Sunday), as in ng-primitives. */
export function startOfWeek(d: Date, firstDayOfWeek: number): Date {
  return addDays(d, -((d.getDay() - (firstDayOfWeek % 7) + 7) % 7));
}

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
