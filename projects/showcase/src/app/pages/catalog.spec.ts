import { describe, expect, it } from 'vitest';
import { PREVIEWS } from '../browse/previews';
import { catalogPages, FAMILIES, FAMILY_BY_PATH, sidebarPages } from './catalog';
import { PAGES } from './registry';

describe('Showcase catalog', () => {
  it.each([
    ['type ahead', 'Autocomplete'],
    ['How can I choose a date?', 'Date picker'],
    ['modal', 'Dialog'],
    ['searchable dropdown', 'Combobox'],
    ['preferences', 'Settings'],
    ['notifications', 'Toast'],
    ['profile picture', 'Avatar'],
    ['Logos and quotes', 'Marquee'],
  ])('puts the closest destination first for "%s"', (query, title) => {
    expect(catalogPages(query)[0]?.page.title).toBe(title);
  });

  it('places each route in exactly one family', () => {
    const paths = PAGES.map((page) => page.path);
    expect(new Set(paths).size).toBe(paths.length);
    expect(FAMILIES.flatMap((family) => family.demos.map((demo) => demo.path)).sort()).toEqual(paths.sort());
  });

  it('lists every page in the sidebar, variants included', () => {
    expect(sidebarPages('').map(({ page }) => page.path)).toEqual(PAGES.map((page) => page.path));
    expect(sidebarPages('Split button')[0]?.page.path).toBe('split-button');
  });

  it('keys gallery previews by their public routes', () => {
    for (const path of Object.keys(PREVIEWS)) expect(FAMILY_BY_PATH.has(path), path).toBe(true);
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
    ['Selectable list', 'selectable-list', 'listbox'],
  ])('finds %s as a variant and keeps its own URL', (title, path, family) => {
    expect(FAMILY_BY_PATH.get(path)?.page.path).toBe(family);
    expect(catalogPages(title).map(({ page }) => page.path)).toContain(path);
  });

  it('files each family under its section', () => {
    expect(FAMILY_BY_PATH.get('hover-roster')?.collection).toBe('Showpieces');
    expect(FAMILY_BY_PATH.get('pricing')?.collection).toBe('Core');
    expect(FAMILY_BY_PATH.get('living-ascii')?.collection).toBe('Shaders');
    expect(FAMILY_BY_PATH.get('view-transitions')?.collection).toBe('Animations');
    expect(FAMILY_BY_PATH.get('spotlight')?.collection).toBe('Visual effects');
    expect(FAMILY_BY_PATH.get('icon-button')?.collection).toBe('Core');
  });
});
