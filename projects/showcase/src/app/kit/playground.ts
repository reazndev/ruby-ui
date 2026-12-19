export type PlaygroundValues = Readonly<Record<string, unknown>>;

// Matches a binding to a playground value: [input]="value()", [(model)]="value" or [input]="value".
const BINDING = /(\s+)\[\(?([\w.-]+)\)?\]="(\w+)(?:\(\))?"/g;

// A start tag with one attribute per line, as `local/attributes-per-line` wraps it.
const WRAPPED_TAG = /^([ \t]*)<([\w-]+)((?:\n[ \t]+[^\s="/>]+(?:="[^"]*")?)+)(\s*\/?>[^\n]*)$/gm;

// The same limits as tools/lint/attributes.mjs.
const MAX_ATTRIBUTES = 3;
const PRINT_WIDTH = 100;

function literal(input: string, value: unknown): string {
  return typeof value === 'string'
    ? `${input}="${value}"`
    : `[${input}]="${JSON.stringify(value)}"`;
}

/** Puts a wrapped tag back on one line once leaving out defaults drops it to the limit. */
function unwrapShortTags(code: string): string {
  return code.replace(
    WRAPPED_TAG,
    (tag, indent: string, name: string, attributes: string, end: string) => {
      const list = attributes.trim().split(/\s*\n\s*/);
      const line = `${indent}<${name} ${list.join(' ')}${end}`;
      return list.length <= MAX_ATTRIBUTES && line.length <= PRINT_WIDTH ? line : tag;
    },
  );
}

/**
 * Writes the playground template with the current values in place of the bindings. A value that
 * still equals its starting value is left out, the way a reader would leave a default unset,
 * unless its input is required.
 */
export function playgroundCode(
  template: string,
  values: PlaygroundValues,
  defaults: PlaygroundValues,
  required: ReadonlySet<string> = new Set(),
): string {
  const code = template.replace(BINDING, (binding, space: string, input: string, name: string) => {
    if (!(name in values)) {
      return binding;
    }
    const value = values[name];
    return value === defaults[name] && !required.has(input) ? '' : space + literal(input, value);
  });
  return unwrapShortTags(code);
}
