import { skeletonSamples } from '../feedback/auto-skeleton/auto-skeleton';
import { commandScore } from '../foundations/command-score';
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

/**
 * Rows a loading list lays out under its skeleton (`[rubySkeleton]`). Disabled, so arrows, Enter
 * and clicks skip them while they show; each value is a fresh symbol, so it is a unique track key
 * and never matches a real value (a sample never shows as picked, not even next to an empty one).
 */
function loadingOptions<T>(): Array<RubyPickOption<T>> {
  return skeletonSamples(SAMPLE_LABELS.length, (i) => {
    const key: unknown = Symbol('loading');
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- The option directive requires T even for disabled skeleton rows that cannot emit a value.
    return { value: key as T, label: SAMPLE_LABELS[i], disabled: true };
  });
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

/** A printable key without modifiers, i.e. one that types a character. */
export const isTypingKey = (e: KeyboardEvent): boolean =>
  e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey;
