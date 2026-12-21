import { TestBed } from '@angular/core/testing';
import { afterEach, expect, it, vi } from 'vitest';

import { RubyBanner } from './banner';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';

afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

it('stops clipping when the speed changes to Instant while it closes', () => {
  const motion = TestBed.inject(RubyMotion);
  motion.setSpeed(2);
  const fixture = TestBed.createComponent(RubyBanner);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  // jsdom has no Web Animations.
  Object.defineProperty(host, 'animate', { value: () => ({ cancel: vi.fn() }) });

  fixture.componentRef.setInput('open', false);
  fixture.detectChanges();
  expect(host.style.overflowY).toBe('clip');

  motion.setSpeed(0);
  fixture.componentRef.setInput('open', true);
  fixture.detectChanges();
  expect(host.style.overflowY).toBe('');
  expect(host.hidden).toBe(false);
});
