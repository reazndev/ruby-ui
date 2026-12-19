export function nonEmpty(value: string | null | undefined): string | undefined {
  if (value === '' || value === null) {
    return undefined;
  }
  return value;
}
