import { ViewportScroller } from '@angular/common';
import { EnvironmentProviders, Provider, ProviderToken, ValueProvider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PreloadingStrategy, RouteReuseStrategy, RouterPreloader, provideRouter } from '@angular/router';
import { NgpToastConfig, provideToastConfig } from 'ng-primitives/toast';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RUBY_TOASTER_DEFAULTS, provideRubyToaster, withRubyToaster } from '../../feedback/toast/toaster';
import {
  RubyInstantNavLinks,
  RubyInstantNavPreloading,
  provideRubyInstantNav,
  withRubyInstantNav,
} from '../../navigation/instant-nav/instant-nav';
import { RubyRouteReuse, provideRubyKeepAlive, withRubyKeepAlive } from '../../navigation/instant-nav/keep-alive';
import { RubyNavCache } from '../../navigation/instant-nav/nav-cache';
import { provideRubyPanelScrolling, withRubyPanelScrolling } from '../../services/scroll-root';
import { provideRuby } from './config';

/** ng-primitives exports only the provider function; its first provider names the token. */
const TOAST_CONFIG = (provideToastConfig({})[0] as ValueProvider).provide as ProviderToken<NgpToastConfig>;

/** The settings are private; the specs read them to compare the two setups and pin the defaults. */
const field = <T>(token: ProviderToken<T>, name: string): unknown => (TestBed.inject(token) as unknown as Record<string, unknown>)[name];

/** Everything the four features set up, read back from the root injector; a missing feature reads as null. */
function setup(...providers: (Provider | EnvironmentProviders)[]) {
  TestBed.configureTestingModule({ providers: [provideRouter([]), ...providers] });
  const toast = TestBed.inject(TOAST_CONFIG, null);
  return {
    preloading: TestBed.inject(PreloadingStrategy, null) instanceof RubyInstantNavPreloading,
    reuse: TestBed.inject(RouteReuseStrategy) instanceof RubyRouteReuse,
    nav: field(RubyInstantNavLinks, 'options'),
    cacheMaxAge: field(RubyNavCache, 'maxAge'),
    keepAlive: field(RubyRouteReuse, 'max'),
    toaster: TestBed.inject(RUBY_TOASTER_DEFAULTS),
    stack: toast && {
      gap: toast.gap,
      maxToasts: toast.maxToasts,
      offsetTop: toast.offsetTop,
      offsetBottom: toast.offsetBottom,
      offsetLeft: toast.offsetLeft,
      offsetRight: toast.offsetRight,
      zIndex: toast.zIndex,
    },
    scroller: TestBed.inject(ViewportScroller).constructor.name,
  };
}

describe('provideRuby features', () => {
  afterEach(() => vi.restoreAllMocks());

  it('set up the same as the provideRuby* functions', () => {
    const features = setup(
      provideRuby({}, withRubyInstantNav(), withRubyKeepAlive({ max: 3 }), withRubyToaster({ placement: 'top-center', maxToasts: 5 }), withRubyPanelScrolling()),
    );
    TestBed.resetTestingModule();
    const standalone = setup(
      provideRubyInstantNav(),
      provideRubyKeepAlive({ max: 3 }),
      provideRubyToaster({ placement: 'top-center', maxToasts: 5 }),
      provideRubyPanelScrolling(),
    );
    expect(features).toEqual(standalone);
    expect(features).toMatchObject({ preloading: true, reuse: true, keepAlive: 3, scroller: 'RubyPanelViewportScroller' });
  });

  it('keep the defaults', () => {
    const features = setup(provideRuby({}, withRubyInstantNav(), withRubyKeepAlive(), withRubyToaster(), withRubyPanelScrolling()));
    expect(features).toMatchObject({
      nav: { enabled: true, viewport: true, intent: true, hoverDelay: 50, concurrency: 2 },
      cacheMaxAge: 30_000,
      keepAlive: 5,
      toaster: { placement: 'bottom-end', duration: 4000 },
      stack: { gap: 12, maxToasts: 3, offsetTop: 24, offsetBottom: 24, offsetLeft: 24, offsetRight: 24, zIndex: 60 },
    });
  });

  it('pass the toaster spacing and the cache age on', () => {
    const features = setup(provideRuby({}, withRubyInstantNav({ cacheMaxAge: 5000 }), withRubyToaster({ gap: 8, offset: 16 })));
    expect(features.cacheMaxAge).toBe(5000);
    expect(features.stack).toMatchObject({ gap: 8, offsetTop: 16, offsetBottom: 16, offsetLeft: 16, offsetRight: 16 });
  });

  it('let the later of a feature and its provideRuby* function win', () => {
    const later = setup(provideRuby({}, withRubyToaster({ placement: 'top-start' })), provideRubyToaster({ placement: 'top-end' }));
    expect(later.toaster.placement).toBe('top-end');
  });

  it('let the later instant nav registration set the cache age, also to the default', () => {
    expect(setup(provideRubyInstantNav({ cacheMaxAge: 5000 }), provideRuby({}, withRubyInstantNav())).cacheMaxAge).toBe(30_000);
  });

  it('start instant navigation once when it is registered twice', () => {
    const start = vi.spyOn(RubyInstantNavLinks.prototype, 'start');
    const preload = vi.spyOn(RouterPreloader.prototype, 'setUpPreloading');
    setup(provideRuby({}, withRubyInstantNav()), provideRubyInstantNav());
    expect(start).toHaveBeenCalledOnce();
    expect(preload).toHaveBeenCalledOnce();
  });
});
