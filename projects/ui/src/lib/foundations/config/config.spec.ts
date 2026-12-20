import { ApplicationInitStatus, CSP_NONCE, PLATFORM_ID, type Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { provideRuby, RubyConfig } from './config';
import { RUBY_CONFIG, RUBY_LABELS_OVERRIDE, type RubyConfigOptions } from './tokens';
import { RubyShapeAnimator } from '../shape/animator';

const tags = () => [...document.head.querySelectorAll('style#ruby-config')];
const css = () => tags()[0]?.textContent ?? '';

function start(config: RubyConfigOptions, ...providers: Provider[]): RubyConfig {
  TestBed.configureTestingModule({ providers: [provideRuby(config), ...providers] });
  return TestBed.inject(RubyConfig);
}

afterEach(() => {
  document.documentElement.removeAttribute('data-ruby-appearance');
  tags().forEach((tag) => tag.remove());
  vi.restoreAllMocks();
});

describe('Appearance', () => {
  it('starts in Base and preserves overrides across appearance changes', () => {
    const config = start({ style: { radius: '6px' } });
    const redraw = vi.spyOn(TestBed.inject(RubyShapeAnimator), 'redrawAll');
    const root = document.documentElement;
    expect(config.appearance()).toBe('base');
    expect(root.dataset['rubyAppearance']).toBe('base');
    config.setStyle({ depth: 0.7 });
    config.setAppearance('ruby');
    config.setAppearance('ruby');
    expect(config.appearance()).toBe('ruby');
    expect(root.dataset['rubyAppearance']).toBe('ruby');
    expect(redraw).toHaveBeenCalledOnce();
    expect(css()).toContain('--depth: 0.7');
    config.resetStyle();
    expect(config.appearance()).toBe('ruby');
    config.setAppearance('base');
    expect(css()).toContain('--r: 6px');
    expect(root.dataset['rubyAppearance']).toBe('base');
  });

  it('refreshes layout before drawing dependent shapes after a preset or font change', () => {
    const config = start({});
    const animator = TestBed.inject(RubyShapeAnimator);
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((job) => frames.push(job));
    let revision = 0;
    const measured: number[] = [];
    TestBed.runInInjectionContext(() =>
      animator.beforeRedraw(() => () => {
        revision++;
      }),
    );
    const shape = {
      measure: () => {
        measured.push(revision);
        return null;
      },
    };
    config.setAppearance('ruby');
    animator.queue(shape);
    frames.shift()?.(0);
    config.setStyle({ font: 'system-ui' });
    animator.queue(shape);
    frames.shift()?.(1);
    expect(measured).toStrictEqual([1, 2]);
  });

  it('renders the requested appearance on the server without a style tag', () => {
    const config = start({ appearance: 'ruby' }, { provide: PLATFORM_ID, useValue: 'server' });
    expect(document.documentElement.dataset['rubyAppearance']).toBe('ruby');
    expect(tags()).toHaveLength(0);
    const redraw = vi.spyOn(TestBed.inject(RubyShapeAnimator), 'redrawAll');
    config.setAppearance('base');
    expect(redraw).not.toHaveBeenCalled();
  });
});

describe('provideRuby', () => {
  it('writes the style options into one style tag at the end of head', () => {
    start({ style: { radius: '10px', density: 0.9, cardPadding: '12px 14px 14px' } });
    expect(tags()).toHaveLength(1);
    expect(document.head.lastElementChild).toBe(tags()[0]);
    expect(css()).toContain(':root {');
    expect(css()).toContain('--r: 10px;');
    expect(css()).toContain('--density: 0.9;');
    expect(css()).toContain('--card-pad-default: 12px 14px 14px;');
  });

  it('reuses the style tag the server rendered', () => {
    const rendered = document.createElement('style');
    rendered.id = 'ruby-config';
    rendered.setAttribute('nonce', 'from-server');
    document.head.appendChild(rendered);
    start({ style: { radius: '10px' } });
    expect(tags()).toEqual([rendered]);
    expect(rendered.getAttribute('nonce')).toBe('from-server');
    expect(css()).toContain('--r: 10px;');
  });

  it('adds no style tag without style options', () => {
    start({});
    expect(tags()).toHaveLength(0);
  });

  it('writes the route transitions shift with the style options', () => {
    start({ style: { radius: '10px' }, transitions: { shift: 40 } });
    expect(css()).toContain('--r: 10px;');
    expect(css()).toContain('--ruby-vt-shift: 40px;');
  });

  it('writes the shift alone when no style option is set', () => {
    start({ transitions: { shift: 0 } });
    expect(tags()).toHaveLength(1);
    expect(css()).toBe(':root {\n  --ruby-vt-shift: 0px;\n}');
  });

  it('drops values that could break out of the rule', () => {
    start({ style: { radius: '10px', font: '}</style><script>' } });
    expect(css()).toContain('--r: 10px;');
    expect(css()).not.toContain('--font');
  });

  it.each(['a /* b', 'a \\62', 'a\nb', 'calc(1px', "'Inter", '"Inter'])('drops %j', (font) => {
    start({ style: { radius: '10px', font } });
    expect(css()).not.toContain('--font');
  });

  it('keeps a font stack with quotes and a value with parentheses', () => {
    start({ style: { font: "'Inter', sans-serif", cardPadding: 'calc(8px + 2px)' } });
    expect(css()).toContain("--font: 'Inter', sans-serif;");
    expect(css()).toContain('--card-pad-default: calc(8px + 2px);');
  });

  it('gives a reused style tag the current nonce', () => {
    const rendered = document.createElement('style');
    rendered.id = 'ruby-config';
    rendered.setAttribute('nonce', 'stale');
    document.head.appendChild(rendered);
    start({ style: { radius: '10px' } }, { provide: CSP_NONCE, useValue: 'fresh' });
    expect(rendered.getAttribute('nonce')).toBe('fresh');
  });

  it('drops the labels of an earlier call', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    TestBed.configureTestingModule({
      providers: [provideRuby({ labels: { remove: 'Entfernen' } }), provideRuby({})],
    });
    expect(TestBed.inject(RUBY_LABELS_OVERRIDE)).toEqual({});
  });

  it.each(['browser', 'server'])('stamps the CSP nonce on the %s', (platform) => {
    start(
      { style: { radius: '10px' } },
      { provide: CSP_NONCE, useValue: 'n123' },
      { provide: PLATFORM_ID, useValue: platform },
    );
    expect(tags()[0]?.getAttribute('nonce')).toBe('n123');
  });

  it('warns when called twice and lets the last call win', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const last: RubyConfigOptions = { style: { radius: '6px' } };
    TestBed.configureTestingModule({
      providers: [provideRuby({ style: { radius: '10px' } }), provideRuby(last)],
    });
    expect(TestBed.inject(RUBY_CONFIG)).toBe(last);
    expect(warn).toHaveBeenCalledOnce();
    expect(css()).toContain('--r: 6px;');
  });
});

