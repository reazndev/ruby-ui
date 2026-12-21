import { ChangeDetectionStrategy, Component, LOCALE_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';

import { RubyBarChart } from './bar-chart';
import { RubyChartLegend, RubyChartPoint, type RubyChartPointEvent, RubyChartTip } from './chart';
import { RubyDonutChart } from './donut-chart';
import { RubyLineChart } from './line-chart';
import {
  bounds,
  categoryTicks,
  isTimeAxis,
  labelText,
  labelTitle,
  type RubyChartLabel,
} from './scale';
import { fixtureHost } from '../../fixture-host';
import { RubyLocaleState } from '../foundations/config/locale';
import { RubyMotion } from '../foundations/motion/motion';

// setSpeed stores the pick and writes data-speed; specs share one window, so put both back.
afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

const DAY = new Date(2026, 2, 30);

// jsdom has no ResizeObserver, which the chart frame measures with.
function installResizeObserver(): void {
  const ignore = (): void => undefined;
  if (typeof ResizeObserver !== 'undefined') {
    return;
  }
  globalThis.ResizeObserver = class {
    observe = ignore;
    unobserve = ignore;
    disconnect = ignore;
  };
}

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
  beforeAll(installResizeObserver);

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

@Component({
  imports: [RubyLineChart, RubyChartPoint],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-line-chart
      aria-label="Visits"
      [labels]="['Mon', 'Tue', 'Wed']"
      [series]="[{ name: 'Visits', values: [1, 2, 3] }]"
      [selectable]="selectable()"
      [(selected)]="selected"
      (pointActivate)="events.push($event)"
    >
      <ng-template
        rubyChartPoint
        let-point
        ><i [attr.data-selected]="point.selected || null">{{ point.title }}</i></ng-template
      >
    </ruby-line-chart>
  `,
})
class SelectHost {
  readonly selectable = signal(true);
  readonly selected = signal<number | null>(null);
  readonly events: RubyChartPointEvent[] = [];
}

describe('Chart interaction', () => {
  beforeAll(installResizeObserver);

  function selectFixture() {
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(SelectHost);
    fixture.detectChanges();
    const body = fixtureHost(fixture).querySelector<HTMLElement>('.ruby-chart-body')!;
    const press = (key: string): void => {
      body.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));
      fixture.detectChanges();
    };
    return { fixture, body, press };
  }

  it('selects the active point with Enter and Space, reports it and clears it again', () => {
    const { fixture, body, press } = selectFixture();
    body.dispatchEvent(new FocusEvent('focus'));
    press('ArrowRight');
    press('Enter');
    expect(fixture.componentInstance.selected()).toBe(1);
    expect(fixture.componentInstance.events).toEqual([
      { index: 1, title: 'Tue', source: 'keyboard' },
    ]);
    const marked = fixtureHost(fixture).querySelector('.ruby-chart-point [data-selected]');
    expect(marked?.textContent).toBe('Tue');
    const live = fixtureHost(fixture).querySelector('.ruby-chart-sr[aria-live]');
    expect(live?.textContent).toBe('Tue: Visits 2, selected');
    press(' ');
    expect(fixture.componentInstance.selected()).toBeNull();
    expect(live?.textContent).toBe('Tue: Visits 2');
    expect(fixture.componentInstance.events).toHaveLength(2);
  });

  it('keeps the tapped point after the finger lifts, and lets the mouse leave after a click', () => {
    const { fixture, body } = selectFixture();
    const chart: RubyLineChart = fixture.debugElement
      .query(By.directive(RubyLineChart))
      .injector.get(RubyLineChart);
    const send = (...types: string[]) =>
      types.forEach((type) => body.dispatchEvent(new MouseEvent(type, { clientX: 400 })));
    chart.size.set({ w: 400, h: 240 });
    // The order browsers use for a tap: the pointer leaves before the plot takes focus.
    send('pointerdown', 'pointerleave', 'mousedown', 'focus');
    expect(chart.active()).toBeNull();
    send('click');
    expect(chart.active()).toBe(2);
    send('blur');
    expect(chart.active()).toBeNull();
    send('pointermove', 'mousedown', 'focus', 'click', 'pointerleave');
    expect(chart.active()).toBeNull();
    send('blur', 'focus');
    expect(chart.active()).toBe(0);
  });

  it('reports activation without selecting when the chart is not selectable', () => {
    const { fixture, body, press } = selectFixture();
    fixture.componentInstance.selectable.set(false);
    fixture.detectChanges();
    body.dispatchEvent(new FocusEvent('focus'));
    press('Enter');
    expect(fixture.componentInstance.selected()).toBeNull();
    expect(fixture.componentInstance.events).toEqual([
      { index: 0, title: 'Mon', source: 'keyboard' },
    ]);
  });

  it('draws one point template per point and keeps them out of the empty state', () => {
    const { fixture } = selectFixture();
    const host = fixtureHost(fixture);
    expect(
      [...host.querySelectorAll('.ruby-chart-point')].map((p) => p.textContent.trim()),
    ).toEqual(['Mon', 'Tue', 'Wed']);
    expect(host.querySelector('.ruby-chart-point')?.getAttribute('aria-hidden')).toBe('true');
    fixture.componentInstance.selected.set(2);
    fixture.detectChanges();
    expect(host.querySelector('[data-selected]')?.textContent).toBe('Wed');
  });

  it('colors the selected bar while nothing is hovered', () => {
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(RubyBarChart);
    fixture.componentRef.setInput('labels', ['A', 'B', 'C']);
    fixture.componentRef.setInput('series', [{ name: 'Sales', values: [3, 2, 1] }]);
    fixture.componentRef.setInput('selected', 0);
    fixture.detectChanges();
    fixture.detectChanges();
    const bars = [...fixtureHost(fixture).querySelectorAll('.ruby-chart-bar')];
    expect(bars.map((b) => b.hasAttribute('data-muted'))).toEqual([false, true, true]);
  });

  it('reaches the value axis range and formats category labels', () => {
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(RubyLineChart);
    fixture.componentRef.setInput('labels', ['a', 'b']);
    fixture.componentRef.setInput('series', [{ name: 'Rate', values: [10, 20] }]);
    fixture.componentRef.setInput('valueAxis', { max: 100 });
    fixture.componentRef.setInput('categoryFormat', (label: RubyChartLabel) =>
      String(label).toUpperCase(),
    );
    fixture.componentInstance.size.set({ w: 400, h: 240 });
    fixture.detectChanges();
    const chart = fixture.componentInstance;
    expect(chart.domain().max).toBe(100);
    expect(chart.categoryTicks().map((t) => t.label)).toEqual(['A', 'B']);
  });

  it('picks the date ticks from the new range while the axis still moves', async () => {
    TestBed.inject(RubyMotion).setSpeed(0);
    const line = TestBed.createComponent(RubyLineChart);
    const days = (n: number) =>
      Array.from({ length: n }, (_, i) => new Date(2026, 2, 31 - i)).reverse();
    line.componentRef.setInput('labels', days(8));
    line.componentRef.setInput('series', [{ name: 'Visits', values: Array(60).fill(1) }]);
    line.componentInstance.size.set({ w: 600, h: 240 });
    line.detectChanges();
    line.componentRef.setInput('labels', days(60));
    const dates = () => line.componentInstance.categoryTicks().map((t) => t.value);
    // The axis still shows the old week here; its ticks already belong to the new range.
    const during = dates();
    line.detectChanges();
    await new Promise((done) => setTimeout(done, 60));
    expect(during.length).toBeGreaterThan(0);
    expect(dates().length).toBeGreaterThan(during.length);
    expect(dates()).toEqual(expect.arrayContaining(during));
  });

  it('starts a bar name that is too long at the edge', () => {
    TestBed.inject(RubyMotion).setSpeed(0);
    const bars = TestBed.createComponent(RubyBarChart);
    bars.componentRef.setInput('orientation', 'horizontal');
    bars.componentRef.setInput('labels', ['Enterprise customers in Europe', 'EU']);
    bars.componentRef.setInput('series', [{ name: 'Sales', values: [3, 2] }]);
    bars.componentInstance.size.set({ w: 300, h: 240 });
    bars.detectChanges();
    expect(bars.componentInstance.categoryTicks().map((t) => t.anchor)).toEqual(['start', 'end']);
  });

  it('formats again when the app changes the locale while the chart is mounted', () => {
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(RubyLineChart);
    fixture.componentRef.setInput('labels', ['x']);
    fixture.componentRef.setInput('series', [{ name: 'Revenue', values: [1234.5] }]);
    fixture.detectChanges();
    const chart = fixture.componentInstance;
    const before = chart.table().rows[0][1];
    TestBed.inject(RubyLocaleState).locale.set('de-CH');
    expect(chart.table().rows[0][1]).toBe(
      new Intl.NumberFormat('de-CH', { maximumFractionDigits: 2 }).format(1234.5),
    );
    expect(chart.table().rows[0][1]).not.toBe(before);
  });
});
