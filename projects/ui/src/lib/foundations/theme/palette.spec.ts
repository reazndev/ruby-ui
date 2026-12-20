import { CSP_NONCE, PLATFORM_ID, type Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { RubyPalette, withRubyPalette } from './palette';
import { PALETTE_BASE } from './palette-base';
import { paletteCss, type RubyPaletteConfig } from './palette-css';
import { provideRuby } from '../config/config';

const ACCENT_TOKENS = [
  ...[100, 200, 300, 400, 500, 600, 700, 800, 900, 1000].map((step) => `--ruby-${step}`),
  '--ruby-bright',
  '--ruby-deep',
  '--ruby-on',
  '--pri-fg',
  '--pri-ink',
];
const BLUE: RubyPaletteConfig = { accent: '#0271f3', ground: '#f1f5f9' };

const tags = () => [...document.head.querySelectorAll('style#ruby-palette')];
const css = () => tags()[0]?.textContent ?? '';
/** The declarations of one block of the stylesheet, by its selector. */
const block = (sheet: string, selector: string) => sheet.split(selector)[1]?.split('}')[0] ?? '';

function start(palette: RubyPaletteConfig, ...providers: Provider[]): RubyPalette {
  TestBed.configureTestingModule({
    providers: [provideRuby({}, withRubyPalette(palette)), ...providers],
  });
  return TestBed.inject(RubyPalette);
}

describe('paletteCss', () => {
  it('writes the light, explicit dark and system dark blocks', () => {
    const sheet = paletteCss(BLUE);
    expect(sheet).toContain(":root, [data-theme='light'] {");
    expect(sheet).toContain("[data-theme='dark'] {");
    expect(sheet).toContain(
      "@media (prefers-color-scheme: dark) {\n  :root:not(:where([data-theme='light'])) {",
    );
  });

  it('sets every accent token and every neutral source in both modes', () => {
    expect.hasAssertions();
    const sheet = paletteCss(BLUE);
    const names = [...ACCENT_TOKENS, ...Object.keys(PALETTE_BASE.light)];
    for (const selector of [":root, [data-theme='light'] {", "[data-theme='dark'] {"]) {
      const declarations = block(sheet, selector);
      names.forEach((name) => expect(declarations).toContain(`${name}: `));
    }
    expect(block(sheet, "[data-theme='dark'] {")).toContain('--ruby-700: #0271f3;');
  });

  it('keeps floats on the custom ramp when the ground matches Ruby', () => {
    const sheet = paletteCss({ ground: '#eceae6' });
    const light = block(sheet, ":root, [data-theme='light'] {");
    expect(light).toContain('--l-f1-bg: #f4f2ee;');
    expect(light).toContain('--f1-top: #f4f2ee;');
    expect(light).not.toContain('--ruby-700');
  });

  it('tints the light ink toward the ground and keeps the dark ink black', () => {
    const sheet = paletteCss(BLUE);
    expect(block(sheet, ":root, [data-theme='light'] {")).not.toContain('--ink: 36 30 24;');
    expect(block(sheet, "[data-theme='dark'] {")).toContain('--ink: 0 0 0;');
  });

  it('ignores values that are not #rrggbb', () => {
    expect(paletteCss({ accent: '#zzzzzz', ground: '#fff' })).toBe('');
    // @ts-expect-error -- Verify the runtime fallback for non-hex input from JavaScript.
    expect(paletteCss({ accent: 'red' })).toBe('');
    expect(paletteCss({ accent: '#0271f3}</style>' })).toBe('');
    expect(paletteCss({})).toBe('');
  });
});

describe('withRubyPalette', () => {
  afterEach(() => {
    tags().forEach((tag) => tag.remove());
    document.documentElement.removeAttribute('data-ruby-palette');
    vi.restoreAllMocks();
  });

  it('writes the stylesheet at the end of head on start', () => {
    start(BLUE);
    expect(tags()).toHaveLength(1);
    expect(document.head.lastElementChild).toBe(tags()[0]);
    expect(css()).toBe(paletteCss(BLUE));
  });

  it('adds no style tag without colors', () => {
    start({});
    expect(tags()).toHaveLength(0);
  });

  it('renders on the server without reading computed styles', () => {
    const computed = vi.spyOn(window, 'getComputedStyle');
    start(BLUE, { provide: PLATFORM_ID, useValue: 'server' });
    expect(css()).toContain('--ruby-700: #0271f3;');
    expect(computed).not.toHaveBeenCalled();
  });

  it('stamps the CSP nonce', () => {
    start(BLUE, { provide: CSP_NONCE, useValue: 'n123' });
    expect(tags()[0]?.getAttribute('nonce')).toBe('n123');
  });

  it('updates the stylesheet and tells canvas effects on set and reset', () => {
    const setAttribute = vi.spyOn(Element.prototype, 'setAttribute');
    const palette = start(BLUE);

    palette.set({ accent: '#2f9e44' });
    expect(palette.palette()).toEqual({ accent: '#2f9e44' });
    expect(css()).toContain('--ruby-700: #2f9e44;');
    expect(css()).not.toContain('--gray-100');
    expect(document.documentElement.getAttribute('data-ruby-palette')).toBe('1');
    expect(setAttribute).toHaveBeenCalledWith('data-ruby-palette', '1');

    palette.reset();
    expect(css()).toBe(paletteCss(BLUE));
    expect(document.documentElement.getAttribute('data-ruby-palette')).toBe('2');
  });
});
