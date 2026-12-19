import { NgTemplateOutlet } from '@angular/common';
import { DestroyRef, inject, signal, type Signal } from '@angular/core';

import { dayKey } from './dates';
import { RubyList, RubyListItem } from '../display/list';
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

export const OVERLAY_IMPORTS = [
  NgTemplateOutlet,
  RubyPopover,
  RubyPopoverTrigger,
  RubyDialogTrigger,
  RubyDrawer,
  RubyIcon,
  RubyList,
  RubyListItem,
] as const;
