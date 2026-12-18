import {
  CSP_NONCE,
  DOCUMENT,
  Injectable,
  InjectionToken,
  inject,
  provideAppInitializer,
  signal,
} from '@angular/core';
import { RubyFeature, makeRubyFeature } from '../config/config';
import { upsertManagedStyle } from '../config/style-tag';
import { PALETTE_BASE } from './palette-base';
import type { RubyThemeMode } from './theme';

/*
 * Turns a brand accent and a ground into token overrides for both themes.
 *
 * - The accent becomes a 100–1000 scale that replaces ruby, built with the steps of
 *   `tools/tokens/palette.js`; step 700 is the exact accent.
 * - Every neutral hex in the theme takes the ground's hue and chroma, so the grays and the layers
 *   lean the way the ground does. In the theme that matches the ground's lightness, the layer
 *   surfaces also shift in lightness, so the page ground is the given color.
 */

export interface RubyPaletteConfig {
  /** Brand accent color as `#rrggbb`. Default `'#a50f18'`. */
  readonly accent?: `#${string}` | null;
  /** Neutral ground tint as `#rrggbb`. Default warm neutral (`#eceae6` light / `#161513` dark). */
  readonly ground?: `#${string}` | null;
}

type Lch = readonly [l: number, c: number, h: number];

const STEPS = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000] as const;
const STEP_L: Record<RubyThemeMode, readonly (number | null)[]> = {
  light: [0.975, 0.962, 0.94, 0.91, 0.85, 0.74, null, null, 0.5, 0.27],
  dark: [0.215, 0.245, 0.285, 0.315, 0.37, 0.6, null, null, 0.76, 0.965],
};
const STEP_C: Record<RubyThemeMode, readonly number[]> = {
  light: [0.07, 0.1, 0.16, 0.25, 0.4, 0.62, 1, 1, 0.85, 0.45],
  dark: [0.13, 0.17, 0.24, 0.29, 0.36, 0.75, 1, 1, 0.62, 0.12],
};
/** Below this chroma a theme color counts as neutral and follows the ground. */
const NEUTRAL = 0.03;
/** The most chroma the neutrals take from the ground, so they stay neutrals. */
const TINT_MAX = 0.045;
/** How far the layers may move in lightness toward the ground. */
const SHIFT_MAX = 0.1;
/**
 * Layer paint: follows the ground in lightness too. The lowered wells come in context variants
 * (`--deep-n1-top`, `--raised-l-n1-bg`), so the prefix is optional.
 */
const LAYER = /^--((ground|deep|raised|raised-deep)-)?(l-|bg-|[pnsf][12]-|g0-)/;
const HEX = /#[\da-f]{6}\b/gi;
const STYLE_ID = 'ruby-palette';

/** Only plain `#rrggbb` reaches the stylesheet. */
const isHex = (value: unknown): value is string => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value);

const toLin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLin = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));

