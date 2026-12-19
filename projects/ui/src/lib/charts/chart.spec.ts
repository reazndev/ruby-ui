import { ChangeDetectionStrategy, Component, LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';

import { RubyChartLegend, RubyChartTip } from './chart';
import { RubyDonutChart } from './donut-chart';
import { RubyLineChart } from './line-chart';
import { bounds, categoryTicks, isTimeAxis, labelText, labelTitle } from './scale';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';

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
  template: `<ruby-line-chart
    aria-label="Revenue"
    [labels]="labels"
    [series]="series"
  />`,
})
class Host {
  readonly labels = [DAY, new Date(2026, 2, 31)];
  readonly series = [{ name: 'Revenue', values: [1234.5, 2000] }];
}

@Component({
  imports: [RubyLineChart, RubyChartTip, RubyChartLegend],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-line-chart
      [labels]="['Week']"
      [series]="series"
      [active]="0"
    >
      <ng-template
        rubyChartLegend
        let-item
        ><strong>{{ item.name }} {{ item.hidden }}</strong></ng-template
      >
      <ng-template
        rubyChartTip
        let-tip
        ><em>{{ tip.title }} {{ tip.rows[0]?.value }}</em></ng-template
      >
    </ruby-line-chart>
  `,
})
class TemplateHost {
  readonly series = [
    { name: 'One', values: [10] },
    { name: 'Two', values: [20] },
  ];
}

describe('Chart locale', () => {
  beforeAll(() => {
    // jsdom has no ResizeObserver, which the chart frame measures with.
    const ignore = (): void => undefined;
    if (typeof ResizeObserver !== 'undefined') {
      return;
    }
    globalThis.ResizeObserver = class {
      observe = ignore;
      unobserve = ignore;
      disconnect = ignore;
    };
  });

  it('renders typed tip and legend templates while keeping the series toggle', () => {
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(TemplateHost);
    fixture.detectChanges();
    const host: HTMLElement = fixtureHost(fixture);
    const toggle = host.querySelector<HTMLButtonElement>('.ruby-chart-legend button')!;
    expect(toggle.querySelector('strong')?.textContent).toBe('One false');
    expect(host.querySelector('.ruby-chart-tip em')?.textContent).toBe('Week 10');
    toggle.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(toggle.querySelector('strong')?.textContent).toBe('One true');
  });

  it('formats ticks, skips gaps and keeps a real zero in the table', () => {
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(RubyLineChart);
    fixture.componentRef.setInput('labels', ['M', 'T', 'W', 'T', 'F', 'S']);
    fixture.componentRef.setInput('series', [
      { name: 'Rate', values: [0.004, null, 0, NaN, Infinity] },
    ]);
    fixture.componentRef.setInput('format', { style: 'percent', maximumFractionDigits: 2 });
    fixture.detectChanges();
    const chart = fixture.componentInstance;
    expect(chart.domain().max).toBeLessThan(0.01);
    expect(chart.valueTicks().every((tick) => tick.label.includes('%'))).toBe(true);
    expect(chart.table().rows.map((row) => row[1])).toEqual(['0.4%', '', '0%', '', '', '']);
    expect(chart.tip(1).rows).toEqual([]);
    expect(chart.summary()).not.toMatch(/NaN|Infinity/);
    fixture.componentRef.setInput('tickFormat', (v: number) => `${v} ticks`);
    fixture.componentRef.setInput('tipFormat', (v: number) => `${v} units`);
    expect(chart.valueTicks()[0].label).toBe('0 ticks');
    expect(chart.tip(0).rows[0].value).toBe('0.004 units');
  });

  it('keeps legend space while series are cleared and drops it when the legend is disabled', () => {
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(RubyLineChart);
    fixture.componentRef.setInput('labels', ['Monday']);
    fixture.componentRef.setInput('series', [
      { name: 'A', values: [1] },
      { name: 'B', values: [2] },
    ]);
    fixture.detectChanges();
    const host: HTMLElement = fixtureHost(fixture);
    const legend = host.querySelector<HTMLElement>('.ruby-chart-legend');
    expect(legend?.querySelectorAll('button')).toHaveLength(2);
    fixture.componentRef.setInput('series', []);
    fixture.detectChanges();
    expect(host.querySelector('.ruby-chart-legend')).toBe(legend);
    expect(legend?.style.visibility).toBe('hidden');
    fixture.componentRef.setInput('legend', 'none');
    fixture.detectChanges();
    expect(host.querySelector('.ruby-chart-legend')).toBeNull();
  });

  it('ignores invalid dates and scans large datasets without argument spreading', () => {
    const invalid = new Date(NaN);
    expect(isTimeAxis([DAY, invalid])).toBe(false);
    expect(labelText(invalid, 'en')).toBe('');
    expect(labelTitle(invalid, 'en')).toBe('');
    const samples = Array.from({ length: 160000 }, (_, i) => i);
    expect(bounds([null, NaN, ...samples, Infinity])).toEqual([0, 159999]);
    const ticks = categoryTicks(30, 300, 40);
    expect(ticks.at(-1)).toBe(29);
    expect(((29 - ticks.at(-2)!) * 300) / 29).toBeGreaterThanOrEqual(68);
  });

  it("formats numbers and dates in Angular's LOCALE_ID", () => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'de-CH' }] });
    // jsdom has no Web Animations; at Instant nothing animates.
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const chart: RubyLineChart = fixture.debugElement
      .query(By.directive(RubyLineChart))
      .injector.get(RubyLineChart);

    const day = new Intl.DateTimeFormat('de-CH', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }).format(DAY);
    const value = new Intl.NumberFormat('de-CH', { maximumFractionDigits: 2 }).format(1234.5);
    expect(value).not.toBe(
      new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(1234.5),
    );
    expect(chart.table().rows[0]).toEqual([day, value]);
  });
});

it('keeps the donut announcement empty when no slice was hit', () => {
  const fixture = TestBed.createComponent(RubyDonutChart);
  fixture.componentRef.setInput('slices', [{ name: 'Last', value: 0 }]);
  const chart = fixture.componentInstance;
  expect(chart.tip(0).title).toBe('Last');
  expect(chart.tip(-1)).toStrictEqual({ title: '', rows: [] });
  expect(chart.tip(1)).toStrictEqual({ title: '', rows: [] });
});
