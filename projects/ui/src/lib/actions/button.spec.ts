import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RubyButton, RubyButtonStyle } from './button';
import { RubyButtonBody } from './button-surface';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';
import { RubyPopoverTrigger } from '../overlays/popover';

// jsdom has no layout observer for the button shape.
beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    },
  );
});

// setSpeed stores the pick and writes data-speed; specs share one window, so put both back.
afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

@Component({
  imports: [RubyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button
    rubyButton
    [loading]="loading()"
    >Save</button
  >`,
})
class Host {
  readonly loading = signal(false);
}

@Component({
  selector: 'button[rubyAppButton]',
  imports: [RubyButtonBody],
  hostDirectives: [{ directive: RubyButtonStyle, inputs: ['variant', 'disabled'] }],
  template: '<span rubyButtonBody><ng-content /></span>',
})
class AppButton {}

@Component({
  imports: [AppButton, RubyButton, RubyPopoverTrigger],
  template: `
    <button
      rubyAppButton
      variant="primary"
      disabled
      [rubyPopoverTrigger]="panel"
      >Save</button
    >
    <ng-template #panel />
    <button
      rubyButton
      #native="rubyButton"
      [attr.aria-controls]="native.el.id"
      id="action"
      >Action</button
    >
  `,
})
class CustomHost {}

describe('RubyButton', () => {
  it('keeps the style, native element and behavior on a custom button host', () => {
    const fixture = TestBed.createComponent(CustomHost);
    fixture.detectChanges();
    const [custom, native] = fixtureHost(fixture).querySelectorAll('button');
    expect(custom.classList.contains('ruby-btn')).toBe(true);
    expect(custom.getAttribute('data-variant')).toBe('primary');
    expect(custom.disabled).toBe(true);
    expect(custom.getAttribute('aria-expanded')).toBe('false');
    expect(custom.type).toBe('button');
    expect(native.getAttribute('aria-controls')).toBe('action');
  });

  it('adds the spinner on the first loading and keeps it', () => {
    // jsdom has no Web Animations; at Instant nothing animates.
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const spinner = () => fixtureHost(fixture).querySelector('.ruby-btn-spinner ruby-spinner');
    const setLoading = (loading: boolean) => {
      fixture.componentInstance.loading.set(loading);
      fixture.detectChanges();
    };

    expect(spinner()).toBeNull();
    setLoading(true);
    const shown = spinner();
    expect(shown).not.toBeNull();
    setLoading(false);
    expect(spinner()).toBe(shown);
  });
});
