import { ChangeDetectionStrategy, Component, LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { RubyMotion } from '../foundations/motion/motion';
import { RubyLineChart } from './line-chart';

// setSpeed stores the pick and writes data-speed; specs share one window, so put both back.
afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

const DAY = new Date(2026, 2, 30);

@Component({
  imports: [RubyLineChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-line-chart aria-label="Revenue" [labels]="labels" [series]="series" />`,
})
class Host {
  readonly labels = [DAY, new Date(2026, 2, 31)];
  readonly series = [{ name: 'Revenue', values: [1234.5, 2000] }];
}

describe('Chart locale', () => {
  beforeAll(() => {
    // jsdom has no ResizeObserver, which the chart frame measures with.
    const ignore = (): void => undefined;
    globalThis.ResizeObserver ??= class {
      observe = ignore;
      unobserve = ignore;
      disconnect = ignore;
    };
  });

  it("formats numbers and dates in Angular's LOCALE_ID", () => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'de-CH' }] });
    // jsdom has no Web Animations; at Instant nothing animates.
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const chart: RubyLineChart = fixture.debugElement.query(By.directive(RubyLineChart)).componentInstance;

    const day = new Intl.DateTimeFormat('de-CH', { weekday: 'short', month: 'short', day: 'numeric' }).format(DAY);
    const value = new Intl.NumberFormat('de-CH', { maximumFractionDigits: 2 }).format(1234.5);
    expect(value).not.toBe(new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(1234.5));
    expect(chart.table().rows[0]).toEqual([day, value]);
  });
});
