/** A blocked store or an unreadable value leaves the preference in memory for this visit. */
export function withStorage<T>(action: (storage: Storage) => T): T | undefined {
  try {
    return action(localStorage);
    // oxlint-disable-next-line preserve-caught-error -- Private browsing can deny storage. No error is rethrown.
  } catch {
    return undefined;
  }
}
