import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  computed,
  DestroyRef,
  Directive,
  inject,
  type ModelSignal,
  signal,
  type Signal,
  untracked,
} from '@angular/core';
import { injectDialogRef } from 'ng-primitives/dialog';

import { dayKey } from './dates';
import { type RubySegmentSpec } from './segments';
import { RubyIconButton } from '../actions/button';
import { RubyList, RubyListItem } from '../display/list';
import { type RubyLabels } from '../foundations/config/labels';
import { rubyDateFormat } from '../foundations/config/locale';
import { RUBY_CONFIG } from '../foundations/config/tokens';
import { isNonZero } from '../foundations/numeric';
import { nonEmpty } from '../foundations/text';
import { RubyIcon } from '../icons/icon';
import { RubyDialogTrigger } from '../overlays/dialog';
import { RubyDrawer } from '../overlays/drawer';
import { RubyPopover, RubyPopoverTrigger } from '../overlays/popover';

/** True below `px` wide, where pickers open a bottom sheet instead of a popover. */
export function narrowScreen(px = 560): Signal<boolean> {
  const query = typeof matchMedia === 'function' ? matchMedia(`(max-width: ${px}px)`) : null;
  const narrow = signal(query?.matches === true);
  const update = (e: MediaQueryListEvent) => narrow.set(e.matches);
  query?.addEventListener('change', update);
  inject(DestroyRef).onDestroy(() => query?.removeEventListener('change', update));
  return narrow.asReadonly();
}

/** A date-only ISO value means local midnight, as if the user had picked that day. */
export function formDate(value: Date | string | null | undefined): Date | undefined {
  if (value instanceof Date) {
    return Number.isFinite(value.getTime()) ? value : undefined;
  }
  if (typeof value !== 'string') {
    return undefined;
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/.exec(value);
  if (!match) {
    return undefined;
  }
  const day = new Date(value.slice(0, 10) + 'T00:00:00');
  if (day.getDate() !== Number(match[3])) {
    return undefined;
  }
  return value.length === 10 ? day : formDate(new Date(value));
}

interface DateLimits {
  min(): Date | undefined;
  max(): Date | undefined;
  dateDisabled(): (date: Date) => boolean;
}

export function blocked(limits: DateLimits, date: Date | undefined): boolean {
  if (!date) {
    return false;
  }
  const min = limits.min();
  const max = limits.max();
  return (
    (!!min && dayKey(date) < dayKey(min)) ||
    (!!max && dayKey(date) > dayKey(max)) ||
    limits.dateDisabled()(date)
  );
}

/**
 * The options a date trigger formats its text with: its own `displayFormat`, else
 * `provideRuby({ dates: { displayFormat } })`, else the component's built-in format.
 */
export function displayFormat(
  own: () => Intl.DateTimeFormatOptions | undefined,
  builtIn: Intl.DateTimeFormatOptions,
): Signal<Intl.DateTimeFormatOptions> {
  const app = inject(RUBY_CONFIG).dates?.displayFormat;
  return computed(() => own() ?? app ?? builtIn);
}

/** What the open state drives: the popover trigger, or the sheet trigger and its close. */
interface PickerOverlay {
  show(): unknown;
  hide(): unknown;
}

/**
 * Keeps a picker's `open` model and its popover or sheet in step, both ways. Returns the handler
 * for the overlay's own open and close events.
 */
export function syncOpen(
  open: ModelSignal<boolean>,
  disabled: Signal<boolean>,
  overlay: () => PickerOverlay | undefined,
): (shown: boolean) => void {
  const shown = signal(false);
  afterRenderEffect(() => {
    const want = open() && !disabled();
    const target = overlay();
    if (!target || want === shown()) {
      return;
    }
    untracked(() => {
      Promise.resolve(want ? target.show() : target.hide()).catch((error: unknown) =>
        reportError(error),
      );
    });
  });
  return (value) => {
    shown.set(value);
    open.set(value);
  };
}

/** Marks a picker's sheet, so the picker can close it when `open` turns false. */
@Directive({ selector: '[rubyPickSheet]' })
export class RubyPickSheet {
  private readonly ref = injectDialogRef();

  close(): Promise<void> {
    return this.ref.close();
  }
}

/** How the locale writes a numeric date. */
const numericDate = (locale: string): Intl.DateTimeFormatPart[] =>
  rubyDateFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }).formatToParts(
    new Date(2026, 10, 19),
  );

/** Forces the parts of an Arabic date to read from the right. */
const RIGHT_TO_LEFT_MARK = '\u200f';

/**
 * Which way the locale reads a numeric date. Hebrew and Persian write one left to right inside
 * right-to-left text; Arabic marks it to read from the right.
 */
export const dateDirection = (locale: string): 'ltr' | 'rtl' =>
  numericDate(locale).some((p) => p.value.includes(RIGHT_TO_LEFT_MARK)) ? 'rtl' : 'ltr';

/** Day, month and year segments in the locale's order. */
export function dateSpecs(locale: string, labels: RubyLabels): RubySegmentSpec[] {
  const parts = numericDate(locale);
  const order = parts
    .filter((p) => p.type === 'day' || p.type === 'month' || p.type === 'year')
    .map((p) => p.type);
  const sep = nonEmpty(parts.find((p) => p.type === 'literal')?.value.trim()) ?? '/';
  const spec: Record<string, RubySegmentSpec> = {
    day: {
      key: 'd',
      label: labels.day,
      min: 1,
      max: 31,
      digits: 2,
      placeholder: labels.dayPlaceholder,
    },
    month: {
      key: 'm',
      label: labels.month,
      min: 1,
      max: 12,
      digits: 2,
      placeholder: labels.monthPlaceholder,
    },
    year: {
      key: 'y',
      label: labels.year,
      min: 1,
      max: 9999,
      digits: 4,
      placeholder: labels.yearPlaceholder,
    },
  };
  return order.map((type, i) => ({
    ...spec[type],
    separator: i < order.length - 1 ? sep : undefined,
  }));
}

function partOf(d: Date, key: string): number {
  if (key === 'd') {
    return d.getDate();
  }
  if (key === 'm') {
    return d.getMonth() + 1;
  }
  return d.getFullYear();
}

/** The segment values that spell a date, or empty segments without one. */
export function dateParts(
  specs: readonly RubySegmentSpec[],
  value: Date | undefined,
): Array<number | null> {
  return specs.map((s) => (value ? partOf(value, s.key) : null));
}

/** The date the segments spell, or undefined while one is missing, invalid or outside the limits. */
export function segmentsDate(
  specs: readonly RubySegmentSpec[],
  parts: ReadonlyArray<number | null>,
  limits: DateLimits,
): Date | undefined {
  const get = (key: string) => parts[specs.findIndex((s) => s.key === key)] ?? null;
  const [day, month, year] = [get('d'), get('m'), get('y')];
  if (
    year === null ||
    year < 1000 ||
    day === null ||
    month === null ||
    !isNonZero(day) ||
    !isNonZero(month)
  ) {
    return undefined;
  }
  const date = new Date(year, month - 1, day);
  return date.getDate() === day && !blocked(limits, date) ? date : undefined;
}

export const OVERLAY_IMPORTS = [
  NgTemplateOutlet,
  RubyPopover,
  RubyPopoverTrigger,
  RubyDialogTrigger,
  RubyDrawer,
  RubyIcon,
  RubyIconButton,
  RubyList,
  RubyListItem,
  RubyPickSheet,
] as const;
