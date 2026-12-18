import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { RubyMotion } from '../foundations/motion/motion';
import { RubyButton } from './button';

// setSpeed stores the pick and writes data-speed; specs share one window, so put both back.
afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

@Component({
  imports: [RubyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button rubyButton [loading]="loading()">Save</button>`,
})
class Host {
  readonly loading = signal(false);
}

describe('RubyButton', () => {
  it('adds the spinner on the first loading and keeps it', () => {
    // jsdom has no Web Animations; at Instant nothing animates.
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const spinner = () => (fixture.nativeElement as HTMLElement).querySelector('.ruby-btn-spinner ruby-spinner');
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
