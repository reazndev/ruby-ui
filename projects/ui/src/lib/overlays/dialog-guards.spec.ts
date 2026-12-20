import { Component, signal, type TemplateRef, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { type NgpDialogContext } from 'ng-primitives/dialog';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { type RubyDialogCloseGuard, RubyDialogImports } from './dialog';
import { RubyHotkeyImports, RubyHotkeys } from './hotkeys';

@Component({
  imports: [RubyDialogImports, RubyHotkeyImports],
  template: `
    <button
      id="trigger"
      [rubyDialogTrigger]="dialog"
      [rubyDialogTriggerCanClose]="guard()"
    >
      Rename
    </button>
    <button
      id="locked"
      [rubyDialogTrigger]="dialog"
      rubyDialogTriggerCanClose="false"
    >
      Locked
    </button>
    <button
      id="panel"
      [rubyDialogTrigger]="dialog"
      [rubyDialogTriggerCanClose]="guard()"
      rubyDialogTriggerModal="false"
    >
      Panel
    </button>
    <button
      id="send"
      rubyHotkey="mod+enter"
      [rubyHotkeyDisabled]="hotkeyOff()"
    >
      Send
    </button>
    <ng-template #dialog>
      <ruby-dialog>
        <h2 rubyDialogTitle>Rename</h2>
        <button
          id="cancel"
          rubyDialogClose
        >
          Cancel
        </button>
      </ruby-dialog>
    </ng-template>
  `,
})
class Host {
  readonly guard = signal<RubyDialogCloseGuard>(true);
  readonly hotkeyOff = signal(false);
  readonly dialog = viewChild.required<TemplateRef<NgpDialogContext>>('dialog');
}

function setup() {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ imports: [Host] });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  return {
    fixture,
    host: fixture.componentInstance,
    hotkeys: TestBed.inject(RubyHotkeys),
  };
}

async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve));
  TestBed.tick();
}

function query(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) {
    throw new Error(`No ${selector}`);
  }
  return element;
}

const isOpen = (): boolean => document.querySelector('ruby-dialog') !== null;

function escape(target: EventTarget = document.body): void {
  target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
}

describe('dialog trigger canClose binding', () => {
  afterEach(() => document.body.replaceChildren());

  it('reads the current binding on every attempt, even after opening with true', async () => {
    const { fixture, host } = setup();
    query('#trigger').click();
    await settle();

    host.guard.set(false);
    fixture.detectChanges();
    escape();
    query('#cancel').click();
    await settle();
    expect(isOpen()).toBe(true);

    host.guard.set(true);
    fixture.detectChanges();
    escape();
    await settle();
    expect(isOpen()).toBe(false);
  });

  it('passes the request to a guard function bound after opening', async () => {
    const { fixture, host } = setup();
    query('#trigger').click();
    await settle();

    const guard = vi.fn(() => false);
    host.guard.set(guard);
    fixture.detectChanges();
    query('#cancel').click();
    await settle();
    expect(guard).toHaveBeenCalledWith(expect.objectContaining({ reason: 'close' }));
    expect(isOpen()).toBe(true);
  });

  it('accepts the string "false" from a static attribute', async () => {
    setup();
    query('#locked').click();
    await settle();
    escape();
    await settle();
    expect(isOpen()).toBe(true);
  });
});

describe('hotkeys and popup Escape', () => {
  afterEach(() => document.body.replaceChildren());

  it('leaves Escape to a dialog whose guard declines', async () => {
    const { fixture, host, hotkeys } = setup();
    const handler = vi.fn();
    const off = hotkeys.bind('esc', handler);
    host.guard.set(false);
    fixture.detectChanges();
    query('#trigger').click();
    await settle();

    escape();
    await settle();
    expect(isOpen()).toBe(true);
    expect(handler).not.toHaveBeenCalled();
    off();
  });

  it('lets an Escape pressed outside a non-modal panel reach the page bindings', async () => {
    const { fixture, host, hotkeys } = setup();
    const handler = vi.fn();
    const off = hotkeys.bind('esc', handler);
    host.guard.set(() => false);
    fixture.detectChanges();
    query('#panel').click();
    await settle();

    escape(query('#send'));
    expect(handler).toHaveBeenCalledTimes(1);

    escape(query('#cancel'));
    expect(handler).toHaveBeenCalledTimes(1);
    off();
  });
});

describe('rubyHotkey aria-keyshortcuts', () => {
  afterEach(() => document.body.replaceChildren());

  it('drops the attribute while the shortcut is disabled', () => {
    const { fixture, host } = setup();
    const send = query('#send');
    expect(send.getAttribute('aria-keyshortcuts')).toMatch(/^(Meta|Control)\+Enter$/);

    host.hotkeyOff.set(true);
    fixture.detectChanges();
    expect(send.hasAttribute('aria-keyshortcuts')).toBe(false);

    host.hotkeyOff.set(false);
    fixture.detectChanges();
    expect(send.hasAttribute('aria-keyshortcuts')).toBe(true);
  });
});
