import { ChangeDetectionStrategy, Component, PLATFORM_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { fixtureHost } from '../../fixture-host';
import { RubyViewTransitionImports, withRubyViewTransitions } from '../effects/view-transitions';
import { RubyAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';
import { type RubyIconData } from '../icons/format';
import { RubyIcon } from '../icons/icon';
import { rubyCheck, rubyEyeOff } from '../icons/icons';
import { onThemeChange } from '../pixel/core/palette';
import { RubyThemeWatch } from '../services/theme-watch';
import { provideRuby } from './config/config';
import { RubyMotion } from './motion/motion';
import { RubyTheme } from './theme/theme';

@Component({
  imports: [RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-icon
    [icon]="icon()"
    set="lucide"
  />`,
})
class IconHost {
  readonly icon = signal<RubyIconData>(rubyCheck);
}

@Component({
  imports: [RubyAutoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<section [rubySkeleton]="loading()"><p>Sample row</p></section>`,
})
class SkeletonHost {
  readonly loading = signal(true);
}

@Component({ changeDetection: ChangeDetectionStrategy.OnPush, template: '' })
class Page {}

@Component({
  imports: [RubyViewTransitionImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<main rubyRouteTransition><a rubyTransitionName="card">Card</a></main>`,
})
class ShellHost {}

const html = () => document.documentElement;

// Domino, the server DOM, has no dataset, animation frames or MutationObserver.
describe('On the server', () => {
  // Specs share one window: start each test without the attributes the browser services write.
  const clean = () => ['data-speed', 'data-theme'].forEach((name) => html().removeAttribute(name));

  beforeEach(() => {
    clean();
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    vi.stubGlobal('requestAnimationFrame', undefined);
    vi.stubGlobal('cancelAnimationFrame', undefined);
    vi.stubGlobal('MutationObserver', undefined);
    vi.spyOn(HTMLElement.prototype, 'dataset', 'get').mockImplementation(() => {
      throw new Error('The server DOM has no dataset');
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    clean();
  });

  it('RubyMotion leaves data-speed to the reduced-motion query and storage alone', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const motion = TestBed.inject(RubyMotion);
    TestBed.tick();
    expect(html().hasAttribute('data-speed')).toBe(false);

    motion.setSpeed(1);
    TestBed.tick();
    expect(html().hasAttribute('data-speed')).toBe(false);
    expect(setItem).not.toHaveBeenCalled();
    expect(() => TestBed.resetTestingModule()).not.toThrow();
  });

  it('RubyMotion writes the configured speed when reduced motion does not count', () => {
    TestBed.configureTestingModule({
      providers: [provideRuby({ motion: { speed: 'swift', respectReducedMotion: false } })],
    });
    TestBed.inject(RubyMotion);
    TestBed.tick();
    expect(html().getAttribute('data-speed')).toBe('1');
  });

  it('RubyTheme writes and removes data-theme and leaves storage alone', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const theme = TestBed.inject(RubyTheme);
    TestBed.tick();
    expect(html().hasAttribute('data-theme')).toBe(false);

    theme.mode.set('dark');
    TestBed.tick();
    expect(html().getAttribute('data-theme')).toBe('dark');

    theme.mode.set('light');
    TestBed.tick();
    expect(html().hasAttribute('data-theme')).toBe(false);
    expect(setItem).not.toHaveBeenCalled();
    expect(() => TestBed.resetTestingModule()).not.toThrow();
  });

  it('RubyIcon renders resting paths and swaps icons without a morph', () => {
    const fixture = TestBed.createComponent(IconHost);
    fixture.detectChanges();
    const paths = () => [...fixtureHost(fixture).querySelectorAll('ruby-icon path')];
    expect(paths().length).toBeGreaterThan(0);
    expect(paths().every((p) => Boolean(p.getAttribute('d')))).toBe(true);

    fixture.componentInstance.icon.set(rubyEyeOff);
    fixture.detectChanges();
    expect(paths().every((p) => Boolean(p.getAttribute('d')))).toBe(true);
    expect(() => fixture.destroy()).not.toThrow();
  });

  it('RubyIcon ends on a DOM that counts no element children', () => {
    vi.spyOn(Element.prototype, 'childElementCount', 'get').mockReturnValue(0);
    const fixture = TestBed.createComponent(IconHost);
    fixture.detectChanges();
    expect(fixtureHost(fixture).querySelectorAll('ruby-icon path').length).toBeGreaterThan(0);
  });

  it('RubyAutoSkeleton hides the sample content while it loads', () => {
    const fixture = TestBed.createComponent(SkeletonHost);
    fixture.detectChanges();
    const region = fixtureHost(fixture).querySelector('section')!;
    expect(region.getAttribute('data-ruby-skeleton')).toBe('pending');
    expect(region.getAttribute('aria-busy')).toBe('true');

    fixture.componentInstance.loading.set(false);
    fixture.detectChanges();
    expect(region.hasAttribute('data-ruby-skeleton')).toBe(false);
  });

  it('RubyViewTransitions navigates without touching the page', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'a', component: Page },
            { path: 'b', component: Page },
          ],
          withRubyViewTransitions(),
        ),
      ],
    });
    const fixture = TestBed.createComponent(ShellHost);
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/a');
    await router.navigateByUrl('/b');
    expect(html().hasAttribute('data-ruby-vt')).toBe(false);
    expect(() => fixture.destroy()).not.toThrow();
  });

  it('RubyThemeWatch starts without observers', () => {
    expect(TestBed.inject(RubyThemeWatch).version()).toBe(0);
    expect(() => TestBed.resetTestingModule()).not.toThrow();
  });

  it('onThemeChange subscribes to nothing', () => {
    const unsubscribe = onThemeChange(() => {
      /* The server has no theme events. */
    });
    expect(() => unsubscribe()).not.toThrow();
  });
});
