/** Small date helpers for the calendar (native Date, local time). */

/** A number that orders days and ignores the time of day. */
export const dayKey = (d: Date) => d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();

export const sameDay = (a: Date | null | undefined, b: Date | null | undefined) => !!a && !!b && dayKey(a) === dayKey(b);

export const addDays = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);

/** The first day of d's week; `firstDayOfWeek` is 1 (Monday) … 7 (Sunday), as in ng-primitives. */
export function startOfWeek(d: Date, firstDayOfWeek: number): Date {
  return addDays(d, -((d.getDay() - (firstDayOfWeek % 7) + 7) % 7));
}

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
