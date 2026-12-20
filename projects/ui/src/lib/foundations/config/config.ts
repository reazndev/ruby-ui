import { isPlatformBrowser } from '@angular/common';
import {
  CSP_NONCE,
  DOCUMENT,
  type EnvironmentProviders,
  inject,
  Injectable,
  isDevMode,
  makeEnvironmentProviders,
  PLATFORM_ID,
  provideAppInitializer,
  signal,
} from '@angular/core';

import type { RubyLabels } from './labels';
import { RubyLocaleState } from './locale';
import { upsertManagedStyle } from './style-tag';
import {
  RUBY_CONFIG,
  RUBY_LABELS_OVERRIDE,
  type RubyAppearance,
  type RubyConfigOptions,
  type RubyFeature,
  type RubyStyleConfig,
} from './tokens';
import { RubyMotion } from '../motion/motion';
import { RubyShapeAnimator } from '../shape/animator';
import { RubyPreferences } from '../theme/preferences';
import { RubyTheme } from '../theme/theme';

/**
 * Sets up ruby-ui for the whole app in one call: app-wide defaults in `config`, and opt-in
 * subsystems as `withRuby*` features. Call it once, in the root providers.
 *
 *   providers: [provideRuby({ style: { radius: '10px', density: 0.9 } })]
 */
export function provideRuby(
  config: RubyConfigOptions = {},
  ...features: readonly RubyFeature[]
): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: RUBY_CONFIG, useValue: config },
    // Always provided, so a later call without labels drops the labels of an earlier one.
    { provide: RUBY_LABELS_OVERRIDE, useValue: config.labels ?? {} },
    provideAppInitializer(() => {
      // Only the last provideRuby() call reaches RUBY_CONFIG, so an earlier call finds another config.
      const winner = inject(RUBY_CONFIG);
      if (winner !== config) {
        if (isDevMode()) {
          // oxlint-disable-next-line no-console -- Warn library consumers about invalid configuration only in Angular development mode.
          console.warn(
            '[ruby-ui] provideRuby() is called more than once; the last call wins. Merge them into one call.',
          );
        }
        return;
      }
      // Writes the style tag, data-theme and data-speed during bootstrap, so server-rendered HTML
      // carries them even before a component reads the theme or the speed.
      inject(RubyConfig);
      inject(RubyPreferences);
      if (winner.theme) {
        inject(RubyTheme);
      }
      if (winner.motion) {
        inject(RubyMotion);
      }
    }),
    ...features.flatMap((feature) => feature.providers),
  ]);
}

const STYLE_ID = 'ruby-config';

/** The CSS custom property each style option sets. */
const STYLE_TOKENS: Readonly<Record<keyof RubyStyleConfig, string>> = {
  radius: '--r',
  cardRadius: '--r-card',
  floatRadius: '--r-float',
  tipRadius: '--r-tip',
  smooth: '--smooth',
  density: '--density',
  floatPadding: '--float-pad',
  cardPadding: '--card-pad-default',
  depth: '--depth',
  highlight: '--hl',
  gradient: '--grad',
  ring: '--ring',
  glass: '--glass',
  font: '--font',
  fontMono: '--font-mono',
  focusWidth: '--focus-width',
  focusOffset: '--focus-offset',
};

/** Options that change the outline of shapes, which the shape engine then has to redraw. */
const GEOMETRY: ReadonlyArray<keyof RubyStyleConfig> = [
  'radius',
  'cardRadius',
  'floatRadius',
  'tipRadius',
  'floatPadding',
  'smooth',
  'density',
  'font',
  'fontMono',
  'focusWidth',
  'focusOffset',
];

/** Parentheses and quotes that all close, so a value cannot run past its declaration. */
function balanced(value: string): boolean {
  let depth = 0;
  for (const ch of value) {
    if (ch === '(') {
      depth++;
    } else if (ch === ')') {
      depth--;
    }
    if (depth < 0) {
      return false;
    }
  }
  const even = (quote: string) => [...value].filter((ch) => ch === quote).length % 2 === 0;
  return depth === 0 && even('"') && even("'");
}

/**
 * A value that could close the rule or the style element, open a comment, escape a character or
 * break the line is dropped. It keeps typos from breaking the sheet; it does not make end-user input
 * safe.
 */
