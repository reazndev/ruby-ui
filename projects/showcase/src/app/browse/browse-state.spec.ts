import { catalogPages } from '@showcase/pages/catalog';
import { describe, expect, it } from 'vitest';

import { BrowseState } from './browse-state';

describe('Homepage', () => {
  it('features six controls without dropping or duplicating a Core family', () => {
    const browse = new BrowseState();
    const core = catalogPages('').filter((item) => item.collection === 'Core');
    const paths = browse.pages().map((page) => page.path);
    expect(paths.slice(0, 6)).toEqual(['button', 'tabs', 'switch', 'avatar', 'slider', 'card']);
    expect(paths.sort()).toEqual(core.map(({ page }) => page.path).sort());
  });

  it('finds variants across collections and restores the examples when search clears', () => {
    const browse = new BrowseState();
    browse.choose('Showpieces');
    const examples = browse.pages();
    expect(examples.some((page) => page.path === 'auth')).toBe(true);
    browse.query.set('multi-select');
    expect(browse.active()).toBeNull();
    expect(browse.pages().map((page) => page.path)).toEqual(['multi-select']);
    browse.query.set(' ');
    expect(browse.pages()).toEqual(examples);
  });

  it('lists Slider before Compare slider and clears the search when switching collections', () => {
    const browse = new BrowseState();
    browse.query.set('slider');
    expect(browse.pages()[0].path).toBe('slider');
    browse.choose('Experimental');
    expect(browse.query()).toBe('');
    expect(browse.pages().some((page) => page.path === 'ascii')).toBe(true);
  });
});
