import { PREVIEWS } from '@showcase/browse/previews';
import { describe, expect, it } from 'vitest';

import { catalogPages, FAMILIES, FAMILY_BY_PATH } from './catalog';
import { PAGES } from './registry';

describe('Showcase catalog', () => {
  it.each([
    ['type ahead', 'Autocomplete'],
    ['How can I choose a date?', 'Date picker'],
    ['modal', 'Dialog'],
    ['searchable dropdown', 'Combobox'],
    ['preferences', 'Settings section'],
    ['notifications', 'Toast'],
    ['profile picture', 'Avatar'],
    ['Logos and quotes', 'Marquee'],
  ])('puts the closest destination first for "%s"', (query, title) => {
    expect(catalogPages(query)[0]?.page.title).toBe(title);
  });

  it('places each route in exactly one family', () => {
    const paths = PAGES.map((page) => page.path);
    expect(new Set(paths).size).toBe(paths.length);
    expect(FAMILIES.flatMap((family) => family.demos.map((demo) => demo.path)).sort()).toEqual(
      paths.sort(),
    );
  });

  it.each(['cursor', 'preloaders'])('keeps the %s URL without listing it', (path) => {
    expect.assertions(3);
    expect(FAMILY_BY_PATH.has(path)).toBe(true);
    for (const query of ['', path]) {
      expect(catalogPages(query).some(({ page }) => page.path === path)).toBe(false);
    }
  });

  it('keys gallery previews by their public routes', () => {
    expect(Object.keys(PREVIEWS).filter((path) => !FAMILY_BY_PATH.has(path))).toEqual([]);
  });

  it('keeps related demos out of the main list and opens them directly from search', () => {
    expect(catalogPages('').some(({ page }) => page.path === 'multi-select')).toBe(false);
    expect(catalogPages('Multi-select').map(({ page }) => page.path)).toEqual(['multi-select']);
    expect(catalogPages('Logos and quotes').map(({ page }) => page.path)).toEqual(['marquee']);
  });

  it.each([
    ['Button group', 'button-group', 'button'],
    ['Split button', 'split-button', 'button'],
    ['Autocomplete', 'autocomplete', 'input'],
    ['Combobox', 'combobox', 'select'],
    ['Multi-select', 'multi-select', 'select'],
    ['Custom rows', 'selectable-list', 'listbox'],
  ])('finds %s as a variant and keeps its own URL', (title, path, family) => {
    expect(FAMILY_BY_PATH.get(path)?.page.path).toBe(family);
    expect(catalogPages(title).map(({ page }) => page.path)).toContain(path);
  });

  it('keeps task demos and experiments separate from Core', () => {
    expect(FAMILY_BY_PATH.get('hover-roster')?.collection).toBe('Showpieces');
    expect(FAMILY_BY_PATH.get('hover-expand-gallery')?.page.path).toBe('gallery');
    expect(catalogPages('ExpandOnHover')[0]?.page.path).toBe('hover-expand-gallery');
    expect(FAMILY_BY_PATH.get('pricing')?.collection).toBe('Showpieces');
    expect(FAMILY_BY_PATH.get('living-ascii')?.collection).toBe('Experimental');
    expect(FAMILY_BY_PATH.get('icon-button')?.collection).toBe('Core');
  });
});
