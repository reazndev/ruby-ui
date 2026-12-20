import { type EnvironmentProviders, InjectionToken, type Provider } from '@angular/core';

import type { RubyIconSource } from './icon-source';
import type { RubyLabels } from './labels';
import type { RubyThemeMode } from '../theme/theme';

// The config types and tokens, in a file of their own so the services that read them (RubyTheme,
// RubyMotion) can be started by provideRuby without an import cycle.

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
  /** Control radius (`--r`). Base uses `8px`, Ruby uses `999px`. */
  readonly radius?: string;
  /** Card and modal radius (`--r-card`). Base uses `12px`, Ruby uses `20px`. */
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
  /** Default card padding (`--card-pad-default`). Default `'16px 18px 18px'`. */
  readonly cardPadding?: string;
  /** Shadow strength (`--depth`). Base uses `0.24`, Ruby uses `0.45`. */
  readonly depth?: number;
  /** Top highlight strength (`--hl`). Base uses `0.34`, Ruby uses `0.6`. */
  readonly highlight?: number;
  /** Raised-fill gradient strength (`--grad`). Base uses `0.16`, Ruby uses `0.35`. */
  readonly gradient?: number;
  /** 1px ring strength (`--ring`). Default `1.15`. */
  readonly ring?: number;
  /** Frosted floating layer strength (`--glass`). Default `0`. */
  readonly glass?: number;
  /** UI font stack (`--font`). System UI in Base, Figtree Round in Ruby. */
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
  /**
   * Default `Intl.DateTimeFormat` options for the dates that date fields show, in the current
   * locale. Unset, each component keeps its built-in format.
   */
  readonly displayFormat?: Intl.DateTimeFormatOptions;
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
export interface RubyPreferenceConfig {
  readonly smoothCaret?: boolean;
  readonly moreContrast?: boolean;
  readonly reduceTransparency?: boolean;
  readonly persist?: boolean;
}

export type RubyAppearance = 'base' | 'ruby';

/**
 * Where a pick list opens: above or below its field. `RubyPickPlacement` in
 * `@reazndev/ruby-ui/pickers` is this type, so an app can set it without importing the pickers.
 */
export type RubyDefaultPlacement =
  'top' | 'top-start' | 'top-end' | 'bottom' | 'bottom-start' | 'bottom-end';

/**
 * Which keys send in a prompt composer. `RubyComposerSubmitOn` in `@reazndev/ruby-ui/ai` is this
 * type, so an app can set it without importing the composer.
 */
export type RubyDefaultSubmitOn = 'enter' | 'mod-enter';

/**
 * What pauses a carousel's autoplay. `RubyCarouselAutoplayPause` in `@reazndev/ruby-ui/media` is
 * this type, so an app can set it without importing the carousel.
 */
export type RubyDefaultAutoplayPause = 'hover' | 'focus' | 'interaction';

/**
 * Behavior defaults per component, for `provideRuby({ defaults })` and `provideRubyDefaults`.
 * Each property is the input of the same name; an input on the element wins over it.
 */
