/**
 * Turns a site's ground and accent into token overrides for both themes.
 *
 * - The accent becomes a 100–1000 scale that replaces ruby, built with the steps of
 *   `tools/tokens/palette.js`; step 700 is the site's exact color.
 * - Every neutral hex in the theme takes the ground's hue and chroma, so the grays and the layers
 *   lean the way the site does. In the theme that matches the site's lightness, the layer surfaces
 *   also shift in lightness, so the ground is the site's own background.
 */

type Lch = readonly [l: number, c: number, h: number];
export type Mode = 'light' | 'dark';
/** Token name → value, as the theme defines it in one mode. */
export type Tokens = ReadonlyMap<string, string>;

const STEPS = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000] as const;
const STEP_L: Record<Mode, readonly (number | null)[]> = {
  light: [0.975, 0.962, 0.94, 0.91, 0.85, 0.74, null, null, 0.5, 0.27],
  dark: [0.215, 0.245, 0.285, 0.315, 0.37, 0.6, null, null, 0.76, 0.965],
};
const STEP_C: Record<Mode, readonly number[]> = {
  light: [0.07, 0.1, 0.16, 0.25, 0.4, 0.62, 1, 1, 0.85, 0.45],
  dark: [0.13, 0.17, 0.24, 0.29, 0.36, 0.75, 1, 1, 0.62, 0.12],
};
/** Below this chroma a theme color counts as neutral and follows the site's ground. */
const NEUTRAL = 0.03;
/** The most chroma the neutrals take from the ground, so they stay neutrals. */
const TINT_MAX = 0.045;
/** How far the layers may move in lightness toward the site's ground. */
const SHIFT_MAX = 0.1;
/**
 * Layer paint: follows the ground in lightness too. The lowered wells come in context variants
 * (`--deep-n1-top`, `--raised-l-n1-bg`), so the prefix is optional.
 */
const LAYER = /^--((ground|deep|raised|raised-deep)-)?(l-|bg-|[pnsf][12]-|g0-)/;
/**
 * The source tokens of the neutrals: the gray scale and the layer paint. Roles built on them
 * (`--fg`, `--page`, `--success-bg`) are left alone, so they resolve against the new values; the
 * tokens read here are computed, so a role would arrive as a fixed hex and stop following.
 */
const SOURCE = /^--(gray-\d+$|((ground|deep|raised|raised-deep)-)?(l-|bg-|[pnsf][12]-|g0-))/;
const HEX = /#[\da-f]{6}\b/gi;

const toLin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLin = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function toLch(hex: string): Lch {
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
export function toHex([L, C, H]: Lch): string {
  let c = C;
  let out = rgb([L, c, H]);
  while (c > 0 && !out.every((v) => v >= -1e-4 && v <= 1 + 1e-4))
    out = rgb([L, (c = Math.max(0, c - 0.002)), H]);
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

/** The ruby tokens rebuilt from the accent for one mode. */
function accentTokens(accent: string, mode: Mode): [string, string][] {
  const [L, C, H] = toLch(accent);
  const scale = STEPS.map((step, i): [string, string] => {
    if (step === 700) return [`--ruby-${step}`, accent];
    const l = step === 800 ? L - (L > 0.75 ? 0.04 : 0.06) : STEP_L[mode][i]!;
    return [`--ruby-${step}`, toHex([l, C * STEP_C[mode][i], H])];
  });
  const deep = toHex([Math.max(0.2, L - 0.16), C, H]);
  const deepRgb = parseInt(deep.slice(1), 16);
  const onWhite = 1.05 / (luminance(accent) + 0.05) >= (luminance(accent) + 0.05) / 0.0555;
  return [
    ...scale,
    // Lighter than step 700, and light enough for dark-mode accent text, which mixes it with white.
    ['--ruby-bright', toHex([Math.min(0.92, Math.max(0.62, L + 0.1)), C * 1.1, H])],
    ['--ruby-deep', deep],
    ['--ruby-on', onWhite ? '#ffffff' : '#111111'],
    ['--pri-fg', onWhite ? '#ffffff' : '#111111'],
    ['--pri-ink', `${deepRgb >> 16} ${(deepRgb >> 8) & 255} ${deepRgb & 255}`],
  ];
}

/** Every neutral token of one mode, leaning toward the ground. */
function neutralTokens(tokens: Tokens, ground: string, mode: Mode): [string, string][] {
  const [gL, gC, gH] = toLch(ground);
  const tint = Math.min(gC, TINT_MAX);
  const siteMode: Mode = gL > 0.6 ? 'light' : 'dark';
  const base = tokens.get('--l-0-bg');
  const shift =
    siteMode === mode && base?.startsWith('#') ? clamp(gL - toLch(base)[0], SHIFT_MAX) : 0;
  return [...tokens]
    .filter(([name]) => SOURCE.test(name))
    .map(([name, value]): [string, string] => {
      const moved = value.replace(HEX, (hex) => {
        const [l, c] = toLch(hex);
        if (c > NEUTRAL) return hex;
        return toHex([LAYER.test(name) ? Math.min(1, Math.max(0, l + shift)) : l, tint, gH]);
      });
      return [name, moved];
    })
    .filter(([name, value]) => value !== tokens.get(name));
}

const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));

/** A stylesheet that themes ruby-ui like the site, for the same selectors the library uses. */
export function paletteCss(
  base: Record<Mode, Tokens>,
  ground: string,
  accent: string | null,
): string {
  const changed = (mode: Mode) =>
    new Map([
      ...neutralTokens(base[mode], ground, mode),
      ...(accent ? accentTokens(accent, mode) : []),
    ]);
  const modes = { light: changed('light'), dark: changed('dark') };
  // Both blocks set the same names. `:root` matches the light block too, after the library's dark
  // rule, so a name set only for light would leak into dark.
  const names = [...new Set([...modes.light.keys(), ...modes.dark.keys()])];
  const block = (mode: Mode) =>
    names
      .map((name) => [name, modes[mode].get(name) ?? base[mode].get(name)] as const)
      .filter(([, value]) => value)
      .map(([name, value]) => `  ${name}: ${value};`)
      .join('\n');
  const light = block('light');
  const dark = block('dark');
  return `:root, [data-theme='light'] {\n${light}\n}\n[data-theme='dark'] {\n${dark}\n}\n@media (prefers-color-scheme: dark) {\n  :root:not([data-theme='light']) {\n${dark}\n  }\n}\n`;
}
