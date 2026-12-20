import { inject, InjectionToken, type Provider } from '@angular/core';

import { RUBY_CONFIG, type RubyComponentDefaults } from './tokens';

/** The component defaults in effect at an injector: the app's, with every subtree's merged over. */
const RUBY_DEFAULTS = new InjectionToken<RubyComponentDefaults>('RUBY_DEFAULTS', {
  providedIn: 'root',
  factory: () => inject(RUBY_CONFIG).defaults ?? {},
});

/** The set properties of one component's settings; an unset one must not hide an ancestor's. */
const setOnly = (settings: object | undefined) =>
  Object.fromEntries(Object.entries(settings ?? {}).filter(([, value]) => value !== undefined));

/** Merges per property, so `false` and `0` in `own` win and unset properties keep `base`. */
const merge = (base: RubyComponentDefaults, own: RubyComponentDefaults): RubyComponentDefaults =>
  Object.fromEntries(
    [...new Set([...Object.keys(base), ...Object.keys(own)])].map((component) => [
      component,
      { ...setOnly(settingsOf(base, component)), ...setOnly(settingsOf(own, component)) },
    ]),
  );

function settingsOf(defaults: RubyComponentDefaults, component: string): object | undefined {
  const settings: unknown = Reflect.get(defaults, component);
  return typeof settings === 'object' && settings !== null ? settings : undefined;
}

/**
 * Behavior defaults for the components in a route or component subtree. Each property merges over
 * the nearest ancestor's `provideRubyDefaults`, then `provideRuby({ defaults })`. An input on the
 * element still wins.
 *
 *   providers: [provideRubyDefaults({ select: { search: true } })]
 */
export function provideRubyDefaults(defaults: RubyComponentDefaults): Provider {
  return {
    provide: RUBY_DEFAULTS,
    useFactory: () =>
      merge(
        inject(RUBY_DEFAULTS, { skipSelf: true, optional: true }) ??
          inject(RUBY_CONFIG).defaults ??
          {},
        defaults,
      ),
  };
}

/**
 * @internal One component's defaults where it is created, for its `input()` initial values:
 *
 *   readonly search = input(injectRubyDefaults('select').search ?? false);
 */
export function injectRubyDefaults<Key extends keyof RubyComponentDefaults>(
  component: Key,
): NonNullable<RubyComponentDefaults[Key]> {
  return inject(RUBY_DEFAULTS)[component] ?? {};
}
