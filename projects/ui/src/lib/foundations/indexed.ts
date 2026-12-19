/** Unlike Array.at, a negative index means no item, including -1 from findIndex. */
export function itemAt<T>(items: readonly T[], index: number): T | undefined {
  return items[index];
}
