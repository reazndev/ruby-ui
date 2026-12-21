import { BlockScrollStrategy } from '@angular/cdk/overlay';
import {
  Component,
  inject,
  signal,
  type TemplateRef,
  type Type,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { injectDialogRef, type NgpDialogContext, type NgpDialogRef } from 'ng-primitives/dialog';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  type RubyDialogCloseGuard,
  type RubyDialogCloseRequest,
  RubyDialogImports,
  type RubyDialogOptions,
  RubyDialogs,
} from './dialog';
import { RubyDrawerImports } from './drawer';
import { RubyHotkeys } from './hotkeys';
import { fixtureHost } from '../../fixture-host';

@Component({
  imports: [RubyDialogImports, RubyDrawerImports],
  template: `
    <button
      id="trigger"
      [rubyDialogTrigger]="dialog"
      [rubyDialogTriggerCanClose]="guard()"
    >
      Rename
    </button>
    <button
      id="inspector"
      [rubyDialogTrigger]="drawer"
      [rubyDialogTriggerCanClose]="guard()"
      rubyDialogTriggerModal="false"
    >
      Details
    </button>
    <button
      id="panel"
      [rubyDialogTrigger]="dialog"
      rubyDialogTriggerModal="false"
    >
      Panel
    </button>
    <button id="page">Page</button>
    <ng-template #dialog>
      <ruby-dialog>
        <h2 rubyDialogTitle>Rename</h2>
        <button
          id="cancel"
          rubyDialogClose="cancelled"
        >
          Cancel
        </button>
      </ruby-dialog>
    </ng-template>
    <ng-template #drawer>
      <ruby-drawer
        label="Details"
        [dismissible]="dismissible()"
      >
        <p id="drawer-body">Body</p>
      </ruby-drawer>
    </ng-template>
  `,
})
class Host {
  readonly guard = signal<RubyDialogCloseGuard<string>>(true);
  readonly dismissible = signal(true);
  readonly vcr = inject(ViewContainerRef);
  readonly dialog = viewChild.required<TemplateRef<NgpDialogContext<unknown, string>>>('dialog');
  readonly drawer = viewChild.required<TemplateRef<NgpDialogContext<unknown, string>>>('drawer');
}

@Component({
  imports: [RubyDialogImports],
  template: `<ruby-dialog
    ><h2 rubyDialogTitle>{{ ref.data.name }}</h2></ruby-dialog
  >`,
})
class Rename {
  protected readonly ref = injectDialogRef<{ name: string }, boolean>();
}

function setup() {
  // Start from a fresh module so no injector left over from an earlier suite blocks configuration.
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ imports: [Host] });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const host = fixture.componentInstance;
  const service = TestBed.inject(RubyDialogs);
  // The fixture is not the app's root component, so the panel needs a view container.
  const dialogs = {
    open: <T = unknown, R = unknown>(
      content: TemplateRef<NgpDialogContext<T, R>> | Type<unknown>,
      options: RubyDialogOptions<T, R> = {},
    ) => service.open<T, R>(content, { viewContainerRef: host.vcr, ...options }),
  };
  return { fixture, host, dialogs };
}

async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve));
  TestBed.tick();
}

function isClosed<T, R>(ref: NgpDialogRef<T, R>): () => boolean {
  let closed = false;
  ref.closed.subscribe(() => {
    closed = true;
  });
  return () => closed;
}

function query<E extends Element = HTMLElement>(selector: string): E {
  const element = document.querySelector<E>(selector);
  if (!element) {
    throw new Error(`No ${selector}`);
  }
  return element;
}

function escape(): void {
  document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
}

function pressBackdrop(selector: string): void {
  const backdrop = query(selector);
  backdrop.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
}

function pointer(type: string, clientY: number): PointerEvent {
  return new PointerEvent(type, {
    bubbles: true,
    isPrimary: true,
    button: 0,
    pointerId: 1,
    clientY,
  });
}