export interface RubyComponentDefaults {
  // Pickers
  readonly select?: {
    readonly search?: boolean;
    readonly searchIcon?: boolean;
    readonly placement?: RubyDefaultPlacement;
    readonly clearable?: boolean;
  };
  readonly autocomplete?: {
    readonly openOnFocus?: boolean;
    readonly clearable?: boolean;
  };
  readonly combobox?: {
    readonly placement?: RubyDefaultPlacement;
    readonly clearable?: boolean;
    readonly openOnFocus?: boolean;
    readonly searchIcon?: boolean;
  };
  readonly multiSelect?: {
    readonly placement?: RubyDefaultPlacement;
    readonly clearable?: boolean;
    readonly openOnFocus?: boolean;
    /** Unset, only the `count` look shows the magnifier. */
    readonly searchIcon?: boolean;
  };
  readonly datePicker?: { readonly clearable?: boolean };
  readonly dateRangePicker?: { readonly clearable?: boolean };
  readonly timeField?: { readonly minuteStep?: number };
  // Navigation
  readonly breadcrumbs?: { readonly max?: number };
  readonly pagination?: { readonly size?: number; readonly edges?: boolean };
  readonly stepper?: { readonly controls?: boolean };
  // Actions
  readonly toolbar?: { readonly tooltips?: boolean };
  readonly holdButton?: { readonly duration?: number };
  // Data
  readonly table?: { readonly selectOnRowClick?: boolean };
  readonly codeBlock?: {
    readonly copyable?: boolean;
    readonly lineNumbers?: boolean;
  };
  // Display
  readonly accordion?: { readonly keepMounted?: boolean };
  readonly avatar?: { readonly fallbackDelay?: number };
  readonly badge?: { readonly max?: number };
  // Feedback
  readonly autoSkeleton?: {
    readonly delay?: number;
    readonly minDuration?: number;
  };
  // Media
  readonly image?: { readonly lazy?: boolean };
  readonly video?: {
    readonly loop?: boolean;
    readonly controls?: boolean;
    readonly idleDelay?: number;
  };
  readonly carousel?: {
    readonly autoplay?: number;
    readonly autoplayPause?: RubyDefaultAutoplayPause;
  };
  readonly marquee?: { readonly speed?: number };
  // Fields
  readonly numberField?: { readonly largeStep?: number };
  // Overlays
  readonly drawer?: {
    readonly dismissible?: boolean;
    readonly handleOnly?: boolean;
  };
  readonly kbd?: { readonly platform?: 'auto' | 'apple' | 'other' };
  // Patterns
  readonly commandMenu?: { readonly recents?: number };
  // Effects
  readonly textLoop?: { readonly interval?: number };
  // AI
  readonly promptComposer?: {
    readonly dictation?: boolean;
    readonly submitOn?: RubyDefaultSubmitOn;
    readonly clearOnSend?: boolean;
  };
}

export interface RubyConfigOptions {
  /** Behavior defaults per component. See `RubyComponentDefaults`. */
  readonly defaults?: RubyComponentDefaults;
  readonly appearance?: RubyAppearance;
  readonly preferences?: RubyPreferenceConfig;
  readonly theme?: RubyThemeConfig;
  readonly motion?: RubyMotionConfig;
  readonly style?: RubyStyleConfig;
  readonly iconSet?: RubyIconSource;
  readonly labels?: Partial<RubyLabels>;
  readonly overlays?: RubyOverlaysConfig;
  readonly dates?: RubyDatesConfig;
  readonly transitions?: RubyTransitionsConfig;
}

export type RubyFeatureKind =
  'palette' | 'instant-nav' | 'keep-alive' | 'toaster' | 'panel-scrolling';

/** An opt-in subsystem for `provideRuby`, made by one of the `withRuby*` functions. */
export interface RubyFeature<Kind extends RubyFeatureKind = RubyFeatureKind> {
  readonly kind: Kind;
  readonly providers: ReadonlyArray<Provider | EnvironmentProviders>;
}

/** The options passed to `provideRuby`; empty without it. Read by library internals. */
export const RUBY_CONFIG = new InjectionToken<RubyConfigOptions>('RUBY_CONFIG', {
  providedIn: 'root',
  factory: () => ({}),
});

/**
 * @internal The `labels` passed to `provideRuby`, kept apart so the English labels stay out of
 * apps that never show one.
 */
export const RUBY_LABELS_OVERRIDE = new InjectionToken<Partial<RubyLabels>>(
  'RUBY_LABELS_OVERRIDE',
  {
    providedIn: 'root',
    factory: () => ({}),
  },
);

/** @internal Builds a feature for `provideRuby` out of the providers of one subsystem. */
export function makeRubyFeature<Kind extends RubyFeatureKind>(
  kind: Kind,
  providers: ReadonlyArray<Provider | EnvironmentProviders>,
): RubyFeature<Kind> {
  return { kind, providers };
}
