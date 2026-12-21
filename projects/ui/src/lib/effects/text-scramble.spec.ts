import { TestBed } from '@angular/core/testing';
import { afterEach, expect, it, vi } from 'vitest';

import { RubyTextScramble } from './text-scramble';
import { fixtureHost } from '../../fixture-host';

afterEach(() => vi.unstubAllGlobals());

it('clears the scrambled glyph of a character that turns into a space midway', () => {
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  const fixture = TestBed.createComponent(RubyTextScramble);
  fixture.componentRef.setInput('text', 'abc');
  fixture.detectChanges();
  const cells = () => [...fixtureHost(fixture).querySelectorAll('.ruby-scr-ch')];
  expect(cells().map((c) => c.hasAttribute('data-glyph'))).toEqual([true, true, true]);

  fixture.componentRef.setInput('text', 'a c');
  fixture.detectChanges();
  expect(cells().map((c) => c.hasAttribute('data-glyph'))).toEqual([true, false, true]);
});

it('is destroyed where there are no animation frames, as on the server', () => {
  vi.stubGlobal('cancelAnimationFrame', undefined);
  const fixture = TestBed.createComponent(RubyTextScramble);
  expect(() => fixture.destroy()).not.toThrow();
});

it('scrambles a flag or a joined emoji as one character', () => {
  const fixture = TestBed.createComponent(RubyTextScramble);
  fixture.componentRef.setInput('text', '🇨🇭👨‍👩‍👧é');
  fixture.detectChanges();
  const cells = [...fixtureHost(fixture).querySelectorAll('.ruby-scr-ch')];
  expect(cells.map((c) => c.textContent)).toEqual(['🇨🇭', '👨‍👩‍👧', 'é']);
});