/** Drags the drawer panel down past its lowest snap point. */
function swipeDown(end: 'pointerup' | 'pointercancel' = 'pointerup'): void {
  const panel = query('.ruby-drawer');
  panel.dispatchEvent(pointer('pointerdown', 0));
  window.dispatchEvent(pointer('pointermove', 400));
  window.dispatchEvent(pointer(end, 400));
}

function deferred(): { promise: Promise<boolean>; resolve: (allowed: boolean) => void } {
  let resolve: (allowed: boolean) => void = () => undefined;
  const promise = new Promise<boolean>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe('dialog dismissal guard', () => {
  const reported = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('reportError', reported);
    // jsdom has no pointer capture.
    Element.prototype.setPointerCapture = () => undefined;
  });

  afterEach(() => {
    document.body.replaceChildren();
    reported.mockReset();
    vi.unstubAllGlobals();
  });

  it('closes on Escape when no guard is set', async () => {
    const { host, dialogs } = setup();
    const ref = dialogs.open(host.dialog());
    const closed = isClosed(ref);
    await settle();
    escape();
    expect(closed()).toBe(true);
  });

  it('asks the guard for Escape, the backdrop and rubyDialogClose, and stays open when it refuses', async () => {
    const { host, dialogs } = setup();
    const guard = vi.fn((_request: RubyDialogCloseRequest<string>) => false);
    const ref = dialogs.open(host.dialog(), { canClose: guard });
    const closed = isClosed(ref);
    await settle();

    escape();
    pressBackdrop('.ruby-dialog-scrim');
    query('#cancel').click();
    await settle();

    expect(guard.mock.calls.map(([request]) => request)).toEqual([
      { reason: 'escape' },
      { reason: 'outside' },
      { reason: 'close', result: 'cancelled' },
    ]);
    expect(closed()).toBe(false);
  });

  it('closes with the button result once the guard allows it', async () => {
    const { host, dialogs } = setup();
    const ref = dialogs.open<unknown, string>(host.dialog(), { canClose: () => true });
    const results: Array<string | undefined> = [];
    ref.afterClosed.subscribe((result) => results.push(result));
    await settle();
    query('#cancel').click();
    await settle();
    expect(results).toEqual(['cancelled']);
  });

  it('lets an explicit ref.close bypass the guard', async () => {
    const { host, dialogs } = setup();
    const guard = vi.fn(() => false);
    const ref = dialogs.open(host.dialog(), { canClose: guard });
    const closed = isClosed(ref);
    await settle();
    await ref.close('saved');
    expect(guard).not.toHaveBeenCalled();
    expect(closed()).toBe(true);
  });

  it('asks once while an async answer is pending, then closes', async () => {
    const { host, dialogs } = setup();
    const answer = deferred();
    const guard = vi.fn(() => answer.promise);
    const ref = dialogs.open(host.dialog(), { canClose: guard });
    const closed = isClosed(ref);
    await settle();

    escape();
    escape();
    pressBackdrop('.ruby-dialog-scrim');
    query('#cancel').click();
    expect(guard).toHaveBeenCalledOnce();
    expect(closed()).toBe(false);

    answer.resolve(true);
    await settle();
    expect(closed()).toBe(true);
  });

  it('reports a guard that throws or rejects and stays open', async () => {
    const { host, dialogs } = setup();
    const failure = new Error('lost connection');
    const ref = dialogs.open(host.dialog(), {
      canClose: ({ reason }) => {
        if (reason === 'escape') {
          throw failure;
        }
        return Promise.reject(failure);
      },
    });
    const closed = isClosed(ref);
    await settle();
    escape();
    query('#cancel').click();
    await settle();
    expect(reported).toHaveBeenCalledTimes(2);
    expect(reported).toHaveBeenCalledWith(failure);
    expect(closed()).toBe(false);
  });

  it('keeps per-path guards: a blocked Escape never reaches canClose', async () => {
    const { host, dialogs } = setup();
    const guard = vi.fn(() => true);
    const ref = dialogs.open(host.dialog(), { canClose: guard, closeOnEscape: false });
    const closed = isClosed(ref);
    await settle();
    escape();
    expect(guard).not.toHaveBeenCalled();
    expect(closed()).toBe(false);
  });

  it('takes the guard from the trigger', async () => {
    const { fixture, host } = setup();
    const guard = vi.fn(() => false);
    host.guard.set(guard);
    fixture.detectChanges();
    query('#trigger').click();
    await settle();
    escape();
    expect(guard).toHaveBeenCalledWith({ reason: 'escape' });
    expect(document.querySelector('ruby-dialog')).not.toBeNull();
  });

  it('opens a component with typed data', async () => {
    const { dialogs } = setup();
    const ref = dialogs.open<{ name: string }, boolean>(Rename, { data: { name: 'Pesto' } });
    await settle();
    expect(query('ruby-dialog').textContent).toContain('Pesto');
    const results: Array<boolean | undefined> = [];
    ref.afterClosed.subscribe((result) => results.push(result));
    await ref.close(true);
    await settle();
    expect(results).toEqual([true]);
  });
});

