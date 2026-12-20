import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { RubyMessage } from './message';
import { RubyThread } from './thread';
import { fixtureHost } from '../../fixture-host';

@Component({
  imports: [RubyThread, RubyMessage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-thread (reachedStart)="starts = starts + 1">
      @for (m of messages(); track m) {
        <ruby-message>
          <span rubyMessageHeader>Ada</span>
          {{ m }}
          <span rubyMessageFooter>Sent</span>
        </ruby-message>
      }
      <p class="unread">New</p>
    </ruby-thread>
  `,
})
class Host {
  readonly messages = signal(['b', 'c']);
  starts = 0;
}

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const log = host.querySelector<HTMLElement>('.ruby-thread-viewport')!;
  return { fixture, host, log, app: fixture.componentInstance };
}

function scrollTo(log: HTMLElement, top: number) {
  Object.defineProperty(log, 'scrollTop', { configurable: true, value: top });
  log.dispatchEvent(new Event('scroll'));
}

describe('RubyThread', () => {
  it('fires reachedStart once each time the reader reaches the top', async () => {
    const { fixture, log, app } = render();
    await fixture.whenStable();
    scrollTo(log, 600);
    scrollTo(log, 20);
    scrollTo(log, 10);
    expect(app.starts).toBe(1);
    scrollTo(log, 400);
    scrollTo(log, 0);
    expect(app.starts).toBe(2);
  });

  it('projects other content between messages, and header and footer slots around the body', () => {
    const { host } = render();
    const message = host.querySelector('ruby-message')!;
    expect(host.querySelector('.ruby-thread-viewport > .unread')).not.toBeNull();
    expect(message.firstElementChild?.matches('[rubyMessageHeader]')).toBe(true);
    expect(message.lastElementChild?.matches('[rubyMessageFooter]')).toBe(true);
    expect(message.querySelector('.ruby-message-body [rubyMessageHeader]')).toBeNull();
  });
});
