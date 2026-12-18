import { ChangeDetectionStrategy, Component, EnvironmentProviders, Provider, ProviderToken, Type, ValueProvider } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterOutlet, provideRouter } from '@angular/router';
import { provideContextMenuConfig } from 'ng-primitives/context-menu';
import { provideDatePickerConfig } from 'ng-primitives/date-picker';
import { NgpPreviewCardTrigger, providePreviewCardConfig } from 'ng-primitives/preview-card';
import { providePopoverConfig } from 'ng-primitives/popover';
import { NgpTooltipTrigger, provideTooltipConfig } from 'ng-primitives/tooltip';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { RubyPricing } from '../../blocks/pricing';
import { RubyRouteTransition, RubyViewTransitions, withRubyViewTransitions } from '../../effects/view-transitions';
import { RubyIconSet, provideRubyIconSet } from '../../icons/icon-set';
import { provideRubyOverlays } from '../../overlays/float';
import { RubyHoverCardTrigger } from '../../overlays/hover-card';
import { RubyContextMenuTrigger } from '../../overlays/menu';
import { RubyPopoverTrigger } from '../../overlays/popover';
import { RubyTooltipTrigger } from '../../overlays/tooltip';
import { RubyDatePicker } from '../../pickers/date-picker';
import { RubyTimeField } from '../../pickers/time-field';
import { RUBY_LABELS_EN, injectRubyLabels, provideRubyLabels } from '../../services/labels';
import { RubyMotion } from '../motion/motion';
import { RubyTheme } from '../theme/theme';
import { RubyConfig, RubyConfigOptions, provideRuby } from './config';

/** The part of an ng-primitives float config these specs read. */
interface FloatSettings {
  readonly showDelay?: number;
  readonly hideDelay?: number;
  readonly cooldown?: number;
  readonly shift?: { readonly padding?: number; readonly crossAxis?: boolean };
  readonly scrollBehavior?: string;
}

/** ng-primitives exports only the provider functions; their first provider names the token. */
const configToken = <C>(provide: (config: C) => Provider[]) => (provide({} as C)[0] as ValueProvider).provide as ProviderToken<FloatSettings>;
const TOOLTIP = configToken(provideTooltipConfig);
const CONTEXT_MENU = configToken(provideContextMenuConfig);
const HOVER_CARD = configToken(providePreviewCardConfig);
const POPOVER = configToken(providePopoverConfig);

