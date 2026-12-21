import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NgpOverlayRegistry } from 'ng-primitives/portal';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { fixtureHost } from '../../fixture-host';
import { RubyHotkey, RubyHotkeys } from '../overlays/hotkeys';

it('reserves Escape for a popup even when it closes during capture', () => {
  let open = true;
  TestBed.configureTestingModule({
    providers: [
      {
        provide: NgpOverlayRegistry,
        useValue: { getTopmost: () => (open ? { dismissPolicy: { escapeKey: true } } : null) },
      },
    ],
  });
  const discard = vi.fn();
  TestBed.inject(RubyHotkeys).bind('esc', discard);
  const escape = () =>
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  for (let i = 0; i < 2; i++) {
    open = true;
    document.addEventListener(
      'keydown',
      () => {
        open = false;
      },
      { capture: true, once: true },
    );
    escape();
  }
  expect(discard).not.toHaveBeenCalled();
  escape();
  expect(discard).toHaveBeenCalledOnce();
});

function key(
  key: string,
  target: EventTarget = document.body,
  init: KeyboardEventInit = {},
): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(event);
  return event;
}

describe('RubyHotkeys sequences', () => {
  afterEach(() => vi.useRealTimers());

  it('fires a sequence on its last key and resets when the next key does not continue it', () => {
    const hotkeys = TestBed.inject(RubyHotkeys);
    const open = vi.fn();
    hotkeys.bind('g o', open);
    expect(key('g').defaultPrevented).toBe(true);
    expect(open).not.toHaveBeenCalled();
    key('Shift');
    key('o');
    expect(open).toHaveBeenCalledOnce();
    key('g');
    key('x');
    key('o');
    expect(open).toHaveBeenCalledOnce();
    key('g');
    key('g');
    key('o');
    expect(open).toHaveBeenCalledTimes(2);
  });

  it('forgets a pending sequence after a pause', () => {
    vi.useFakeTimers();
    const open = vi.fn();
    TestBed.inject(RubyHotkeys).bind('g o', open);
    key('g');
    vi.advanceTimersByTime(1100);
    key('o');
    expect(open).not.toHaveBeenCalled();
  });

  it('skips plain-key sequences in text fields and lets a complete shortcut win', () => {
    const hotkeys = TestBed.inject(RubyHotkeys);
    const input = document.body.appendChild(document.createElement('input'));
    const sequence = vi.fn();
    const single = vi.fn();
    hotkeys.bind('g o', sequence);
    hotkeys.bind('g', single);
    key('g', input);
    key('o', input);
    expect(sequence).not.toHaveBeenCalled();
    expect(single).not.toHaveBeenCalled();
    key('g');
    expect(single).toHaveBeenCalledOnce();
    input.remove();
  });

  it('keeps sequences to reachable scopes', () => {
    const hotkeys = TestBed.inject(RubyHotkeys);
    const page = vi.fn();
    const dialog = vi.fn();
    hotkeys.bind('g o', page);
    hotkeys.bind('g d', dialog, { scope: 'rename' });
    const leave = hotkeys.enter('rename');
    key('g');
    key('o');
    key('g');
    key('d');
    expect(page).not.toHaveBeenCalled();
    expect(dialog).toHaveBeenCalledOnce();
    leave();
    key('g');
    key('o');
    expect(page).toHaveBeenCalledOnce();
  });

  it('lets a disabled binding pass the key on and leaves it out of active()', () => {
    const hotkeys = TestBed.inject(RubyHotkeys);
    const off = signal(true);
    const below = vi.fn();
    const top = vi.fn();
    hotkeys.bind('g o', below, { label: 'Go' });
    hotkeys.bind('g o', top, { disabled: off });
    key('g');
    key('o');
    expect(top).not.toHaveBeenCalled();
    expect(below).toHaveBeenCalledOnce();
    expect(hotkeys.active().map((b) => b.label)).toEqual(['Go']);
    off.set(false);
    key('g');
    key('o');
    expect(top).toHaveBeenCalledOnce();
  });

  it('writes sequences as text', () => {
    const hotkeys = TestBed.inject(RubyHotkeys);
    expect(hotkeys.text('g o')).toBe('G O');
    expect(hotkeys.labels('g  o')).toEqual(['G', 'O']);
    expect(hotkeys.text('shift + /')).toBe(hotkeys.apple ? '⇧/' : 'Shift+/');
  });
});

@Component({
  imports: [RubyHotkey],
  template: `
    <button
      id="send"
      rubyHotkey="mod+enter"
      rubyHotkeyLabel="Send"
      [rubyHotkeyDisabled]="off()"
      (click)="sent = sent + 1"
      >Send</button
    >
    <button
      id="soft"
      rubyHotkey="mod+j"
      aria-disabled="true"
      (click)="soft = soft + 1"
      >Soft</button
    >
    <button
      id="seq"
      rubyHotkey="g i"
      >Inbox</button
    >
  `,
})
class HotkeyHost {
  readonly off = signal(false);
  sent = 0;
  soft = 0;
}

@Component({
  imports: [RubyHotkey],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button rubyHotkey="esc">Close</button>
    <button rubyHotkey="ctrl+up">Move up</button>
    <button rubyHotkey="shift+a">Add</button>
  `,
})
class NamedKeysHost {}

describe('RubyHotkey', () => {
  it('labels the binding, skips aria-disabled hosts and turns off with its input', () => {
    const fixture = TestBed.createComponent(HotkeyHost);
    fixture.detectChanges();
    const hotkeys = TestBed.inject(RubyHotkeys);
    const mod = hotkeys.apple ? { metaKey: true } : { ctrlKey: true };
    expect(hotkeys.active().find((b) => b.shortcut === 'mod+enter')?.label).toBe('Send');
    key('Enter', document.body, mod);
    expect(fixture.componentInstance.sent).toBe(1);
    key('j', document.body, mod);
    expect(fixture.componentInstance.soft).toBe(0);
    const root = fixtureHost(fixture);
    const send = root.querySelector('#send')!;
    expect(root.querySelector('#seq')!.hasAttribute('aria-keyshortcuts')).toBe(false);
    expect(send.getAttribute('aria-keyshortcuts')).toBe(
      hotkeys.apple ? 'Meta+Enter' : 'Control+Enter',
    );
    fixture.componentInstance.off.set(true);
    fixture.detectChanges();
    key('Enter', document.body, mod);
    expect(fixture.componentInstance.sent).toBe(1);
    expect(send.hasAttribute('aria-keyshortcuts')).toBe(false);
    fixture.destroy();
  });

  it('names keys the way aria-keyshortcuts expects', () => {
    const fixture = TestBed.createComponent(NamedKeysHost);
    fixture.detectChanges();
    const shortcuts = [...fixtureHost(fixture).querySelectorAll('button')].map((b) =>
      b.getAttribute('aria-keyshortcuts'),
    );
    expect(shortcuts).toEqual(['Escape', 'Control+ArrowUp', 'Shift+A']);
    fixture.destroy();
  });
});
