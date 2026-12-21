import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { RubyMessage } from './message';
import { RubyPromptComposer } from './prompt-composer';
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

@Component({
  imports: [RubyThread, RubyMessage, RubyPromptComposer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-thread>
      @for (m of messages(); track m) {
        <ruby-message>{{ m }}</ruby-message>
      }
      <ruby-prompt-composer
        rubyThreadFooter
        [dictation]="false"
        value="Hello"
        (send)="messages.set(['a', $event])"
      />
    </ruby-thread>
  `,
})
class ChatHost {
  readonly messages = signal(['a']);
}

/** A list 300px tall with 1000px of messages; jsdom has no layout of its own. */
function chat() {
  const fixture = TestBed.createComponent(ChatHost);
  const host = fixtureHost(fixture);
  const log = host.querySelector<HTMLElement>('.ruby-thread-viewport')!;
  const size = { scrollHeight: 1000 };
  Object.defineProperty(log, 'clientHeight', { value: 300 });
  Object.defineProperty(log, 'scrollHeight', { get: () => size.scrollHeight });
  const scrolled = vi.fn();
  log.scrollTo = scrolled;
  fixture.detectChanges();
  const following = () => host.querySelector('.ruby-thread-jump.on') === null;
  return { fixture, host, log, size, scrolled, following };
}

describe('following the newest message', () => {
  it('lets go when the reader scrolls up a little, and holds on again at the bottom', () => {
    const { fixture, log, following } = chat();
    scrollTo(log, 700);
    fixture.detectChanges();
    expect(following()).toBe(true);

    log.dispatchEvent(new WheelEvent('wheel', { deltaY: -6 }));
    scrollTo(log, 694);
    fixture.detectChanges();
    expect(following()).toBe(false);

    scrollTo(log, 700);
    fixture.detectChanges();
    expect(following()).toBe(true);
  });

  it('keeps following when the list moves up without the reader', () => {
    const { fixture, log, following } = chat();
    scrollTo(log, 700);
    scrollTo(log, 660);
    fixture.detectChanges();
    expect(following()).toBe(true);
  });

  it('keeps following when content shrinks after a press between two messages', () => {
    const { fixture, log, following } = chat();
    scrollTo(log, 700);
    log.dispatchEvent(new Event('scrollend'));
    log.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    log.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));
    scrollTo(log, 660);
    fixture.detectChanges();
    expect(following()).toBe(true);
  });

  it('scrolls on to the message a send adds', () => {
    const { fixture, host, log, size, scrolled } = chat();
    scrollTo(log, 100);
    host.querySelector<HTMLButtonElement>('.ruby-composer-send')!.click();
    const before = scrolled.mock.calls.length;
    size.scrollHeight = 1200;
    fixture.detectChanges();
    expect(fixture.componentInstance.messages()).toEqual(['a', 'Hello']);
    expect(scrolled.mock.calls.length).toBeGreaterThan(before);
    expect(scrolled.mock.lastCall![0]).toMatchObject({ top: 1200 });
  });
});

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
