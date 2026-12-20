import type { RubyAppearance } from '@reazndev/ruby-ui';

export const APPEARANCE_KEY = 'sc-appearance';

/** A blocked store or an unreadable value leaves the preference in memory for this visit. */
export function withStorage<T>(action: (storage: Storage) => T): T | undefined {
  try {
    return action(localStorage);
    // oxlint-disable-next-line preserve-caught-error -- Private browsing can deny storage. No error is rethrown.
  } catch {
    return undefined;
  }
}

export function parseAppearance(value: unknown): RubyAppearance | null {
  return value === 'base' || value === 'ruby' ? value : null;
}

/** Restores a saved showcase appearance; missing, invalid or blocked storage falls back to Ruby. */
export function loadAppearance(): RubyAppearance {
  return withStorage((storage) => parseAppearance(storage.getItem(APPEARANCE_KEY))) ?? 'ruby';
}

export function saveAppearance(appearance: RubyAppearance): void {
  withStorage((storage) => storage.setItem(APPEARANCE_KEY, appearance));
}
