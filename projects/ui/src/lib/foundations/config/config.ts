import { isPlatformBrowser } from '@angular/common';
import {
  CSP_NONCE,
  DOCUMENT,
  EnvironmentProviders,
  Injectable,
  InjectionToken,
  PLATFORM_ID,
  Provider,
  inject,
  isDevMode,
  makeEnvironmentProviders,
  provideAppInitializer,
  signal,
} from '@angular/core';
import type { RubyIconSource } from '../../icons/format';
import type { RubyLabels } from '../../services/labels';
import { RubyShapeAnimator } from '../shape/animator';
import type { RubyThemeMode } from '../theme/theme';
import { upsertManagedStyle } from './style-tag';

export type RubySpeedName = 'instant' | 'swift' | 'default' | 'calm';
export type RubySpeedIndex = 0 | 1 | 2 | 3;
export type RubySpeedInput = RubySpeedName | RubySpeedIndex;

export interface RubyThemeConfig {
  /** Starting theme when no user pick is stored. Default `'system'`. */
  readonly mode?: 'system' | RubyThemeMode;
  /** Remember user theme picks in localStorage (`ru-theme`). Default `true`. */
  readonly persist?: boolean;
}

export interface RubyMotionConfig {
  /** Default speed preset when no user pick is stored. Default `'default'` (index 2, 0.875x). */
  readonly speed?: RubySpeedInput;
  /** Start at Instant under `prefers-reduced-motion: reduce` until picked this session. Default `true`. */
  readonly respectReducedMotion?: boolean;
  /** Remember user speed picks in localStorage (`ru-speed`). Default `true`. */
  readonly persist?: boolean;
}

export interface RubyStyleConfig {
  /** Control radius (`--r`). Default `'999px'`. */
  readonly radius?: string;
  /** Card and modal radius (`--r-card`). Default `'20px'`. */
  readonly cardRadius?: string;
  /** Non-modal float radius (`--r-float`). Default `'14px'`. */
  readonly floatRadius?: string;
  /** Plain tooltip radius (`--r-tip`). Default `'10px'`. */
  readonly tipRadius?: string;
  /** G2 corner smoothing (`--smooth`, 0 to 1). Default `0.6`. */
  readonly smooth?: number;
  /** Control height, row height, and layout gap multiplier (`--density`). Does not scale container padding. Default `0.95`. */
  readonly density?: number;
  /** Padding of menus, listboxes, and pick panels (`--float-pad`). Default `'4px'`. */
  readonly floatPadding?: string;
  /** Default card padding (`--card-pad`). Default `'16px 18px 18px'`. */
  readonly cardPadding?: string;
  /** Shadow strength (`--depth`). Default `0.45`. */
  readonly depth?: number;
  /** Top highlight strength (`--hl`). Default `0.6`. */
  readonly highlight?: number;
  /** Raised-fill gradient strength (`--grad`). Default `0.35`. */
  readonly gradient?: number;
  /** 1px ring strength (`--ring`). Default `1.15`. */
  readonly ring?: number;
  /** Frosted floating layer strength (`--glass`). Default `0`. */
  readonly glass?: number;
  /** UI font stack (`--font`). Default Figtree Round stack. */
  readonly font?: string;
  /** Monospace font stack (`--font-mono`). Default Paper Mono stack. */
  readonly fontMono?: string;
  /** Focus outline width (`--focus-width`). Default `'2px'`. */
  readonly focusWidth?: string;
  /** Focus outline offset (`--focus-offset`). Default `'1px'`. */
  readonly focusOffset?: string;
}

export interface RubyTooltipDefaults {
  /** Default `450` ms. */
  readonly showDelay?: number;
  /** Default `60` ms. */
  readonly hideDelay?: number;
  /** Default `450` ms. */
  readonly cooldown?: number;
}

export interface RubyHoverCardDefaults {
  /** Default `500` ms. */
  readonly showDelay?: number;
  /** Default `200` ms. */
  readonly hideDelay?: number;
}

export interface RubyOverlaysConfig {
  /** Open float behavior on page scroll. Unset keeps per-float defaults. */
  readonly scrollBehavior?: 'block' | 'reposition' | 'close';
  /** Minimum distance between shifted floats and viewport edges, in px. Default `8`. */
  readonly edgePadding?: number;
  readonly tooltip?: RubyTooltipDefaults;
  readonly hoverCard?: RubyHoverCardDefaults;
}

export interface RubyDatesConfig {
  /** 1 (Monday) through 7 (Sunday). Default `1`. */
  readonly firstDayOfWeek?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  /** Default 12-hour clock for `ruby-time-field`. Default `false`. */
  readonly hour12?: boolean;
  /** Default ISO 4217 currency code for `ruby-pricing`. Default `'EUR'`. */
  readonly currency?: string;
}

