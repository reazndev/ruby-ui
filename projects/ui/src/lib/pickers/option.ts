import { RuIconData } from '../icons/format';
import { skeletonSamples } from '../feedback/auto-skeleton/auto-skeleton';
import { commandScore } from './command-score';

/** One choice in a listbox, select, combobox or multi-select. */
export interface RuPickOption<T = string> {
  readonly value: T;
  readonly label: string;
  readonly icon?: RuIconData;
  /** Quiet trailing text: a count, a shortcut, a secondary name. */
  readonly hint?: string;
  /** Extra words the search matches that are not in the label. */
  readonly keywords?: readonly string[];
  readonly disabled?: boolean;
}

const SAMPLE_LABELS = ['Sample option', 'A longer sample option', 'Sample', 'Another sample', 'Sample row'];
/** Matches no real value, so a sample row never shows as picked (not even next to an empty value). */
const SAMPLE_VALUE = Symbol('loading');

/**
 * Rows a loading list lays out under its skeleton (`[ruSkeleton]`). Disabled, so arrows, Enter
 * and clicks skip them while they show.
 */
export function loadingOptions<T>(): RuPickOption<T>[] {
  return skeletonSamples(SAMPLE_LABELS.length, (i) => ({ value: SAMPLE_VALUE as unknown as T, label: SAMPLE_LABELS[i], disabled: true }));
}

/** The options that match `query`, best first (cmdk ranking). An empty query keeps the order. */
export function rankOptions<T>(options: readonly RuPickOption<T>[], query: string): RuPickOption<T>[] {
  const q = query.trim();
  if (!q) return [...options];
  return options
    .map((option, i) => ({ option, i, score: commandScore(option.label, q, option.keywords) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map((r) => r.option);
}

/**
 * Type-ahead: typing letters quickly jumps to the next option whose label starts with them.
 * Returns a key handler that gives back the matched option, or null.
 */
export function typeahead<T>(options: () => readonly RuPickOption<T>[], current: () => T | null | undefined): (key: string) => RuPickOption<T> | null {
  let buffer = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (key) => {
    clearTimeout(timer);
    timer = setTimeout(() => (buffer = ''), 600);
    // Repeating one letter cycles through the options that start with it.
    buffer = buffer === key ? key : buffer + key;
    const q = buffer.toLowerCase();
    const list = options().filter((o) => !o.disabled);
    const start = list.findIndex((o) => o.value === current()) + (buffer.length === 1 ? 1 : 0);
    const ordered = [...list.slice(Math.max(0, start)), ...list.slice(0, Math.max(0, start))];
    return ordered.find((o) => o.label.toLowerCase().startsWith(q)) ?? null;
  };
}

/** A printable key without modifiers, i.e. one that types a character. */
export const isTypingKey = (e: KeyboardEvent) => e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey;
