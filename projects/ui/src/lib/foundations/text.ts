export function nonEmpty(value: string | null | undefined): string | undefined {
  if (value === '' || value === null) {
    return undefined;
  }
  return value;
}

/** The characters a reader sees: a flag, a family emoji or a letter with its accents is one. */
export const graphemes = (text: string): string[] =>
  Array.from(
    new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text),
    ({ segment }) => segment,
  );
