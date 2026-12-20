import { ApplicationRef, ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { relativeTime } from './relative-time';
import { RubyTimelineImports } from './timeline';
import { fixtureHost } from '../../fixture-host';
import { RubyConfig } from '../foundations/config/config';

// Older than a day, so the shared clock never starts a timer.
const PUSHED = Date.now() - 3 * 86_400_000;

@Component({
  imports: [RubyTimelineImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-timeline
    ><ruby-timeline-item [time]="pushed">Pushed</ruby-timeline-item></ruby-timeline
  >`,
})
class Events {
  protected readonly pushed = PUSHED;
}

describe('RubyTimeline', () => {
  it("formats the relative and full time in the app's locale and follows a change", async () => {
    const fixture = TestBed.createComponent(Events);
    fixture.detectChanges();
    const time = fixtureHost(fixture).querySelector('time')!;
    const full = (locale: string) =>
      new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(PUSHED);
    expect(time.textContent).toBe(relativeTime(PUSHED, Date.now(), 'narrow', 'en-US'));
    expect(time.title).toBe(full('en-US'));

    TestBed.inject(RubyConfig).setLocale('de-DE');
    await TestBed.inject(ApplicationRef).whenStable();
    fixture.detectChanges();
    expect(time.textContent).toBe(relativeTime(PUSHED, Date.now(), 'narrow', 'de-DE'));
    expect(time.title).toBe(full('de-DE'));
  });
});
