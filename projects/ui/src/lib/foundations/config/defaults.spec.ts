import {
  ChangeDetectionStrategy,
  Component,
  type EnvironmentProviders,
  type Provider,
  type ProviderToken,
  type Type,
} from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, RouterOutlet } from '@angular/router';
import { provideContextMenuConfig } from 'ng-primitives/context-menu';
import { provideDatePickerConfig } from 'ng-primitives/date-picker';
import { providePopoverConfig } from 'ng-primitives/popover';
import { NgpPreviewCardTrigger, providePreviewCardConfig } from 'ng-primitives/preview-card';
import { NgpTooltipTrigger, provideTooltipConfig } from 'ng-primitives/tooltip';
import { afterEach, describe, expect, it } from 'vitest';

import { provideRuby, RubyConfig } from './config';
import { injectRubyDefaults, provideRubyDefaults } from './defaults';
import { configToken } from './provider';
import { type RubyConfigOptions } from './tokens';
import { RubyPromptComposer } from '../../ai/prompt-composer';
import { RubyPricing } from '../../blocks/pricing';
import { RubyBadge } from '../../display/badge';
import {
  RubyRouteTransition,
  RubyViewTransitions,
  withRubyViewTransitions,
} from '../../effects/view-transitions';
import { provideRubyIconSet, RubyIconSet } from '../../icons/icon-set';
import { RubyCarousel } from '../../media/carousel';
import { RubyVideo } from '../../media/video';
import { provideRubyOverlays } from '../../overlays/float';
import { RubyHoverCardTrigger } from '../../overlays/hover-card';
import { RubyContextMenuTrigger } from '../../overlays/menu';
import { RubyPopoverTrigger } from '../../overlays/popover';
import { RubyTooltipTrigger } from '../../overlays/tooltip';
import { RubyDatePicker } from '../../pickers/date-picker';
import { RubyMultiSelect } from '../../pickers/multi-select';
import { RubyTimeField } from '../../pickers/time-field';
import { injectRubyLabels, provideRubyLabels, RUBY_LABELS_EN } from '../../services/labels';
import { RubyMotion } from '../motion/motion';
import { RubyTheme } from '../theme/theme';

/** The part of an ng-primitives float config these specs read. */
interface FloatSettings {
  readonly showDelay?: number;
  readonly hideDelay?: number;
  readonly cooldown?: number;
  readonly shift?: { readonly padding?: number; readonly crossAxis?: boolean };
  readonly scrollBehavior?: string;
}

/** ng-primitives exports only the provider functions; their first provider names the token. */

const TOOLTIP = configToken<FloatSettings>(provideTooltipConfig({}));
const CONTEXT_MENU = configToken<FloatSettings>(provideContextMenuConfig({}));
const HOVER_CARD = configToken<FloatSettings>(providePreviewCardConfig({}));
const POPOVER = configToken<FloatSettings>(providePopoverConfig({}));

