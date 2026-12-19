import { RUBY_ICON_POINTS, type RubyIconData, type RubyIconDrawing } from '@reazndev/ruby-ui/icons';

let all: Promise<RubyIconData[]> | undefined;

/**
 * Every icon, fetched as data (tools/icons/build.mjs writes icons.json). Importing RUBY_ICONS would
 * put the whole set, several MB, in the showcase's main bundle.
 */
export function loadIcons(): Promise<RubyIconData[]> {
  return (all ??= fetch(new URL('icons.json', document.baseURI)).then((r) => r.json()));
}

/** The export name of an icon: `rubyChevronDown` for `chevron-down`. */
export const exportName = (name: string): string =>
  'ruby' + name.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase());

// The packed format (projects/ui/src/lib/icons/format.ts): two characters per coordinate.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const PER_STROKE = RUBY_ICON_POINTS * 4;
const paths = new WeakMap<RubyIconDrawing, string[]>();
const r = (v: number) => Math.round(v * 100) / 100;

/**
 * SVG path data for each stroke of a drawing, for static previews: a grid of thousands of icons
 * draws plain paths instead of a morphing `ruby-icon` each.
 */
export function drawingPaths(drawing: RubyIconDrawing): string[] {
  let out = paths.get(drawing);
  if (!out) {
    const { data } = drawing;
    const at = (i: number) =>
      ((ALPHABET.indexOf(data[i]) << 6) | ALPHABET.indexOf(data[i + 1])) / 100 - 4;
    out = Array.from({ length: data.length / PER_STROKE }, (_, s) => {
      const base = s * PER_STROKE;
      let d = `M${r(at(base))} ${r(at(base + 2))}C`;
      for (let i = 4; i < PER_STROKE; i += 4) {
        d += `${r(at(base + i))} ${r(at(base + i + 2))} `;
      }
      return d.trimEnd();
    });
    paths.set(drawing, out);
  }
  return out;
}