const safe = (value: string | number) => {
  const text = String(value);
  return !/[{};<>\\\r\n]|\/\*/.test(text) && balanced(text);
};

/**
 * The `:root` rule for the style options that are set and the route transitions' slide distance,
 * or an empty string when none is.
 */
function configCss(style: RubyStyleConfig, shift: number | undefined): string {
  const declarations = [
    ...Object.entries(STYLE_TOKENS)
      .map(([key, token]) => [token, styleValue(style, key)] as const)
      .filter(
        ([, value]) => (typeof value === 'string' || typeof value === 'number') && safe(value),
      )
      .map(([token, value]) => `  ${token}: ${String(value)};`),
    ...(shift !== undefined && Number.isFinite(shift) ? [`  --ruby-vt-shift: ${shift}px;`] : []),
  ];
  return declarations.length > 0 ? `:root {\n${declarations.join('\n')}\n}` : '';
}

/**
 * The app-wide style tokens set through `provideRuby({ style })`, live. Writes them, with the
 * route transitions' `shift`, into `<style id="ruby-config">` at the end of `<head>`, created only
 * once an option is set, and redraws every shape when an option that changes outlines does.
 *
 *   inject(RubyConfig).setStyle({ radius: '10px', density: 0.9 });
 */
@Injectable({ providedIn: 'root' })
export class RubyConfig {
  readonly options = inject(RUBY_CONFIG);
  private readonly doc = inject(DOCUMENT);
  private readonly nonce = inject(CSP_NONCE, { optional: true });
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly animator = inject(RubyShapeAnimator);
  private readonly current = signal<Readonly<RubyStyleConfig>>(this.options.style ?? {});

  private readonly preset = signal<RubyAppearance>(this.options.appearance ?? 'base');
  readonly appearance = this.preset.asReadonly();

  /** The style options in effect. */
  readonly style = this.current.asReadonly();

  private readonly localeState = inject(RubyLocaleState);

  /** The locale numbers and dates use. Starts from Angular's `LOCALE_ID`. */
  readonly locale = this.localeState.locale.asReadonly();

  /** The app's own labels, merged over English. Starts from `provideRuby({ labels })`. */
  readonly labels = this.localeState.labels.asReadonly();

  constructor() {
    this.writeAppearance();
    this.write();
  }

  /** Keep app overrides, theme and motion when changing the preset. */
  setAppearance(appearance: RubyAppearance): void {
    if (this.preset() === appearance) {
      return;
    }
    this.preset.set(appearance);
    this.writeAppearance();
    if (this.browser) {
      this.animator.redrawAll();
    }
  }

  private writeAppearance(): void {
    this.doc.documentElement.setAttribute('data-ruby-appearance', this.preset());
  }

  /** Changes some style options and keeps the rest. */
  setStyle(patch: Partial<RubyStyleConfig>): void {
    this.apply({ ...this.current(), ...patch });
  }

  /** Goes back to the style options passed to `provideRuby`. */
  resetStyle(): void {
    this.apply(this.options.style ?? {});
  }

  /**
   * Switches the locale of numbers and dates on screen. Throws a `RangeError` for a tag that is
   * not a valid BCP 47 language tag.
   */
  setLocale(locale: string): void {
    // A single tag canonicalizes to exactly one tag, or throws.
    const [canonical] = Intl.getCanonicalLocales(locale);
    this.localeState.locale.set(canonical);
  }

  /**
   * Replaces the app's labels; keys left out show English. Labels set by `provideRubyLabels` keep
   * winning over these.
   */
  setLabels(labels: Partial<RubyLabels>): void {
    this.localeState.labels.set(labels);
  }

  private apply(next: RubyStyleConfig): void {
    const previous = this.current();
    this.current.set(next);
    this.write();
    if (this.browser && GEOMETRY.some((key) => previous[key] !== next[key])) {
      this.animator.redrawAll();
    }
  }

  private write(): void {
    upsertManagedStyle(
      this.doc,
      STYLE_ID,
      configCss(this.current(), this.options.transitions?.shift),
      this.nonce,
    );
  }
}

function styleValue(style: RubyStyleConfig, key: string): unknown {
  return Reflect.get(style, key);
}
