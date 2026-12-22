import { ApplicationInitStatus, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideRuby, RubyConfig, RubyMotion, RubyPalette, RubyTheme } from '@reazndev/ruby-ui';
import { RubyBreakpoints } from '@reazndev/ruby-ui/services';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from './app';
import { appConfig } from './app.config';
import { APPEARANCE_KEY, loadAppearance, parseAppearance, saveAppearance } from './preferences';
import { SitePalette } from './site-palette/site-palette';
import { SitePaletteForm } from './site-palette/site-palette-form';

const narrow = signal(false);

function fixtureHost(fixture: { readonly nativeElement: unknown }): HTMLElement {
  const host = fixture.nativeElement;
  if (!(host instanceof HTMLElement)) {
    throw new TypeError('Expected an HTML fixture host');
  }
  return host;
}

function queryRequired<T extends Element>(
  root: ParentNode,
  selector: string,
  ctor: new () => T,
): T {
  const el = root.querySelector(selector);
  if (!(el instanceof ctor)) {
    throw new TypeError(`Missing ${selector}`);
  }
  return el;
}

function stubBrowser(): void {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      public observe = vi.fn();
      public unobserve = vi.fn();
      public disconnect = vi.fn();
    },
  );
  Object.defineProperty(Element.prototype, 'scrollIntoView', {
    configurable: true,
    value: vi.fn(),
  });
}

function resetDom(): void {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-ruby-appearance');
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('data-speed');
  document.documentElement.removeAttribute('data-ruby-palette');
  document.getElementById('ruby-config')?.remove();
  document.getElementById('ruby-palette')?.remove();
}

async function mountApp(useAppConfig = false) {
  TestBed.configureTestingModule({
    providers: useAppConfig
      ? [...appConfig.providers, { provide: RubyBreakpoints, useValue: { isNarrowShell: narrow } }]
      : [
          provideRouter([]),
          provideRuby({ appearance: 'ruby', preferences: { persist: true } }),
          { provide: RubyBreakpoints, useValue: { isNarrowShell: narrow } },
        ],
  });
  if (useAppConfig) {
    await TestBed.inject(ApplicationInitStatus).donePromise;
  }
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
}

describe('Appearance preferences', () => {
  afterEach(resetDom);

  it('parses valid values and falls back to ruby when empty, invalid or blocked', () => {
    expect(parseAppearance('base')).toBe('base');
    expect(parseAppearance('ruby')).toBe('ruby');
    expect(parseAppearance('sepia')).toBeNull();
    expect(parseAppearance(null)).toBeNull();

    expect(loadAppearance()).toBe('ruby');
    saveAppearance('base');
    expect(localStorage.getItem(APPEARANCE_KEY)).toBe('base');
    expect(loadAppearance()).toBe('base');

    localStorage.setItem(APPEARANCE_KEY, 'invalid');
    expect(loadAppearance()).toBe('ruby');

    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(loadAppearance()).toBe('ruby');
    expect(() => saveAppearance('base')).not.toThrow();
  });
});