@Component({
  imports: [RubyTooltipTrigger, RubyHoverCardTrigger, RubyPopoverTrigger, RubyContextMenuTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      class="tip"
      rubyTooltip="Archive"
      >Archive</button
    >
    <button
      class="own-tip"
      rubyTooltip="Snooze"
      [rubyTooltipShowDelay]="0"
    >
      Snooze
    </button>
    <a
      class="card"
      [rubyHoverCardTrigger]="float"
      >@reazn</a
    >
    <button
      class="pop"
      [rubyPopoverTrigger]="float"
      >Open</button
    >
    <button
      class="context"
      [rubyContextMenuTrigger]="float"
      >Canvas</button
    >
    <button
      class="own-card"
      [rubyHoverCardTrigger]="float"
      [rubyHoverCardTriggerHideDelay]="0"
    >
      Preview
    </button>
    <ng-template #float />
  `,
})
class Floats {}

/** Floats in a part of the app with overlay settings of its own. */
@Component({
  imports: [RubyTooltipTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideRubyOverlays({ scrollBehavior: 'close' })],
  template: `<button
    class="tip"
    rubyTooltip="Archive"
    >Archive</button
  >`,
})
class SubtreeFloats {}

@Component({
  imports: [RubyDatePicker, RubyTimeField, RubyPricing],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-date-picker aria-label="Due" />
    <ruby-date-picker
      class="own"
      aria-label="Start"
      [firstDayOfWeek]="3"
    />
    <ruby-time-field />
    <ruby-time-field
      class="own"
      [hour12]="false"
    />
    <ruby-pricing [tiers]="[]" />
    <ruby-pricing
      class="own"
      [tiers]="[]"
      currency="CHF"
    />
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
    <aside
      class="own"
      rubyRouteTransition="morph"
    >
      <router-outlet name="side" />
    </aside>
  `,
})
class Shell {}

function create<T>(type: Type<T>): ComponentFixture<T> {
  const fixture = TestBed.createComponent(type);
  fixture.detectChanges();
  return fixture;
}

function render<T>(
  type: Type<T>,
  ...providers: Array<Provider | EnvironmentProviders>
): ComponentFixture<T> {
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
const transitions = () => TestBed.inject(RubyViewTransitions);

@Component({
  imports: [RubyMultiSelect, RubyPromptComposer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-multi-select
      class="app"
      aria-label="Tags"
      [options]="[]"
    />
    <ruby-multi-select
      class="own"
      aria-label="Labels"
      [options]="[]"
      [searchIcon]="false"
      [openOnFocus]="false"
    />
    <ruby-prompt-composer class="app" />
    <ruby-prompt-composer
      class="own"
      submitOn="enter"
    />
  `,
})
class Pickers {}

/** Reads the pagination defaults where it sits, as a component's inputs would. */
@Component({
  selector: 'ruby-test-probe',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
})
class Probe {
  readonly pagination = injectRubyDefaults('pagination');
  readonly badge = injectRubyDefaults('badge');
}

@Component({
  selector: 'ruby-test-inner',
  imports: [Probe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideRubyDefaults({ pagination: { size: 5 }, badge: { max: undefined } })],
  template: `<ruby-test-probe />`,
})
class Inner {}

@Component({
  selector: 'ruby-test-region',
  imports: [RubyBadge, Inner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideRubyDefaults({ badge: { max: 0 }, pagination: { edges: false } })],
  template: `<ruby-badge /><ruby-test-inner />`,
})
class Region {}

@Component({
  imports: [RubyBadge, Region, Probe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-badge class="app" />
    <ruby-badge
      class="own"
      [max]="5"
    />
    <ruby-test-probe class="app" />
    <ruby-test-region />
  `,
})
class Components {}

describe('provideRuby defaults', () => {
  afterEach(() => {
    document.head.querySelectorAll('style#ruby-config').forEach((tag) => tag.remove());
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-speed');
    localStorage.clear();
    sessionStorage.clear();
  });

  describe('overlays', () => {
    overlayDefaults();
  });

  describe('dates', () => {
    dateDefaults();
  });

  describe('icon set', () => {
    iconDefaults();
  });

  describe('route transitions', () => {
    transitionDefaults();
  });

  describe('component defaults', () => {
    componentDefaults();
  });

  describe('mixed with the provideRuby* functions at the root', () => {
    rootDefaults();
  });

  describe.each([
    ['with provideRuby()', [provideRuby()]],
    ['without provideRuby', []],
  ] as const)('%s', (_, providers) => {
    it('keeps every component default', () => {
      const fixture = render(Floats, ...providers);
      const { tooltip, hoverCard, popover } = floats(fixture);
      expect(tooltip).toMatchObject({
        showDelay: 450,
        hideDelay: 60,
        cooldown: 450,
        shift: { padding: 8 },
      });
      // ng-primitives' own tooltip default; the library adds none.
      expect(tooltip.scrollBehavior).toBe('reposition');
      expect(hoverCard).toMatchObject({
        showDelay: 500,
        hideDelay: 200,
        shift: { padding: 8 },
      });
      expect(popover.shift).toEqual({ padding: 8, crossAxis: true });
      expect(dates(create(Dates))).toEqual({
        firstDayOfWeek: 1,
        hour12: false,
        currency: 'EUR',
      });
      expect(TestBed.inject(RubyIconSet).set()).toBe('lucide');
      expect(labels()).toStrictEqual(RUBY_LABELS_EN);
    });

    it('keeps the route transitions', () => {
      render(Shell, provideRouter([], withRubyViewTransitions()), ...providers);
      expect(transitions()).toMatchObject({
        enabled: true,
        shift: 24,
        defaultAxis: 'x',
      });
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

function overlayDefaults() {
  const overlays: RubyConfigOptions = {
    overlays: {
      edgePadding: 12,
      tooltip: { showDelay: 300, cooldown: 200 },
      hoverCard: { hideDelay: 100 },
    },
  };

  it('read the app defaults', () => {
    const { tooltip, hoverCard, popover, contextMenu } = floats(
      render(Floats, provideRuby(overlays)),
    );
    expect(contextMenu.shift).toEqual({ padding: 12, crossAxis: true });
    expect(tooltip).toMatchObject({
      showDelay: 300,
      hideDelay: 60,
      cooldown: 200,
      shift: { padding: 12 },
    });
    expect(hoverCard).toMatchObject({
      showDelay: 500,
      hideDelay: 100,
      shift: { padding: 12, crossAxis: true },
    });
    expect(popover.shift).toEqual({ padding: 12, crossAxis: true });
  });

  it('let provideRubyOverlays on a subtree win and keep the rest', () => {
    const tooltip = at(
      render(
        SubtreeFloats,
        provideRuby({
          overlays: { ...overlays.overlays, scrollBehavior: 'block' },
        }),
      ),
      '.tip',
      TOOLTIP,
    );
    expect(tooltip).toMatchObject({
      scrollBehavior: 'close',
      showDelay: 300,
      shift: { padding: 12 },
    });
  });

  it('let an input on the element win', () => {
    const fixture = render(Floats, provideRuby(overlays));
    expect(at(fixture, '.own-tip', NgpTooltipTrigger).showDelay()).toBe(0);
    expect(at(fixture, '.own-card', NgpPreviewCardTrigger).hideDelay()).toBe(0);
  });
}

function dateDefaults() {
  const config: RubyConfigOptions = {
    dates: { firstDayOfWeek: 7, hour12: true, currency: 'USD' },
  };

  it('read the app defaults', () => {
    expect(dates(render(Dates, provideRuby(config)))).toEqual({
      firstDayOfWeek: 7,
      hour12: true,
      currency: 'USD',
    });
  });

  it('let provideDatePickerConfig on a subtree win', () => {
    expect(
      at(
        render(SubtreeDates, provideRuby(config)),
        'ruby-date-picker',
        RubyDatePicker,
      ).firstDayOfWeek(),
    ).toBe(6);
  });

  it('let an input on the element win', () => {
    const fixture = render(Dates, provideRuby(config));
    expect(at(fixture, 'ruby-date-picker.own', RubyDatePicker).firstDayOfWeek()).toBe(3);
    expect(at(fixture, 'ruby-time-field.own', RubyTimeField).hour12()).toBe(false);
    expect(at(fixture, 'ruby-pricing.own', RubyPricing).currency()).toBe('CHF');
  });
}

function iconDefaults() {
  it('reads the app default', () => {
    TestBed.configureTestingModule({
      providers: [provideRuby({ iconSet: 'hugeicons' })],
    });
    expect(TestBed.inject(RubyIconSet).set()).toBe('hugeicons');
  });
}

function transitionDefaults() {
  const config: RubyConfigOptions = {
    transitions: { enabled: false, defaultAxis: 'y', shift: 40 },
  };

  it('read the app defaults', () => {
    const fixture = render(
      Shell,
      provideRouter([], withRubyViewTransitions()),
      provideRuby(config),
    );
    expect(transitions()).toMatchObject({
      enabled: false,
      shift: 40,
      defaultAxis: 'y',
    });
    expect(at(fixture, 'main', RubyRouteTransition).mode()).toBe('y');
  });

  it('let the options of withRubyViewTransitions win', () => {
    render(
      Shell,
      provideRouter([], withRubyViewTransitions({ defaultAxis: 'x', shift: 16 })),
      provideRuby(config),
    );
    expect(transitions()).toMatchObject({
      enabled: false,
      shift: 16,
      defaultAxis: 'x',
    });
  });

  it('let an input on the element win', () => {
    const fixture = render(
      Shell,
      provideRouter([], withRubyViewTransitions()),
      provideRuby(config),
    );
    expect(at(fixture, '.own', RubyRouteTransition).mode()).toBe('morph');
  });
}

function rootDefaults() {
  /** Both orders of the same two providers. */
  const orders = (a: Provider | EnvironmentProviders, b: Provider | EnvironmentProviders) =>
    [
      ['provideRuby first', [a, b]],
      ['provideRuby last', [b, a]],
    ] as const;

  it.each(
    orders(
      provideRuby({ labels: { remove: 'Entfernen', nextPage: 'Weiter' } }),
      provideRubyLabels({ nextPage: 'Nächste Seite' }),
    ),
  )('provideRubyLabels merges over the labels, %s', (_, providers) => {
    TestBed.configureTestingModule({ providers: [...providers] });
    expect(labels()).toMatchObject({
      remove: 'Entfernen',
      nextPage: 'Nächste Seite',
      previousPage: 'Previous page',
    });
  });

  it.each(orders(provideRuby({ iconSet: 'hugeicons' }), provideRubyIconSet('lucide')))(
    'provideRubyIconSet wins, %s',
    (_, providers) => {
      TestBed.configureTestingModule({ providers: [...providers] });
      expect(TestBed.inject(RubyIconSet).set()).toBe('lucide');
    },
  );

  it.each(
    orders(
      provideRuby({
        overlays: {
          scrollBehavior: 'block',
          edgePadding: 12,
          tooltip: { showDelay: 300 },
        },
      }),
      provideRubyOverlays({ scrollBehavior: 'reposition' }),
    ),
  )('provideRubyOverlays wins on scrollBehavior and keeps the rest, %s', (_, providers) => {
    const { tooltip } = floats(render(Floats, ...providers));
    expect(tooltip).toMatchObject({
      scrollBehavior: 'reposition',
      showDelay: 300,
      shift: { padding: 12 },
    });
  });

  it.each(
    orders(
      provideRuby({ dates: { firstDayOfWeek: 7 } }),
      provideDatePickerConfig({ firstDayOfWeek: 3 }),
    ),
  )('provideDatePickerConfig wins, %s', (_, providers) => {
    expect(dates(render(Dates, ...providers)).firstDayOfWeek).toBe(3);
  });
}

function componentDefaults() {
  const config: RubyConfigOptions = {
    defaults: { badge: { max: 9 }, pagination: { size: 9, edges: true } },
  };
  const badgeMax = (fixture: ComponentFixture<unknown>, selector: string) =>
    at(fixture, selector, RubyBadge).max();
  const probe = (fixture: ComponentFixture<unknown>, selector: string) =>
    at(fixture, selector, Probe);

  it('read the app defaults', () => {
    const fixture = render(Components, provideRuby(config));
    expect(badgeMax(fixture, 'ruby-badge.app')).toBe(9);
    expect(probe(fixture, 'ruby-test-probe.app').pagination).toEqual({
      size: 9,
      edges: true,
    });
  });

  it('let provideRubyDefaults on a subtree win per property, false and 0 included', () => {
    const fixture = render(Components, provideRuby(config));
    expect(badgeMax(fixture, 'ruby-test-region > ruby-badge')).toBe(0);
    const inner = probe(fixture, 'ruby-test-inner ruby-test-probe');
    expect(inner.pagination).toEqual({ size: 5, edges: false });
    // An unset property in the nearer provider keeps the ancestor's value.
    expect(inner.badge).toEqual({ max: 0 });
  });

  it('let an input on the element win', () => {
    expect(badgeMax(render(Components, provideRuby(config)), 'ruby-badge.own')).toBe(5);
  });

  it('keep the built-in value when nothing sets one', () => {
    const fixture = render(Components);
    expect(badgeMax(fixture, 'ruby-badge.app')).toBe(99);
    expect(probe(fixture, 'ruby-test-probe.app').pagination).toEqual({});
  });

  it('wire picker and composer defaults, with false on the element winning', () => {
    const fixture = render(
      Pickers,
      provideRuby({
        defaults: {
          multiSelect: { searchIcon: true, openOnFocus: true, clearable: true },
          promptComposer: { submitOn: 'mod-enter', clearOnSend: false },
        },
      }),
    );
    const app = at(fixture, 'ruby-multi-select.app', RubyMultiSelect);
    const own = at(fixture, 'ruby-multi-select.own', RubyMultiSelect);
    expect([app.searchIcon(), app.openOnFocus(), app.clearable()]).toEqual([true, true, true]);
    expect([own.searchIcon(), own.openOnFocus()]).toEqual([false, false]);
    const composer = at(fixture, 'ruby-prompt-composer.app', RubyPromptComposer);
    expect([composer.submitOn(), composer.clearOnSend()]).toEqual(['mod-enter', false]);
    expect(at(fixture, 'ruby-prompt-composer.own', RubyPromptComposer).submitOn()).toBe('enter');
  });

  it('wire time field, video and carousel defaults', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRuby({
          defaults: {
            timeField: { minuteStep: 15 },
            video: { controls: false, idleDelay: 900 },
            carousel: { autoplayPause: 'interaction' },
          },
        }),
      ],
    });
    expect(TestBed.createComponent(RubyTimeField).componentInstance.minuteStep()).toBe(15);
    const video = TestBed.createComponent(RubyVideo).componentInstance;
    expect([video.controls(), video.idleDelay()]).toEqual([false, 900]);
    expect(TestBed.createComponent(RubyCarousel).componentInstance.autoplayPause()).toBe(
      'interaction',
    );
  });

  it('keep the multi-select magnifier unset when nothing sets it', () => {
    const fixture = render(Pickers);
    expect(at(fixture, 'ruby-multi-select.app', RubyMultiSelect).searchIcon()).toBeUndefined();
  });

  const rootOwn = provideRubyDefaults({ pagination: { edges: false } });

  it('let provideRubyDefaults work at the root without provideRuby', () => {
    const fixture = render(Components, rootOwn);
    expect(probe(fixture, 'ruby-test-probe.app').pagination).toEqual({
      edges: false,
    });
    expect(badgeMax(fixture, 'ruby-badge.app')).toBe(99);
  });

  it.each([
    ['provideRuby first', [provideRuby(config), rootOwn]],
    ['provideRuby last', [rootOwn, provideRuby(config)]],
  ] as const)('merge provideRubyDefaults at the root over provideRuby, %s', (_, providers) => {
    const fixture = render(Components, ...providers);
    expect(probe(fixture, 'ruby-test-probe.app').pagination).toEqual({
      size: 9,
      edges: false,
    });
    expect(badgeMax(fixture, 'ruby-badge.app')).toBe(9);
  });
}
