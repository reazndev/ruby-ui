export type PlaygroundValues = Readonly<Record<string, unknown>>;

// Matches a binding to a playground value: [input]="value()", [(model)]="value" or [input]="value".
const BINDING = /\s+\[\(?([\w.-]+)\)?\]="(\w+)(?:\(\))?"/g;

function literal(input: string, value: unknown): string {
  return typeof value === 'string' ? ` ${input}="${value}"` : ` [${input}]="${JSON.stringify(value)}"`;
}

/**
 * Writes the playground template with the current values in place of the bindings. A value that
 * still equals its starting value is left out, the way a reader would leave a default unset,
 * unless its input is required.
 */
export function playgroundCode(
  template: string, values: PlaygroundValues, defaults: PlaygroundValues, required: ReadonlySet<string> = new Set(),
): string {
  return template.replace(BINDING, (binding, input: string, name: string) => {
    if (!(name in values)) return binding;
    const value = values[name];
    return value === defaults[name] && !required.has(input) ? '' : literal(input, value);
  });
}