@Component({
  imports: [RubyTooltipTrigger, RubyHoverCardTrigger, RubyPopoverTrigger, RubyContextMenuTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button class="tip" rubyTooltip="Archive">Archive</button>
    <button class="own-tip" rubyTooltip="Snooze" [rubyTooltipShowDelay]="0">Snooze</button>
    <a class="card" [rubyHoverCardTrigger]="float">@reazn</a>
    <button class="pop" [rubyPopoverTrigger]="float">Open</button>
    <button class="context" [rubyContextMenuTrigger]="float">Canvas</button>
    <button class="own-card" [rubyHoverCardTrigger]="float" [rubyHoverCardTriggerHideDelay]="0">Preview</button>
    <ng-template #float />
  `,
})
class Floats {}

/** Floats in a part of the app with overlay settings of its own. */
@Component({
  imports: [RubyTooltipTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideRubyOverlays({ scrollBehavior: 'close' })],
  template: `<button class="tip" rubyTooltip="Archive">Archive</button>`,
})
class SubtreeFloats {}

@Component({
  imports: [RubyDatePicker, RubyTimeField, RubyPricing],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-date-picker aria-label="Due" />
    <ruby-date-picker class="own" aria-label="Start" [firstDayOfWeek]="3" />
    <ruby-time-field />
    <ruby-time-field class="own" [hour12]="false" />
    <ruby-pricing [tiers]="[]" />
    <ruby-pricing class="own" [tiers]="[]" currency="CHF" />
  `,
})
class Dates {}

/** Dates in a part of the app with its own ng-primitives date picker config. */
@Component({
  imports: [RubyDatePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideDatePickerConfig({ firstDayOfWeek: 6 })],
  template: `<ruby-date-picker aria-label="Due" />`,
})
class SubtreeDates {}

@Component({
  imports: [RubyRouteTransition, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main rubyRouteTransition><router-outlet /></main>
    <aside class="own" rubyRouteTransition="morph"><router-outlet name="side" /></aside>
  `,
})
class Shell {}

function create<T>(type: Type<T>): ComponentFixture<T> {
  const fixture = TestBed.createComponent(type);
  fixture.detectChanges();
  return fixture;
}

function render<T>(type: Type<T>, ...providers: (Provider | EnvironmentProviders)[]): ComponentFixture<T> {
  TestBed.configureTestingModule({ providers });
  // jsdom has no Web Animations; at Instant nothing animates.
  TestBed.inject(RubyMotion).setSpeed(0);
  return create(type);
}

const at = <T>(fixture: ComponentFixture<unknown>, selector: string, token: ProviderToken<T>) =>
  fixture.debugElement.query(By.css(selector)).injector.get(token);

const floats = (fixture: ComponentFixture<unknown>) => ({
  tooltip: at(fixture, '.tip', TOOLTIP),
  contextMenu: at(fixture, '.context', CONTEXT_MENU),
  hoverCard: at(fixture, '.card', HOVER_CARD),
  popover: at(fixture, '.pop', POPOVER),
});

const dates = (fixture: ComponentFixture<unknown>) => ({
  firstDayOfWeek: at(fixture, 'ruby-date-picker', RubyDatePicker).firstDayOfWeek(),
  hour12: at(fixture, 'ruby-time-field', RubyTimeField).hour12(),
  currency: at(fixture, 'ruby-pricing', RubyPricing).currency(),
});

const labels = () => TestBed.runInInjectionContext(injectRubyLabels);

/** The transition options are private; the specs read them to pin their values. */
const transitions = () => TestBed.inject(RubyViewTransitions) as unknown as { enabled: boolean; shift: number; defaultAxis: string };

describe('provideRuby defaults', () => {
  beforeAll(() => {
    // jsdom has no ResizeObserver, which shapes and fields measure with.
    const ignore = (): void => undefined;
    globalThis.ResizeObserver ??= class {
      observe = ignore;
      unobserve = ignore;
      disconnect = ignore;
    };
  });

  afterEach(() => {
    document.head.querySelectorAll('style#ruby-config').forEach((tag) => tag.remove());
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-speed');
    localStorage.clear();
    sessionStorage.clear();
  });

  describe('overlays', () => {
    const overlays: RubyConfigOptions = { overlays: { edgePadding: 12, tooltip: { showDelay: 300, cooldown: 200 }, hoverCard: { hideDelay: 100 } } };

    it('read the app defaults', () => {
      const { tooltip, hoverCard, popover, contextMenu } = floats(render(Floats, provideRuby(overlays)));
      expect(contextMenu.shift).toEqual({ padding: 12, crossAxis: true });
      expect(tooltip).toMatchObject({ showDelay: 300, hideDelay: 60, cooldown: 200, shift: { padding: 12 } });
      expect(hoverCard).toMatchObject({ showDelay: 500, hideDelay: 100, shift: { padding: 12, crossAxis: true } });
      expect(popover.shift).toEqual({ padding: 12, crossAxis: true });
    });

    it('let provideRubyOverlays on a subtree win and keep the rest', () => {
      const tooltip = at(render(SubtreeFloats, provideRuby({ overlays: { ...overlays.overlays, scrollBehavior: 'block' } })), '.tip', TOOLTIP);
      expect(tooltip).toMatchObject({ scrollBehavior: 'close', showDelay: 300, shift: { padding: 12 } });
    });

    it('let an input on the element win', () => {
      const fixture = render(Floats, provideRuby(overlays));
      expect(at(fixture, '.own-tip', NgpTooltipTrigger).showDelay()).toBe(0);
      expect(at(fixture, '.own-card', NgpPreviewCardTrigger).hideDelay()).toBe(0);
    });
  });

  describe('dates', () => {
    const config: RubyConfigOptions = { dates: { firstDayOfWeek: 7, hour12: true, currency: 'USD' } };

    it('read the app defaults', () => {
      expect(dates(render(Dates, provideRuby(config)))).toEqual({ firstDayOfWeek: 7, hour12: true, currency: 'USD' });
    });

    it('let provideDatePickerConfig on a subtree win', () => {
      expect(at(render(SubtreeDates, provideRuby(config)), 'ruby-date-picker', RubyDatePicker).firstDayOfWeek()).toBe(6);
    });

    it('let an input on the element win', () => {
      const fixture = render(Dates, provideRuby(config));
      expect(at(fixture, 'ruby-date-picker.own', RubyDatePicker).firstDayOfWeek()).toBe(3);
      expect(at(fixture, 'ruby-time-field.own', RubyTimeField).hour12()).toBe(false);
      expect(at(fixture, 'ruby-pricing.own', RubyPricing).currency()).toBe('CHF');
    });
  });

  describe('icon set', () => {
    it('reads the app default', () => {
      TestBed.configureTestingModule({ providers: [provideRuby({ iconSet: 'hugeicons' })] });
      expect(TestBed.inject(RubyIconSet).set()).toBe('hugeicons');
    });
  });

  describe('route transitions', () => {
    const config: RubyConfigOptions = { transitions: { enabled: false, defaultAxis: 'y', shift: 40 } };

    it('read the app defaults', () => {
      const fixture = render(Shell, provideRouter([], withRubyViewTransitions()), provideRuby(config));
      expect(transitions()).toMatchObject({ enabled: false, shift: 40, defaultAxis: 'y' });
      expect(at(fixture, 'main', RubyRouteTransition).mode()).toBe('y');
    });

    it('let the options of withRubyViewTransitions win', () => {
      render(Shell, provideRouter([], withRubyViewTransitions({ defaultAxis: 'x', shift: 16 })), provideRuby(config));
      expect(transitions()).toMatchObject({ enabled: false, shift: 16, defaultAxis: 'x' });
    });

    it('let an input on the element win', () => {
      const fixture = render(Shell, provideRouter([], withRubyViewTransitions()), provideRuby(config));
      expect(at(fixture, '.own', RubyRouteTransition).mode()).toBe('morph');
    });
  });

  describe('mixed with the provideRuby* functions at the root', () => {
    /** Both orders of the same two providers. */
    const orders = (a: Provider | EnvironmentProviders, b: Provider | EnvironmentProviders) => [
      ['provideRuby first', [a, b]],
      ['provideRuby last', [b, a]],
    ] as const;

    it.each(orders(provideRuby({ labels: { remove: 'Entfernen', nextPage: 'Weiter' } }), provideRubyLabels({ nextPage: 'Nächste Seite' })))(
      'provideRubyLabels merges over the labels, %s',
      (_, providers) => {
        TestBed.configureTestingModule({ providers: [...providers] });
        expect(labels()).toMatchObject({ remove: 'Entfernen', nextPage: 'Nächste Seite', previousPage: 'Previous page' });
      },
    );

    it.each(orders(provideRuby({ iconSet: 'hugeicons' }), provideRubyIconSet('lucide')))('provideRubyIconSet wins, %s', (_, providers) => {
      TestBed.configureTestingModule({ providers: [...providers] });
      expect(TestBed.inject(RubyIconSet).set()).toBe('lucide');
    });

    it.each(
      orders(
        provideRuby({ overlays: { scrollBehavior: 'block', edgePadding: 12, tooltip: { showDelay: 300 } } }),
        provideRubyOverlays({ scrollBehavior: 'reposition' }),
      ),
    )('provideRubyOverlays wins on scrollBehavior and keeps the rest, %s', (_, providers) => {
      const { tooltip } = floats(render(Floats, ...providers));
      expect(tooltip).toMatchObject({ scrollBehavior: 'reposition', showDelay: 300, shift: { padding: 12 } });
    });

    it.each(orders(provideRuby({ dates: { firstDayOfWeek: 7 } }), provideDatePickerConfig({ firstDayOfWeek: 3 })))(
      'provideDatePickerConfig wins, %s',
      (_, providers) => {
        expect(dates(render(Dates, ...providers)).firstDayOfWeek).toBe(3);
      },
    );
  });

  describe.each([
    ['with provideRuby()', [provideRuby()]],
    ['without provideRuby', []],
  ] as const)('%s', (_, providers) => {
    it('keeps every component default', () => {
      const fixture = render(Floats, ...providers);
      const { tooltip, hoverCard, popover } = floats(fixture);
      expect(tooltip).toMatchObject({ showDelay: 450, hideDelay: 60, cooldown: 450, shift: { padding: 8 } });
      // ng-primitives' own tooltip default; the library adds none.
      expect(tooltip.scrollBehavior).toBe('reposition');
      expect(hoverCard).toMatchObject({ showDelay: 500, hideDelay: 200, shift: { padding: 8 } });
      expect(popover.shift).toEqual({ padding: 8, crossAxis: true });
      expect(dates(create(Dates))).toEqual({ firstDayOfWeek: 1, hour12: false, currency: 'EUR' });
      expect(TestBed.inject(RubyIconSet).set()).toBe('lucide');
      expect(labels()).toBe(RUBY_LABELS_EN);
    });

    it('keeps the route transitions', () => {
      render(Shell, provideRouter([], withRubyViewTransitions()), ...providers);
      expect(transitions()).toMatchObject({ enabled: true, shift: 24, defaultAxis: 'x' });
    });

    it('keeps the motion speed and the theme', () => {
      TestBed.configureTestingModule({ providers: [...providers] });
      const motion = TestBed.inject(RubyMotion);
      expect([motion.speed(), motion.factor()]).toEqual([2, 0.875]);
      // jsdom has no matchMedia, so the device prefers light; 'system' follows it and writes nothing.
      expect(TestBed.inject(RubyTheme).mode()).toBe('light');
      TestBed.tick();
      expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
    });

    // jsdom cannot compute the SCSS; tools/palette/palette.test.mjs checks the stylesheet values
    // (radius, density, card padding, a card inside a wrapper that sets --card-pad) in a browser.
    it('writes no style tag, so every style token keeps its stylesheet value', () => {
      TestBed.configureTestingModule({ providers: [...providers] });
      expect(TestBed.inject(RubyConfig).style()).toEqual({});
      TestBed.tick();
      expect(document.head.querySelector('style#ruby-config')).toBeNull();
    });
  });
});
