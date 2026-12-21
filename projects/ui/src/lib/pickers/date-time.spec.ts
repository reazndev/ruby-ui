import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RubyCalendar, RubyCalendarDayTemplate } from './calendar';
import { RubyDatePicker } from './date-picker';
import { type RubyDateRange, RubyDateRangePicker } from './date-range-picker';
import { RubyTimeField } from './time-field';
import { fixtureHost } from '../../fixture-host';
import { RubyError, RubyFormField, RubyLabel } from '../fields/form-field';
import { RubyConfig } from '../foundations/config/config';
import { RUBY_CONFIG } from '../foundations/config/tokens';
import { RubyMotion } from '../foundations/motion/motion';

afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
  document.body.querySelectorAll('ruby-popover').forEach((el) => el.remove());
});

beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));

const NOV_19 = new Date(2026, 10, 19);
const NOV_24 = new Date(2026, 10, 24);

function press(el: Element, key: string): void {
  el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
}

describe('Date picker options', () => {
  function picker(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(RubyDatePicker);
    fixture.componentRef.setInput('date', NOV_19);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
    const host: HTMLElement = fixtureHost(fixture);
    return { fixture, host, text: () => host.querySelector('.ruby-date-text')?.textContent.trim() };
  }

  it('formats the trigger with displayFormat, in the live locale', () => {
    const { fixture, text } = picker({ displayFormat: { dateStyle: 'medium' } });
    expect(text()).toBe('Nov 19, 2026');
    TestBed.inject(RubyConfig).setLocale('de-DE');
    fixture.detectChanges();
    expect(text()).toBe('19.11.2026');
  });

  it('falls back to the app display format, then the built-in one', () => {
    expect(picker({}).text()).toBe('Thu, Nov 19');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: RUBY_CONFIG,
          useValue: { dates: { displayFormat: { day: 'numeric', month: 'long' } } },
        },
      ],
    });
    TestBed.inject(RubyMotion).setSpeed(0);
    expect(picker({}).text()).toBe('November 19');
  });

  it('clears the date with the clear button and focuses the trigger', () => {
    const { fixture, host } = picker({ look: 'field', clearable: true });
    const clear = host.querySelector<HTMLButtonElement>('.ruby-date-clear')!;
    expect(clear.hasAttribute('data-empty')).toBe(false);
    clear.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.date()).toBeUndefined();
    expect(clear.hasAttribute('data-empty')).toBe(true);
    expect(document.activeElement).toBe(host.querySelector('.ruby-date-field'));
  });

  it('leaves the clear button out unless clearable, and while read-only', () => {
    const { fixture, host } = picker({ look: 'field' });
    expect(host.querySelector('.ruby-date-clear')).toBeNull();
    fixture.componentRef.setInput('clearable', true);
    fixture.componentRef.setInput('readonly', true);
    fixture.detectChanges();
    expect(host.querySelector('.ruby-date-clear')).toBeNull();
  });

  it('opens and closes from [(open)] and reports a user open', async () => {
    expect.hasAssertions();
    const { fixture, host } = picker({ look: 'field' });
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(document.querySelector('ruby-popover .ruby-cal')).toBeTruthy();
    });
    fixture.componentRef.setInput('open', false);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(document.querySelector('ruby-popover .ruby-cal')).toBeNull();
    });
    host.querySelector<HTMLButtonElement>('.ruby-date-field')!.click();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.componentInstance.open()).toBe(true);
    });
  });
});

