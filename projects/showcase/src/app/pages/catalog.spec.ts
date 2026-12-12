import { describe, expect, it } from 'vitest';
import { catalogPages, FAMILIES, FAMILY_BY_PATH } from './catalog';
import { PAGES } from './registry';

describe('Showcase catalog', () => {
  it('places each route in exactly one family', () => {
    const paths = PAGES.map((page) => page.path);
    expect(new Set(paths).size).toBe(paths.length);
    expect(FAMILIES.flatMap((family) => family.demos.map((demo) => demo.path)).sort()).toEqual(paths.sort());
  });

  it('keeps related demos out of the main list and opens them directly from search', () => {
    expect(catalogPages('').some(({ page }) => page.path === 'pick-multi-select')).toBe(false);
    expect(catalogPages('Multi-select').map(({ page }) => page.path)).toEqual(['pick-multi-select']);
    expect(FAMILY_BY_PATH.get('pick-multi-select')?.page.path).toBe('pick-combobox');
    expect(catalogPages('Logos and quotes').map(({ page }) => page.path)).toEqual(['media-marquee']);
  });

  it('keeps task demos and experiments separate from Core', () => {
    expect(FAMILY_BY_PATH.get('sig-roster')?.collection).toBe('Showpieces');
    expect(FAMILY_BY_PATH.get('blk-pricing')?.collection).toBe('Showpieces');
    expect(FAMILY_BY_PATH.get('pixel-living-ascii')?.collection).toBe('Experimental');
    expect(FAMILY_BY_PATH.get('act-icon-button')?.collection).toBe('Core');
  });
});