export interface RubyTransitionsConfig {
  /** Enable or disable route transitions when `withRubyViewTransitions()` is active. Default `true`. */
  readonly enabled?: boolean;
  /** Default mode for `[rubyRouteTransition]` when no value is bound. Default `'x'`. */
  readonly defaultAxis?: 'x' | 'y' | 'morph';
  /** Slide travel distance in px (`--ruby-vt-shift` and `RouteSwap`). Default `24`. */
  readonly shift?: number;
}

/** Root configuration object accepted by `provideRuby`. */
export interface RubyConfigOptions {
  readonly theme?: RubyThemeConfig;
  readonly motion?: RubyMotionConfig;
  readonly style?: RubyStyleConfig;
  readonly iconSet?: RubyIconSource;
  readonly labels?: Partial<RubyLabels>;
  readonly overlays?: RubyOverlaysConfig;
  readonly dates?: RubyDatesConfig;
  readonly transitions?: RubyTransitionsConfig;
}

export type RubyFeatureKind = 'palette' | 'instant-nav' | 'keep-alive' | 'toaster' | 'panel-scrolling';

/** An opt-in subsystem for `provideRuby`, made by one of the `withRuby*` functions. */
export interface RubyFeature<Kind extends RubyFeatureKind = RubyFeatureKind> {
  readonly kind: Kind;
  readonly providers: readonly (Provider | EnvironmentProviders)[];
}

/** The options passed to `provideRuby`; empty without it. Read by library internals. */
export const RUBY_CONFIG = new InjectionToken<RubyConfigOptions>('RUBY_CONFIG', {
  providedIn: 'root',
  factory: () => ({}),
});

/** The `labels` passed to `provideRuby`, kept apart so the English labels stay out of apps that never show one. */
export const RUBY_LABELS_OVERRIDE = new InjectionToken<Partial<RubyLabels>>('RUBY_LABELS_OVERRIDE', {
  providedIn: 'root',
  factory: () => ({}),
});

/** Builds a feature for `provideRuby` out of the providers of one subsystem. */
export function makeRubyFeature<Kind extends RubyFeatureKind>(
  kind: Kind,
  providers: readonly (Provider | EnvironmentProviders)[],
): RubyFeature<Kind> {
  return { kind, providers };
}

/**
 * Sets up ruby-ui for the whole app in one call: app-wide defaults in `config`, and opt-in
 * subsystems as `withRuby*` features. Call it once, in the root providers.
 *
 *   providers: [provideRuby({ style: { radius: '10px', density: 0.9 } })]
 */
export function provideRuby(config: RubyConfigOptions = {}, ...features: readonly RubyFeature[]): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: RUBY_CONFIG, useValue: config },
    ...(config.labels ? [{ provide: RUBY_LABELS_OVERRIDE, useValue: config.labels }] : []),
    provideAppInitializer(() => {
      // Only the last provideRuby() call reaches RUBY_CONFIG, so an earlier call finds another config.
      if (isDevMode() && inject(RUBY_CONFIG) !== config)
        console.warn('[ruby-ui] provideRuby() is called more than once; the last call wins. Merge them into one call.');
      // Writes the style tag during bootstrap, so server-rendered HTML carries it.
      inject(RubyConfig);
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
  cardPadding: '--card-pad',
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
const GEOMETRY: readonly (keyof RubyStyleConfig)[] = [
  'radius',
  'cardRadius',
  'floatRadius',
  'tipRadius',
  'floatPadding',
  'smooth',
  'density',
  'focusWidth',
  'focusOffset',
];

/** A value that could close the rule or the style element is dropped. */
const safe = (value: string | number) => !/[{};<>]/.test(String(value));

/**
 * The `:root` rule for the style options that are set and the route transitions' slide distance,
 * or an empty string when none is.
 */
function configCss(style: RubyStyleConfig, shift: number | undefined): string {
  const declarations = [
    ...Object.entries(STYLE_TOKENS)
      .map(([key, token]) => [token, style[key as keyof RubyStyleConfig]] as const)
      .filter(([, value]) => value != null && safe(value))
      .map(([token, value]) => `  ${token}: ${value};`),
    ...(Number.isFinite(shift) ? [`  --ruby-vt-shift: ${shift}px;`] : []),
  ];
  return declarations.length ? `:root {\n${declarations.join('\n')}\n}` : '';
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

  /** The style options in effect. */
  readonly style = this.current.asReadonly();

  constructor() {
    this.write();
  }

  /** Changes some style options and keeps the rest. */
  setStyle(patch: Partial<RubyStyleConfig>): void {
    this.apply({ ...this.current(), ...patch });
  }

  /** Goes back to the style options passed to `provideRuby`. */
  resetStyle(): void {
    this.apply(this.options.style ?? {});
  }

  private apply(next: RubyStyleConfig): void {
    const previous = this.current();
    this.current.set(next);
    this.write();
    if (this.browser && GEOMETRY.some((key) => previous[key] !== next[key])) this.animator.redrawAll();
  }

  private write(): void {
    upsertManagedStyle(this.doc, STYLE_ID, configCss(this.current(), this.options.transitions?.shift), this.nonce);
  }
}