describe('Date range picker typed entry', () => {
  @Component({
    imports: [ReactiveFormsModule, RubyDateRangePicker],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `<ruby-date-range-picker
      look="segments"
      clearable
      aria-label="Trip"
      [formControl]="trip"
    />`,
  })
  class Host {
    readonly trip = new FormControl<RubyDateRange | null>(null);
  }

  function render() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const host: HTMLElement = fixtureHost(fixture);
    const group = (name: string) => host.querySelector(`ruby-segments[aria-label="${name}"]`)!;
    const type = (name: string, digits: string) => {
      for (const part of ['Month', 'Day', 'Year']) {
        const segment = group(name).querySelector(`[aria-label="${part}"]`)!;
        const value = { Month: digits.slice(0, 2), Day: digits.slice(2, 4), Year: digits.slice(4) }[
          part
        ]!;
        for (const key of value) {
          press(segment, key);
        }
        fixture.detectChanges();
      }
    };
    return { fixture, host, cmp: fixture.componentInstance, group, type };
  }

  it('names each end and sets the range once both are typed', () => {
    const { cmp, group, type } = render();
    expect(group('Start date').getAttribute('role')).toBe('group');
    type('Start date', '11192026');
    expect(cmp.trip.value).toBeNull();
    type('End date', '11242026');
    expect(cmp.trip.value).toEqual({ start: NOV_19, end: NOV_24 });
  });

  it("reads the segments in the locale's own direction", () => {
    const { fixture, group } = render();
    const direction = (locale: string) => {
      TestBed.inject(RubyConfig).setLocale(locale);
      fixture.detectChanges();
      return ['Start date', 'End date'].map((name) => group(name).getAttribute('dir'));
    };
    expect(direction('en')).toEqual(['ltr', 'ltr']);
    expect(direction('he')).toEqual(['ltr', 'ltr']);
    expect(direction('ar-EG')).toEqual(['rtl', 'rtl']);
  });

  it('keeps the value null while the end is before the start, then clears both', () => {
    const { fixture, host, cmp, type } = render();
    type('Start date', '11242026');
    type('End date', '11192026');
    expect(cmp.trip.value).toBeNull();
    type('End date', '11252026');
    expect(cmp.trip.value).toEqual({ start: NOV_24, end: new Date(2026, 10, 25) });
    host.querySelector<HTMLButtonElement>('.ruby-date-clear')!.click();
    fixture.detectChanges();
    expect(cmp.trip.value).toBeNull();
    expect(host.querySelectorAll('.ruby-segment[data-empty]')).toHaveLength(6);
  });
});