describe('dialog trigger during the exit', () => {
  afterEach(() => document.body.replaceChildren());

  it.each(['#trigger', '#panel'])('opens again when %s is clicked mid-exit', async (id) => {
    expect.hasAssertions();
    const { fixture } = setup();
    const trigger = fixtureHost(fixture).querySelector<HTMLElement>(id)!;
    trigger.click();
    await settle();
    const first = query('ruby-dialog');
    query('#cancel').click();
    expect(first.isConnected).toBe(true);
    trigger.click();
    await vi.waitFor(async () => {
      await settle();
      expect(first.isConnected).toBe(false);
      expect(document.querySelector('ruby-dialog')).not.toBeNull();
    });
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
  });
});

describe('drawer dismissal guard', () => {
  beforeEach(() => {
    // jsdom has no pointer capture.
    Element.prototype.setPointerCapture = () => undefined;
  });

  afterEach(() => {
    document.body.replaceChildren();
  });

  it('asks the guard on swipe and settles back when it refuses', async () => {
    const { host, dialogs } = setup();
    const guard = vi.fn(() => false);
    const ref = dialogs.open(host.drawer(), { canClose: guard });
    const closed = isClosed(ref);
    await settle();
    swipeDown();
    await settle();
    expect(guard).toHaveBeenCalledWith({ reason: 'swipe' });
    expect(closed()).toBe(false);
  });

  it('stays open when the browser takes the gesture over', async () => {
    const { host, dialogs } = setup();
    const closed = isClosed(dialogs.open(host.drawer()));
    await settle();
    swipeDown('pointercancel');
    await settle();
    expect(closed()).toBe(false);
    swipeDown();
    await settle();
    expect(closed()).toBe(true);
  });

  it('settles back while the app decides, ignores repeated swipes and closes when allowed', async () => {
    const { host, dialogs } = setup();
    const answer = deferred();
    const guard = vi.fn(() => answer.promise);
    const ref = dialogs.open(host.drawer(), { canClose: guard });
    const closed = isClosed(ref);
    await settle();
    swipeDown();
    swipeDown();
    escape();
    await settle();
    expect(guard).toHaveBeenCalledOnce();
    expect(closed()).toBe(false);
    answer.resolve(true);
    await settle();
    expect(closed()).toBe(true);
  });

  it('does not ask the guard when the drawer is not dismissible', async () => {
    const { fixture, host, dialogs } = setup();
    host.dismissible.set(false);
    fixture.detectChanges();
    const guard = vi.fn(() => true);
    const ref = dialogs.open(host.drawer(), { canClose: guard });
    const closed = isClosed(ref);
    await settle();
    swipeDown();
    escape();
    await settle();
    expect(guard).not.toHaveBeenCalled();
    expect(closed()).toBe(false);
  });

  it('suspends page shortcuts while modal and keeps them for a nonmodal drawer', async () => {
    const { host, dialogs } = setup();
    const shortcut = vi.fn();
    TestBed.inject(RubyHotkeys).bind('k', shortcut);
    const press = () =>
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', bubbles: true }));

    const modal = dialogs.open(host.drawer());
    await settle();
    press();
    expect(shortcut).not.toHaveBeenCalled();
    await modal.close();
    await settle();

    dialogs.open(host.drawer(), { modal: false });
    await settle();
    expect(query('ruby-drawer').hasAttribute('data-nonmodal')).toBe(true);
    press();
    expect(shortcut).toHaveBeenCalledOnce();
  });

  it('closes a nonmodal drawer from its trigger through the guard', async () => {
    const { fixture, host } = setup();
    const guard = vi.fn(() => true);
    host.guard.set(guard);
    fixture.detectChanges();
    const trigger = fixtureHost(fixture).querySelector<HTMLElement>('#inspector');
    trigger?.click();
    await settle();
    expect(document.querySelector('ruby-drawer')).not.toBeNull();
    trigger?.click();
    await settle();
    expect(guard).toHaveBeenCalledWith({ reason: 'trigger' });
    expect(trigger?.getAttribute('aria-expanded')).toBe('false');
  });
});

