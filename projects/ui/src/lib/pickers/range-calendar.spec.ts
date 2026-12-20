import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type RubyCalendarMonths, RubyRangeCalendar } from './calendar';
import { RubyDateRangePicker } from './date-range-picker';
import { firstPage } from './range-band';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';

beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));
afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

@Component({
  imports: [RubyRangeCalendar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-range-calendar
      [months]="months()"
      [min]="min()"
      [max]="max()"
      [(focusedDate)]="focused"
      [(startDate)]="start"
      [(endDate)]="end"
    />
  `,
})
class RangeHost {
  readonly months = signal<RubyCalendarMonths>(2);
  readonly min = signal<Date | undefined>(undefined);
  readonly max = signal<Date | undefined>(undefined);
  readonly focused = signal<Date>(new Date(2026, 0, 15));
  readonly start = signal<Date | undefined>(undefined);
  readonly end = signal<Date | undefined>(undefined);
}

function render(setup: (host: RangeHost) => void = () => undefined) {
  const fixture: ComponentFixture<RangeHost> = TestBed.createComponent(RangeHost);
  setup(fixture.componentInstance);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const months = () => [...host.querySelectorAll<HTMLElement>('ruby-calendar-month')];
  const titles = () => months().map((m) => m.querySelector('.ruby-cal-title')!.textContent.trim());
  /** The in-month day button for `date` inside month `index`. */
  const day = (index: number, date: Date) =>
    months()[index].querySelector<HTMLButtonElement>(
      `.ruby-cal-day[data-date="${date.getTime()}"]:not([data-outside-month])`,
    );
  const nav = (label: string) => host.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`);
  const settle = () => {
    fixture.detectChanges();
    fixture.detectChanges();
  };
  settle();
  return { fixture, host, months, titles, day, nav, settle, state: fixture.componentInstance };
}

describe('firstPage', () => {
  it('keeps the shown months while focus stays inside them', () => {
    expect(firstPage(10, 2, 10)).toBe(10);
    expect(firstPage(11, 2, 10)).toBe(10);
  });
  it('slides one month when focus steps past the last, and puts far jumps first', () => {
    expect(firstPage(12, 2, 10)).toBe(11);
    expect(firstPage(9, 2, 10)).toBe(9);
    expect(firstPage(30, 2, 10)).toBe(30);
    expect(firstPage(5, 2, undefined)).toBe(5);
  });
});

describe('RubyRangeCalendar months', () => {
  it('shows one month by default, with both arrows', () => {
    const { months, nav } = render((h) => h.months.set(1));
    expect(months()).toHaveLength(1);
    expect(months()[0].hasAttribute('data-page')).toBe(false);
    expect(nav('Previous month')).toBeTruthy();
    expect(nav('Next month')).toBeTruthy();
  });

  it('shows two adjacent months, each grid labelled by its own title', () => {
    const { months, titles, host } = render();
    expect(months()).toHaveLength(2);
    expect(titles()).toEqual(['January 2026', 'February 2026']);
    const grids = [...host.querySelectorAll('[role="grid"]')];
    expect(grids).toHaveLength(2);
    const labels = grids.map((g) => g.getAttribute('aria-labelledby'));
    expect(labels[0]).toBeTruthy();
    expect(labels[0]).not.toBe(labels[1]);
    expect(host.querySelector(`#${labels[1] ?? ''}`)?.textContent).toContain('February 2026');
  });

  it('puts the arrows on the outer edges and pages both months together', () => {
    const { months, titles, nav, settle } = render();
    expect(months()[0].querySelector('[aria-label="Previous month"]')).toBeTruthy();
    expect(months()[0].querySelector('[aria-label="Next month"]')).toBeNull();
    expect(months()[1].querySelector('[aria-label="Next month"]')).toBeTruthy();
    expect(months()[1].querySelector('[aria-label="Previous month"]')).toBeNull();

    nav('Next month')!.click();
    settle();
    expect(titles()).toEqual(['February 2026', 'March 2026']);
    nav('Previous month')!.click();
    settle();
    nav('Previous month')!.click();
    settle();
    expect(titles()).toEqual(['December 2025', 'January 2026']);
  });

  it('keeps the months adjacent across a year', () => {
    const { titles } = render((h) => h.focused.set(new Date(2025, 11, 20)));
    expect(titles()).toEqual(['December 2025', 'January 2026']);
  });

  it('selects a range from the first month into the second', () => {
    const { day, settle, state, titles } = render();
    day(0, new Date(2026, 0, 20))!.click();
    settle();
    day(1, new Date(2026, 1, 5))!.click();
    settle();
    expect(state.start()).toEqual(new Date(2026, 0, 20));
    expect(state.end()).toEqual(new Date(2026, 1, 5));
    // Picking in the second month does not slide the view.
    expect(titles()).toEqual(['January 2026', 'February 2026']);
    expect(day(0, new Date(2026, 0, 20))!.hasAttribute('data-range-start')).toBe(true);
    expect(day(1, new Date(2026, 1, 5))!.hasAttribute('data-range-end')).toBe(true);
    expect(day(1, new Date(2026, 1, 2))!.hasAttribute('data-range-between')).toBe(true);
  });

  it('selects a range backwards from the second month into the first', () => {
    const { day, settle, state } = render();
    day(1, new Date(2026, 1, 10))!.click();
    settle();
    day(0, new Date(2026, 0, 12))!.click();
    settle();
    expect(state.start()).toEqual(new Date(2026, 0, 12));
    expect(state.end()).toEqual(new Date(2026, 1, 10));
  });

  it('hides the neighbouring days in each month so no day shows twice', () => {
    const { months } = render();
    const outside = months()[0].querySelector<HTMLElement>('.ruby-cal-day[data-outside-month]')!;
    expect(getComputedStyle(outside).visibility).toBe('hidden');
  });

  it('moves keyboard focus into the next month without sliding, then slides past it', async () => {
    expect.hasAssertions();
    const { day, settle, titles, state } = render((h) => h.focused.set(new Date(2026, 0, 31)));
    day(0, new Date(2026, 0, 31))!.focus();
    day(0, new Date(2026, 0, 31))!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    settle();
    await vi.waitFor(() => {
      settle();
      expect(document.activeElement).toBe(day(1, new Date(2026, 1, 1)));
    });
    expect(titles()).toEqual(['January 2026', 'February 2026']);

    state.focused.set(new Date(2026, 1, 28));
    settle();
    day(1, new Date(2026, 1, 28))!.focus();
    day(1, new Date(2026, 1, 28))!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    await vi.waitFor(() => {
      settle();
      expect(titles()).toEqual(['February 2026', 'March 2026']);
      expect(document.activeElement).toBe(day(1, new Date(2026, 2, 1)));
    });
  });

  it('gives each grid one tab stop', () => {
    const { months } = render((h) => h.focused.set(new Date(2026, 1, 3)));
    const stops = months().map((m) => m.querySelectorAll('.ruby-cal-day[tabindex="0"]').length);
    expect(stops).toEqual([1, 1]);
  });

  it('respects min and max on the outer arrows', () => {
    const { nav } = render((h) => {
      h.min.set(new Date(2026, 0, 1));
      h.max.set(new Date(2026, 1, 20));
    });
    expect(nav('Previous month')!.disabled).toBe(true);
    expect(nav('Next month')!.disabled).toBe(true);
  });
});

describe('RubyDateRangePicker months', () => {
  @Component({
    imports: [RubyDateRangePicker],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `<ruby-date-range-picker
      look="field"
      aria-label="Trip"
      [months]="2"
      [(open)]="open"
      [(start)]="start"
      [(end)]="end"
    />`,
  })
  class PickerHost {
    readonly open = signal(false);
    readonly start = signal<Date | undefined>(new Date(2026, 0, 20));
    readonly end = signal<Date | undefined>(undefined);
  }

  it('opens two months and closes once the end is picked in the second', async () => {
    expect.hasAssertions();
    const fixture = TestBed.createComponent(PickerHost);
    fixture.detectChanges();
    fixture.componentInstance.open.set(true);
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(document.querySelectorAll('ruby-popover ruby-calendar-month')).toHaveLength(2);
    });
    const end = new Date(2026, 1, 3);
    document
      .querySelectorAll('ruby-popover ruby-calendar-month')[1]
      .querySelector<HTMLButtonElement>(`.ruby-cal-day[data-date="${end.getTime()}"]`)!
      .click();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.componentInstance.end()).toEqual(end);
      expect(fixture.componentInstance.open()).toBe(false);
    });
  });
});
