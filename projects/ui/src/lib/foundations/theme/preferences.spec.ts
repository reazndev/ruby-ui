import { TestBed } from '@angular/core/testing';
import { afterEach, expect, it } from 'vitest';

import { RubyPreferences } from './preferences';
import { provideRuby } from '../config/config';

afterEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-ruby-contrast');
  document.documentElement.removeAttribute('data-ruby-reduce-transparency');
});

it('applies app defaults without storing user choices by default', () => {
  TestBed.configureTestingModule({
    providers: [provideRuby({ preferences: { moreContrast: true } })],
  });
  const prefs = TestBed.inject(RubyPreferences);
  prefs.reduceTransparency.set(true);
  TestBed.tick();
  expect(document.documentElement.hasAttribute('data-ruby-contrast')).toBe(true);
  expect(document.documentElement.hasAttribute('data-ruby-reduce-transparency')).toBe(true);
  expect(localStorage.getItem('ru-reduceTransparency')).toBeNull();
});

it('remembers an override only until the user returns to the default', () => {
  localStorage.setItem('ru-smoothCaret', 'false');
  TestBed.configureTestingModule({ providers: [provideRuby({ preferences: { persist: true } })] });
  const prefs = TestBed.inject(RubyPreferences);
  expect(prefs.smoothCaret()).toBe(false);
  prefs.smoothCaret.set(true);
  TestBed.tick();
  expect(localStorage.getItem('ru-smoothCaret')).toBeNull();
});