describe('nonmodal dialog', () => {
  const shortcut = vi.fn();
  const press = () =>
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', bubbles: true }));

  afterEach(() => {
    document.body.replaceChildren();
    shortcut.mockReset();
    vi.restoreAllMocks();
  });

  it('keeps the modal dialog blocking: scrim, scroll lock, focus trap and no page shortcuts', async () => {
    const { host, dialogs } = setup();
    const lock = vi.spyOn(BlockScrollStrategy.prototype, 'enable');
    TestBed.inject(RubyHotkeys).bind('k', shortcut);
    dialogs.open(host.dialog());
    await settle();
    expect(query('.ruby-dialog-scrim').hasAttribute('data-nonmodal')).toBe(false);
    expect(query('ruby-dialog').getAttribute('aria-modal')).toBe('true');
    expect(lock).toHaveBeenCalled();
    expect(query('ruby-dialog').hasAttribute('data-focus-trap')).toBe(true);
    press();
    expect(shortcut).not.toHaveBeenCalled();
  });

  it('leaves the page usable: no scroll lock, no focus trap, page shortcuts stay on', async () => {
    const { fixture, host, dialogs } = setup();
    const lock = vi.spyOn(BlockScrollStrategy.prototype, 'enable');
    TestBed.inject(RubyHotkeys).bind('k', shortcut);
    const ref = dialogs.open(host.dialog(), { modal: false });
    const closed = isClosed(ref);
    await settle();

    expect(query('ruby-dialog').hasAttribute('data-nonmodal')).toBe(true);
    expect(query('.ruby-dialog-scrim').hasAttribute('data-nonmodal')).toBe(true);
    expect(query('ruby-dialog').getAttribute('aria-modal')).toBe('false');
    expect(lock).not.toHaveBeenCalled();
    expect(query('ruby-dialog').hasAttribute('data-focus-trap')).toBe(false);

    press();
    expect(shortcut).toHaveBeenCalledOnce();

    const page = fixtureHost(fixture).querySelector<HTMLElement>('#page');
    page?.focus();
    page?.click();
    escape();
    await settle();
    expect(document.activeElement).toBe(page);
    expect(closed()).toBe(false);
  });

  it('opens from its trigger and closes on a second click', async () => {
    const { fixture } = setup();
    const trigger = fixtureHost(fixture).querySelector<HTMLElement>('#panel');
    trigger?.click();
    await settle();
    expect(query('ruby-dialog').hasAttribute('data-nonmodal')).toBe(true);
    trigger?.click();
    await settle();
    expect(trigger?.getAttribute('aria-expanded')).toBe('false');
  });
});
