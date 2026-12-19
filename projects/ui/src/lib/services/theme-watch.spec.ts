import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';

import { RubyThemeWatch } from './theme-watch';

const settle = () => new Promise((resolve) => setTimeout(resolve));

describe('RubyThemeWatch', () => {
  afterEach(() => document.documentElement.removeAttribute('data-ruby-palette'));

  it('bumps when the palette changes', async () => {
    const watch = TestBed.inject(RubyThemeWatch);
    document.documentElement.setAttribute('data-ruby-palette', '1');
    await settle();
    expect(watch.version()).toBe(1);
  });
});