function toLch(hex: string): Lch {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [toLin(n >> 16), toLin((n >> 8) & 255), toLin(n & 255)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}

function rgb([L, C, H]: Lch): number[] {
  const h = (H * Math.PI) / 180;
  const [a, b] = [C * Math.cos(h), C * Math.sin(h)];
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

/** OKLCH to `#rrggbb`, dropping chroma until the color fits in sRGB. */
function toHex([L, C, H]: Lch): string {
  let c = C;
  let out = rgb([L, c, H]);
  while (c > 0 && !out.every((v) => v >= -1e-4 && v <= 1 + 1e-4)) out = rgb([L, (c = Math.max(0, c - 0.002)), H]);
  return (
    '#' +
    out
      .map((v) =>
        Math.round(fromLin(Math.min(1, Math.max(0, v))) * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}

const luminance = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * toLin(n >> 16) + 0.7152 * toLin((n >> 8) & 255) + 0.0722 * toLin(n & 255);
};

/** `#rrggbb` as the space-separated channels that `rgb(var(--ink) / a)` takes. */
const toTriplet = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(' ');
const fromTriplet = (triplet: string) =>
  '#' + triplet.split(' ').map((n) => Number(n).toString(16).padStart(2, '0')).join('');

/** The ruby tokens rebuilt from the accent for one mode. */
function accentTokens(accent: string, mode: RubyThemeMode): [string, string][] {
  const [L, C, H] = toLch(accent);
  const scale = STEPS.map((step, i): [string, string] => {
    if (step === 700) return [`--ruby-${step}`, accent];
    const l = step === 800 ? L - (L > 0.75 ? 0.04 : 0.06) : STEP_L[mode][i]!;
    return [`--ruby-${step}`, toHex([l, C * STEP_C[mode][i], H])];
  });
  const deep = toHex([Math.max(0.2, L - 0.16), C, H]);
  const onWhite = 1.05 / (luminance(accent) + 0.05) >= (luminance(accent) + 0.05) / 0.0555;
  return [
    ...scale,
    // Lighter than step 700, and light enough for dark-mode accent text, which mixes it with white.
    ['--ruby-bright', toHex([Math.min(0.92, Math.max(0.62, L + 0.1)), C * 1.1, H])],
    ['--ruby-deep', deep],
    ['--ruby-on', onWhite ? '#ffffff' : '#111111'],
    ['--pri-fg', onWhite ? '#ffffff' : '#111111'],
    ['--pri-ink', toTriplet(deep)],
  ];
}

/** Every neutral source token of one mode that changes when it leans toward the ground. */
function neutralTokens(ground: string, mode: RubyThemeMode): [string, string][] {
  const base = PALETTE_BASE[mode];
  const [gL, gC, gH] = toLch(ground);
  const tint = Math.min(gC, TINT_MAX);
  const groundMode: RubyThemeMode = gL > 0.6 ? 'light' : 'dark';
  const shift = groundMode === mode ? clamp(gL - toLch(base['--l-0-bg'])[0], SHIFT_MAX) : 0;
  const lean = (hex: string, layer: boolean) => {
    const [l, c] = toLch(hex);
    return c > NEUTRAL ? hex : toHex([layer ? Math.min(1, Math.max(0, l + shift)) : l, tint, gH]);
  };
  return Object.entries(base)
    .map(([name, value]): [string, string] => {
      // Light shadows and hairlines are a warm ink; dark ones stay black.
      if (name === '--ink') return [name, mode === 'light' ? toTriplet(lean(fromTriplet(value), false)) : value];
      return [name, value.replace(HEX, (hex) => lean(hex, LAYER.test(name)))];
    })
    .filter(([name, value]) => value !== base[name]);
}

/**
 * The stylesheet `withRubyPalette` writes, for the same selectors as the library's themes, so it
 * wins in light, dark and system dark. Pure, so it also runs on the server or in a build script
 * that writes a static file for a strict CSP without nonces. Values that are not `#rrggbb` are
 * ignored; with neither color set it returns an empty string.
 */
export function paletteCss({ accent, ground }: RubyPaletteConfig): string {
  const brand = isHex(accent) ? accent : null;
  const neutral = isHex(ground) ? ground : null;
  if (!brand && !neutral) return '';
  const changed = (mode: RubyThemeMode) =>
    new Map([...(neutral ? neutralTokens(neutral, mode) : []), ...(brand ? accentTokens(brand, mode) : [])]);
  const modes = { light: changed('light'), dark: changed('dark') };
  // Both blocks set the same names. `:root` matches the light block too, after the library's dark
  // rule, so a name set only for light would leak into dark.
  const names = [...new Set([...modes.light.keys(), ...modes.dark.keys()])];
  const block = (mode: RubyThemeMode) =>
    names
      .map((name) => [name, modes[mode].get(name) ?? PALETTE_BASE[mode][name]] as const)
      .filter(([, value]) => value)
      .map(([name, value]) => `  ${name}: ${value};`)
      .join('\n');
  const light = block('light');
  const dark = block('dark');
  return `:root, [data-theme='light'] {\n${light}\n}\n[data-theme='dark'] {\n${dark}\n}\n@media (prefers-color-scheme: dark) {\n  :root:not([data-theme='light']) {\n${dark}\n  }\n}\n`;
}

/** The palette passed to `withRubyPalette`. */
const RUBY_PALETTE = new InjectionToken<RubyPaletteConfig>('RUBY_PALETTE', { providedIn: 'root', factory: () => ({}) });

/**
 * The brand and ground colors, live. Writes them into `<style id="ruby-palette">` at the end of
 * `<head>` (created only once a color is set) and bumps `data-ruby-palette` on <html> on every
 * change, so canvas effects read the new colors.
 *
 *   inject(RubyPalette).set({ accent: '#2563eb', ground: '#f8fafc' });
 */
@Injectable({ providedIn: 'root' })
export class RubyPalette {
  private readonly initial = inject(RUBY_PALETTE);
  private readonly doc = inject(DOCUMENT);
  private readonly nonce = inject(CSP_NONCE, { optional: true });
  private readonly current = signal<Readonly<RubyPaletteConfig>>(this.initial);
  private version = 0;

  /** The colors in effect. */
  readonly palette = this.current.asReadonly();

  constructor() {
    this.write();
  }

  /** Replaces both colors; leave one out to keep the library's default for it. */
  set(palette: RubyPaletteConfig): void {
    this.current.set(palette);
    this.write();
    // setAttribute, not dataset: the server DOM has no dataset.
    this.doc.documentElement.setAttribute('data-ruby-palette', String(++this.version));
  }

  /** Goes back to the colors passed to `withRubyPalette`. */
  reset(): void {
    this.set(this.initial);
  }

  private write(): void {
    upsertManagedStyle(this.doc, STYLE_ID, paletteCss(this.current()), this.nonce);
  }
}

/**
 * Brand and ground colors for the whole app, for `provideRuby`. The accent rebuilds the ruby scale
 * and the primary paint; the ground tints every neutral and layer. Server rendering writes the
 * stylesheet into the HTML, so the first frame has the colors.
 *
 *   provideRuby({}, withRubyPalette({ accent: '#2563eb' }))
 */
export function withRubyPalette(palette: RubyPaletteConfig): RubyFeature<'palette'> {
  return makeRubyFeature('palette', [
    { provide: RUBY_PALETTE, useValue: palette },
    provideAppInitializer(() => {
      inject(RubyPalette);
    }),
  ]);
}