describe('RubyConfig', () => {
  it('updates the tokens live and redraws shapes only when outlines change', () => {
    const config = start({ style: { radius: '10px' } });
    const redraw = vi.spyOn(TestBed.inject(RubyShapeAnimator), 'redrawAll');

    config.setStyle({ depth: 0.6 });
    expect(config.style()).toEqual({ radius: '10px', depth: 0.6 });
    expect(css()).toContain('--depth: 0.6;');
    expect(redraw).not.toHaveBeenCalled();

    config.setStyle({ smooth: 0.8 });
    expect(css()).toContain('--smooth: 0.8;');
    expect(redraw).toHaveBeenCalledOnce();

    config.resetStyle();
    expect(config.style()).toEqual({ radius: '10px' });
    expect(css()).not.toContain('--smooth');
    expect(css()).not.toContain('--depth');
    expect(redraw).toHaveBeenCalledTimes(2);
  });

  it('empties its style tag when reset to no options', () => {
    const config = start({});
    config.setStyle({ radius: '6px' });
    expect(css()).toContain('--r: 6px;');
    config.resetStyle();
    expect(tags()).toHaveLength(1);
    expect(css()).toBe('');
  });

  it('skips the redraw on the server', () => {
    const config = start({}, { provide: PLATFORM_ID, useValue: 'server' });
    const redraw = vi.spyOn(TestBed.inject(RubyShapeAnimator), 'redrawAll');
    config.setStyle({ radius: '6px' });
    expect(redraw).not.toHaveBeenCalled();
  });
});

describe('provideRuby at bootstrap', () => {
  const html = document.documentElement;
  const clean = () => {
    html.removeAttribute('data-theme');
    html.removeAttribute('data-speed');
    localStorage.clear();
  };
  beforeEach(clean);
  afterEach(clean);

  it('writes the configured theme and speed before any component reads them', async () => {
    TestBed.configureTestingModule({
      providers: [provideRuby({ theme: { mode: 'dark' }, motion: { speed: 'swift' } })],
    });
    await TestBed.inject(ApplicationInitStatus).donePromise;
    TestBed.tick();
    expect(html.getAttribute('data-theme')).toBe('dark');
    expect(html.getAttribute('data-speed')).toBe('1');
  });
});
