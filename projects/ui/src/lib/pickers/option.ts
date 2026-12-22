import {
  linkedSignal,
  type OutputEmitterRef,
  type Signal,
  type WritableSignal,
} from '@angular/core';

import { skeletonSamples } from '../feedback/auto-skeleton/auto-skeleton';
import { commandScore } from '../foundations/command-score';
import { keyOf } from '../foundations/dom';
import { nonEmpty } from '../foundations/text';
import { type RubyIconData } from '../icons/format';

/** One choice in a listbox, select, combobox or multi-select. */
export interface RubyPickOption<T = string> {
  readonly value: T;
  readonly label: string;
  /** Consecutive options with the same group share one heading. */
  readonly group?: string;
  readonly icon?: RubyIconData;
  /** Quiet trailing text: a count, a shortcut, a secondary name. */
  readonly hint?: string;
  /** Extra words the search matches that are not in the label. */
  readonly keywords?: readonly string[];
  readonly disabled?: boolean;
}

// Short, so a loading panel keeps the trigger's width instead of widening and then snapping back.
const SAMPLE_LABELS = ['Sample row', 'Longer sample', 'Sample', 'A sample row', 'Sample'];
const LOADING_KEY = 'ruby-loading-row';

/**
 * Rows a loading list lays out under its skeleton (`[rubySkeleton]`). Disabled, so arrows, Enter
 * and clicks skip them while they show; each value is a fresh symbol, so it is a unique track key
 * and never matches a real value (a sample never shows as picked, not even next to an empty one).
 */
function loadingOptions<T>(): Array<RubyPickOption<T>> {
  return skeletonSamples(SAMPLE_LABELS.length, (i) => {
    const key: unknown = Symbol(LOADING_KEY);
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- The option directive requires T even for disabled skeleton rows that cannot emit a value.
    return { value: key as T, label: SAMPLE_LABELS[i], disabled: true };
  });
}

/**
 * Runs a caller's `compareWith`, except on a loading row's placeholder value, which only matches
 * itself: the caller's function is typed for real values and may read their fields.
 */
export function compareValues<T>(compare: (a: T, b: T) => boolean, a: T, b: T): boolean {
  return isLoadingValue(a) || isLoadingValue(b) ? a === b : compare(a, b);
}

function isLoadingValue(value: unknown): boolean {
  return typeof value === 'symbol' && value.description === LOADING_KEY;
}

/** Loading rows never take part in filtering or selection. */
export function optionRows<T>(
  options: ReadonlyArray<RubyPickOption<T>>,
  query: string,
  loading: boolean,
): ReadonlyArray<RubyPickOption<T>> {
  if (loading) {
    return loadingOptions<T>();
  }
  return query !== '' ? rankOptions(options, query) : options;
}

/**
 * A row's accessible name when its visible text may differ from the label: grouped rows say their
 * group, and custom rows keep the option's label. Default rows name themselves. Pass `customRow`
 * false while loading, so skeleton rows never announce their sample labels.
 */
export function optionName(option: RubyPickOption<unknown>, customRow: boolean): string | null {
  const group = nonEmpty(option.group);
  if (group !== undefined) {
    return `${group}, ${option.label}`;
  }
  return customRow ? option.label : null;
}

/**
 * The option for each picked value, or undefined when no list has it. With `remember` on, a value
 * that left `options` keeps the option it last had, so a server that swaps the results, or a
 * loading list that empties them, does not blank the picked labels. A fresh option in `options`
 * always wins, then a remembered one, then one from `fallback` (the caller's `selectedOption`s for
 * values the first page of results does not hold). Only values that are still picked are remembered.
 */
export function pickedOptions<T>(
  options: () => ReadonlyArray<RubyPickOption<T>>,
  values: () => readonly T[],
  same: () => (a: T, b: T) => boolean,
  remember: () => boolean,
  fallback: () => ReadonlyArray<RubyPickOption<T>> = () => [],
): Signal<ReadonlyArray<RubyPickOption<T> | undefined>> {
  return linkedSignal<
    {
      options: ReadonlyArray<RubyPickOption<T>>;
      values: readonly T[];
      same: (a: T, b: T) => boolean;
      remember: boolean;
      fallback: ReadonlyArray<RubyPickOption<T>>;
    },
    ReadonlyArray<RubyPickOption<T> | undefined>
  >({
    source: () => ({
      options: options(),
      values: values(),
      same: same(),
      remember: remember(),
      fallback: fallback(),
    }),
    computation: (now, previous) => {
      const known = now.remember ? (previous?.value ?? []) : [];
      const find = (list: ReadonlyArray<RubyPickOption<T> | undefined>, v: T) =>
        list.find((o) => o !== undefined && now.same(o.value, v));
      return now.values.map((v) => find(now.options, v) ?? find(known, v) ?? find(now.fallback, v));
    },
  }).asReadonly();
}

/**
 * What a picker's list draws: `live` while it is open, and what it last drew while it closes.
 * Closing clears the search text, which would bring every row back for the exit.
 */
export function heldWhileClosing<V>(live: () => V, closing: () => boolean): Signal<V> {
  return linkedSignal<{ live: V; closing: boolean }, V>({
    source: () => ({ live: live(), closing: closing() }),
    computation: (now, previous) => (now.closing && previous ? previous.value : now.live),
  }).asReadonly();
}

/** The options that match `query`, best first (cmdk ranking). An empty query keeps the order. */
export function rankOptions<T>(
  options: ReadonlyArray<RubyPickOption<T>>,
  query: string,
): Array<RubyPickOption<T>> {
  const q = query.trim();
  if (q === '') {
    return [...options];
  }
  return options
    .map((option, i) => ({ option, i, score: commandScore(option.label, q, option.keywords) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => (a.score === b.score ? a.i - b.i : b.score - a.score))
    .map((r) => r.option);
}

/**
 * Type-ahead: typing letters quickly jumps to the next option whose label starts with them.
 * Returns a key handler that gives back the matched option, or null.
 */
export function typeahead<T>(
  options: () => ReadonlyArray<RubyPickOption<T>>,
  current: () => T | null | undefined,
): (key: string) => RubyPickOption<T> | null {
  let buffer = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (key) => {
    clearTimeout(timer);
    timer = setTimeout(() => (buffer = ''), 600);
    // Repeating one letter cycles through the options that start with it.
    buffer = buffer === key ? key : buffer + key;
    const q = buffer.toLowerCase();
    const list = options().filter((o) => o.disabled !== true);
    const start = list.findIndex((o) => o.value === current()) + (buffer.length === 1 ? 1 : 0);
    const ordered = [...list.slice(Math.max(0, start)), ...list.slice(0, Math.max(0, start))];
    return ordered.find((o) => o.label.toLowerCase().startsWith(q)) ?? null;
  };
}

/** No item for null or undefined, so a cleared value or a missing option picks nothing. */
export const listOf = <T>(item: T | null | undefined): T[] => (item == null ? [] : [item]);

/** Two labels that read the same, ignoring case but not accents. */
export const sameText = (a: string, b: string): boolean =>
  a.localeCompare(b, undefined, { sensitivity: 'accent' }) === 0;

/** A printable key without modifiers, i.e. one that types a character. */
export const isTypingKey = (e: KeyboardEvent): boolean =>
  keyOf(e).length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey;

/** Sets a picker's search text and reports it, once per change. */
export function updateQuery(
  query: WritableSignal<string>,
  change: OutputEmitterRef<string>,
  text: string,
): void {
  if (query() === text) {
    return;
  }
  query.set(text);
  change.emit(text);
}
