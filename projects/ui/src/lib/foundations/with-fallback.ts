/** Recover from a synchronous failure. Rejected promises stay with the caller. */
export function withFallback<T, F>(read: () => T, recover: (cause: unknown) => F): T | F {
  try {
    return read();
  } catch (cause) {
    return recover(cause);
  }
}
