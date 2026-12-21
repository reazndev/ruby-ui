import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { RubyCalendar, type RubyCalendarView } from './calendar';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';

afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

@Component({
  imports: [RubyCalendar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-calendar
      [view]="view()"
      [disabled]="disabled()"
      [min]="min()"
      [max]="max()"
      [(date)]="date"
    />
  `,
})
class CalendarHost {
  readonly view = signal<RubyCalendarView>('month');
  readonly disabled = signal(false);
  readonly min = signal<Date | undefined>(undefined);
  readonly max = signal<Date | undefined>(undefined);
  readonly date = signal<Date | undefined>(undefined);
}

describe('RubyCalendar current-period shortcut', () => {
  beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));

  function render() {
    const fixture = TestBed.createComponent(CalendarHost);
    fixture.detectChanges();
    const host = fixtureHost(fixture);
    const todayBtn = () => host.querySelector<HTMLButtonElement>('.ruby-cal-today');
    const navBtn = (label: string) =>
      host.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`);
    return { fixture, todayBtn, navBtn };
  }

  it('shows Today when away from the current month and jumps back to it', () => {
    const { fixture, todayBtn, navBtn } = render();
    expect(todayBtn()).toBeNull();

    navBtn('Next month')?.click();
    fixture.detectChanges();
    expect(todayBtn()?.textContent.trim()).toBe('Today');

    todayBtn()?.click();
    fixture.detectChanges();
    expect(todayBtn()).toBeNull();
  });

  it('shows Today when away from the current week and jumps back to it', () => {
    const { fixture, todayBtn, navBtn } = render();
    fixture.componentInstance.view.set('week');
    fixture.detectChanges();
    expect(todayBtn()).toBeNull();

    navBtn('Previous week')?.click();
    fixture.detectChanges();
    expect(todayBtn()?.textContent.trim()).toBe('Today');

    todayBtn()?.click();
    fixture.detectChanges();
    expect(todayBtn()).toBeNull();
  });

  it('hides Today when disabled or when today is outside min/max', () => {
    const { fixture, todayBtn, navBtn } = render();
    navBtn('Next month')?.click();
    fixture.detectChanges();
    expect(todayBtn()).not.toBeNull();

    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();
    expect(todayBtn()).toBeNull();

    fixture.componentInstance.disabled.set(false);
    const now = new Date();
    fixture.componentInstance.min.set(new Date(now.getFullYear(), now.getMonth() + 1, 1));
    fixture.detectChanges();
    expect(todayBtn()).toBeNull();
  });

  it('keeps the day of a min that has a time open', () => {
    const { fixture } = render();
    const now = new Date();
    fixture.componentInstance.min.set(
      new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59),
    );
    fixture.detectChanges();
    const today = fixtureHost(fixture).querySelector<HTMLButtonElement>(
      '.ruby-cal-day[data-today]',
    )!;
    expect(today.hasAttribute('data-disabled')).toBe(false);

    today.click();
    expect(fixture.componentInstance.date()?.getDate()).toBe(now.getDate());
  });
});
