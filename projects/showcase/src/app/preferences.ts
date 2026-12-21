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

export const PACKAGE_MANAGER_KEY = 'sc-package-manager';
export const PACKAGE_MANAGERS = ['bun', 'npm'] as const;
export type PackageManager = (typeof PACKAGE_MANAGERS)[number];

export function parsePackageManager(value: unknown): PackageManager | null {
  return PACKAGE_MANAGERS.find((manager) => manager === value) ?? null;
}

/** Restores the package manager the docs' commands use; bun until the reader picks npm. */
export function loadPackageManager(): PackageManager {
  return (
    withStorage((storage) => parsePackageManager(storage.getItem(PACKAGE_MANAGER_KEY))) ?? 'bun'
  );
}

export function savePackageManager(manager: PackageManager): void {
  withStorage((storage) => storage.setItem(PACKAGE_MANAGER_KEY, manager));
}