describe('Showcase appearance switch', () => {
  beforeEach(() => {
    narrow.set(false);
    stubBrowser();
  });

  afterEach(resetDom);

  it('defaults to Ruby and places one Appearance segmented control above speed', async () => {
    const fixture = await mountApp(true);
    const root = fixtureHost(fixture);

    expect(TestBed.inject(RubyConfig).appearance()).toBe('ruby');
    expect(document.documentElement.getAttribute('data-ruby-appearance')).toBe('ruby');

    const controls = root.querySelectorAll('ruby-segmented[aria-label="Appearance"]');
    expect(controls).toHaveLength(1);
    const appearance = queryRequired(root, 'ruby-segmented[aria-label="Appearance"]', HTMLElement);
    const speed = queryRequired(root, '.side-speed', HTMLElement);
    expect(
      Boolean(appearance.compareDocumentPosition(speed) & Node.DOCUMENT_POSITION_FOLLOWING),
    ).toBe(true);

    const buttons = [...appearance.querySelectorAll<HTMLButtonElement>('button')];
    expect(buttons.map((b) => b.textContent.trim())).toStrictEqual(['Base', 'Ruby']);
    expect(buttons[1].getAttribute('aria-checked')).toBe('true');
  });

  it('keeps arrow navigation within the appearance control', async () => {
    const fixture = await mountApp(true);
    const group = queryRequired(fixtureHost(fixture), '.side-appearance', HTMLElement);
    const ruby = queryRequired(group, '[rubyToggle="ruby"]', HTMLButtonElement);
    const base = queryRequired(group, '[rubyToggle="base"]', HTMLButtonElement);
    expect(ruby.tabIndex).toBe(0);
    ruby.focus();
    ruby.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(base);
    expect(TestBed.inject(RubyConfig).appearance()).toBe('base');
  });

  it('persists switches and preserves theme and motion speed', async () => {
    const fixture = await mountApp(true);
    const root = fixtureHost(fixture);
    const config = TestBed.inject(RubyConfig);
    const theme = TestBed.inject(RubyTheme);
    const motion = TestBed.inject(RubyMotion);
    theme.mode.set('dark');
    motion.setSpeed(1);
    fixture.detectChanges();

    const buttons = [
      ...root.querySelectorAll<HTMLButtonElement>('ruby-segmented[aria-label="Appearance"] button'),
    ];
    buttons[0].click();
    fixture.detectChanges();

    expect(config.appearance()).toBe('base');
    expect(document.documentElement.getAttribute('data-ruby-appearance')).toBe('base');
    expect(localStorage.getItem(APPEARANCE_KEY)).toBe('base');
    expect(theme.mode()).toBe('dark');
    expect(motion.speed()).toBe(1);

    buttons[1].click();
    fixture.detectChanges();

    expect(config.appearance()).toBe('ruby');
    expect(document.documentElement.getAttribute('data-ruby-appearance')).toBe('ruby');
    expect(localStorage.getItem(APPEARANCE_KEY)).toBe('ruby');
  });

  it('restores a saved base preference on startup', async () => {
    localStorage.setItem(APPEARANCE_KEY, 'base');
    const fixture = await mountApp(true);
    expect(TestBed.inject(RubyConfig).appearance()).toBe('base');
    expect(document.documentElement.getAttribute('data-ruby-appearance')).toBe('base');
    fixture.destroy();
  });

  it('falls back to Ruby when saved preference is invalid', async () => {
    localStorage.setItem(APPEARANCE_KEY, 'neon');
    const fixture = await mountApp(true);
    expect(TestBed.inject(RubyConfig).appearance()).toBe('ruby');
    expect(document.documentElement.getAttribute('data-ruby-appearance')).toBe('ruby');
    fixture.destroy();
  });

  it('keeps an in-memory appearance switch when storage is blocked', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    const fixture = await mountApp();
    const root = fixtureHost(fixture);
    const config = TestBed.inject(RubyConfig);
    expect(config.appearance()).toBe('ruby');

    queryRequired(
      root,
      'ruby-segmented[aria-label="Appearance"] button',
      HTMLButtonElement,
    ).click();
    fixture.detectChanges();

    expect(config.appearance()).toBe('base');
    expect(document.documentElement.getAttribute('data-ruby-appearance')).toBe('base');
  });

  it('keeps the mobile drawer open while switching appearance in the footer', async () => {
    narrow.set(true);
    const fixture = await mountApp();
    const root = fixtureHost(fixture);
    queryRequired(root, '[rubySidebarTrigger]', HTMLButtonElement).click();
    fixture.detectChanges();

    expect(root.querySelector('ruby-sidebar')?.hasAttribute('data-open')).toBe(true);

    queryRequired(
      root,
      'ruby-segmented[aria-label="Appearance"] button',
      HTMLButtonElement,
    ).click();
    fixture.detectChanges();

    expect(TestBed.inject(RubyConfig).appearance()).toBe('base');
    expect(root.querySelector('ruby-sidebar')?.hasAttribute('data-open')).toBe(true);
  });

  it('names the site whose colors are in use on the palette button', async () => {
    localStorage.setItem(
      'sc-site-palette',
      JSON.stringify({ url: 'https://www.example.com/pricing', bg: '#102030', accent: null }),
    );
    const fixture = await mountApp();
    const button = queryRequired(fixtureHost(fixture), '.side-row .side-field', HTMLButtonElement);

    expect(button.textContent.trim()).toBe('example.com');
    expect(button.getAttribute('aria-label')).toBe('Site colors from example.com');

    TestBed.inject(SitePalette).reset();
    fixture.detectChanges();

    expect(button.textContent.trim()).toBe("Try your site's colors");
    expect(button.hasAttribute('aria-label')).toBe(false);
  });

  it('keeps site palette across switches and restores the active appearance on reset', async () => {
    localStorage.setItem(
      'sc-site-palette',
      JSON.stringify({ url: 'example.com', bg: '#102030', accent: null }),
    );
    const fixture = await mountApp();
    const config = TestBed.inject(RubyConfig);
    const site = TestBed.inject(SitePalette);
    const palette = TestBed.inject(RubyPalette);

    expect(site.palette()).toStrictEqual({ url: 'example.com', bg: '#102030', accent: null });
    expect(palette.palette()).toStrictEqual({ ground: '#102030' });

    config.setAppearance('base');
    fixture.detectChanges();

    expect(site.palette()).toStrictEqual({ url: 'example.com', bg: '#102030', accent: null });
    expect(document.getElementById('ruby-palette')).not.toBeNull();

    const formFixture = TestBed.createComponent(SitePaletteForm);
    formFixture.detectChanges();
    const formEl = fixtureHost(formFixture);
    const swatches = formEl.querySelectorAll<HTMLElement>('.swatches i');
    expect(swatches[1].style.background).toBe('var(--accent)');
    const resetButton = queryRequired(formEl, 'button[rubyIconButton]', HTMLButtonElement);
    expect(resetButton.getAttribute('aria-label')).toBe('Reset site colors');

    resetButton.click();
    formFixture.detectChanges();
    TestBed.tick();

    expect(site.palette()).toBeNull();
    expect(palette.palette()).toStrictEqual({});
    expect(document.getElementById('ruby-palette')?.textContent).toBe('');
    expect(document.documentElement.getAttribute('data-ruby-appearance')).toBe('base');
  });
});