describe('Calendar day template and jumps', () => {
  @Component({
    imports: [RubyCalendar, RubyCalendarDayTemplate],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
      <ruby-calendar
        jumps
        [min]="min"
        [(date)]="date"
      >
        <ng-template
          rubyCalendarDay
          let-date
          let-day="day"
          let-selected="selected"
          ><b
            class="custom"
            [class.picked]="selected"
            [attr.data-time]="date.getTime()"
            >{{ day }}</b
          ></ng-template
        >
      </ruby-calendar>
    `,
  })
  class Host {
    readonly min = new Date(2026, 1, 10);
    readonly date = signal<Date | undefined>(NOV_19);
  }

  function render() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const host: HTMLElement = fixtureHost(fixture);
    const title = () => host.querySelector('.ruby-cal-title')?.textContent.trim();
    return { fixture, host, title };
  }

  it('renders the day template inside each day button with its context', () => {
    const { host } = render();
    const picked = host.querySelector('.ruby-cal-day[data-selected] .custom');
    expect(picked?.classList.contains('picked')).toBe(true);
    expect(picked?.textContent).toBe('19');
    expect(picked?.getAttribute('data-time')).toBe(String(NOV_19.getTime()));
  });

  it('jumps through the month and year grids and back to the days', () => {
    const { fixture, host, title } = render();
    const titleButton = host.querySelector<HTMLButtonElement>('.ruby-cal-title-btn')!;
    expect(titleButton.getAttribute('aria-label')).toBe('November 2026, Choose month');
    titleButton.click();
    fixture.detectChanges();
    const cells = () => [...host.querySelectorAll<HTMLButtonElement>('.ruby-cal-jump-cell')];
    expect(title()).toBe('2026');
    expect(cells().map((c) => c.disabled)).toEqual([true, ...Array<boolean>(11).fill(false)]);
    expect(
      cells()
        .find((c) => c.hasAttribute('data-selected'))
        ?.textContent.trim(),
    ).toBe('Nov');

    host.querySelector<HTMLButtonElement>('.ruby-cal-title-btn')!.click();
    fixture.detectChanges();
    expect(host.querySelector('.ruby-cal-title-btn')).toBeNull();
    expect(cells()[0].textContent.trim()).toBe('2026');
    cells()[2].click();
    fixture.detectChanges();
    expect(title()).toBe('2028');

    const may = cells()[4];
    press(may, 'Escape');
    fixture.detectChanges();
    expect(title()).toBe('November 2028');
    expect(host.querySelector('.ruby-cal-jump')).toBeNull();
  });

  it('opens a picked month on its days', () => {
    const { fixture, host, title } = render();
    host.querySelector<HTMLButtonElement>('.ruby-cal-title-btn')!.click();
    fixture.detectChanges();
    host.querySelectorAll<HTMLButtonElement>('.ruby-cal-jump-cell')[2].click();
    fixture.detectChanges();
    expect(title()).toBe('March 2026');
  });
});

describe('Time field options', () => {
  function field(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(RubyTimeField);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
    const host: HTMLElement = fixtureHost(fixture);
    const segment = (name: string) =>
      host.querySelector<HTMLElement>(`[role="spinbutton"][aria-label="${name}"]`)!;
    const key = (name: string, k: string) => {
      press(segment(name), k);
      fixture.detectChanges();
    };
    return { fixture, host, cmp: fixture.componentInstance, segment, key };
  }

  it('steps minutes by minuteStep and lands on its multiples', () => {
    const { cmp, key } = field({ value: '09:07', minuteStep: 15 });
    key('Minutes', 'ArrowUp');
    expect(cmp.value()).toBe('09:15');
    key('Minutes', 'ArrowDown');
    key('Minutes', 'ArrowDown');
    expect(cmp.value()).toBe('09:45');
  });

  it('keeps the value null outside min and max', () => {
    const { cmp, key } = field({ value: '09:00', min: '09:00', max: '17:30' });
    key('Hours', 'ArrowDown');
    expect(cmp.value()).toBeNull();
    key('Hours', 'ArrowUp');
    expect(cmp.value()).toBe('09:00');
  });

  it('turns a lone 0 into the lowest hour of a 12-hour clock when focus moves on', () => {
    const { fixture, host, cmp, segment, key } = field({ value: '09:30', hour12: true });
    document.body.append(host);
    segment('Hours').focus();
    key('Hours', '0');
    segment('Minutes').focus();
    fixture.detectChanges();
    expect(segment('Hours').getAttribute('aria-valuenow')).toBe('1');
    expect(cmp.value()).toBe('01:30');
    host.remove();
  });

  it('adds seconds to the segments and the value', () => {
    const { cmp, segment, key } = field({ value: '18:05', seconds: true });
    expect(segment('Seconds').getAttribute('aria-valuenow')).toBe('0');
    key('Seconds', 'ArrowUp');
    expect(cmp.value()).toBe('18:05:01');
  });

  it("names and orders the day period in the locale's way", () => {
    TestBed.inject(RubyConfig).setLocale('ko-KR');
    const { host, segment } = field({ value: '14:30', hour12: true });
    const labels = [...host.querySelectorAll('[role="spinbutton"]')].map((s) =>
      s.getAttribute('aria-label'),
    );
    expect(labels).toEqual(['AM or PM', 'Hours', 'Minutes']);
    expect(segment('AM or PM').getAttribute('aria-valuetext')).toBe('오후');
  });

  it('clears every segment and focuses the hours', () => {
    const { fixture, host, cmp, segment } = field({ value: '18:05', clearable: true });
    host.querySelector<HTMLButtonElement>('.ruby-time-clear')!.click();
    fixture.detectChanges();
    expect(cmp.value()).toBeNull();
    expect(segment('Hours').hasAttribute('data-empty')).toBe(true);
    expect(document.activeElement).toBe(segment('Hours'));
  });

  it('takes an id and links the form label and error', () => {
    @Component({
      imports: [ReactiveFormsModule, RubyFormField, RubyLabel, RubyError, RubyTimeField],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <ruby-form-field>
          <label rubyLabel>Start</label>
          <ruby-time-field
            id="start"
            [formControl]="start"
          />
          <p rubyError="required">Pick a time.</p>
        </ruby-form-field>
      `,
    })
    class Host {
      readonly start = new FormControl<string | null>(null, Validators.required);
    }
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const host: HTMLElement = fixtureHost(fixture);
    const time = host.querySelector('ruby-time-field')!;
    const label = host.querySelector('label')!;
    expect(time.id).toBe('start');
    expect(label.getAttribute('for')).toBe('start');
    expect(time.getAttribute('aria-labelledby')).toBe(label.id);
    fixture.componentInstance.start.markAsTouched();
    fixture.detectChanges();
    const error = host.querySelector('.ruby-error')!;
    expect(time.getAttribute('aria-describedby')).toContain(error.id);
  });
});
