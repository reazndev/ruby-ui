import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RubyCommandMenu, RubyCommandMenuImports } from './command-menu';
import { type RubyCommand } from './commands';
import { fixtureHost } from '../../../fixture-host';
import { RubyMotion } from '../../foundations/motion/motion';
import { type RubyDialogCloseGuard, type RubyDialogCloseRequest } from '../../overlays/dialog';
import { RubyHotkeys } from '../../overlays/hotkeys';
import { RubyOptionEmptyTemplate } from '../../pickers/option-list';

// The test DOM has no layout; the menu scrolls the highlighted row into view.
const nativeScrollIntoView = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollIntoView');

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  restoreElementMethod('scrollIntoView', nativeScrollIntoView);
  localStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

function restoreElementMethod(name: keyof Element, native: PropertyDescriptor | undefined): void {
  if (native) {
    Object.defineProperty(Element.prototype, name, native);
  } else {
    Reflect.deleteProperty(Element.prototype, name);
  }
}

@Component({
  imports: [RubyCommandMenuImports, RubyOptionEmptyTemplate],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-command-menu
      [commands]="commands()"
      [filter]="filter()"
      [loading]="loading()"
      [emptyText]="emptyText()"
      [canClose]="canClose()"
      [shortcut]="shortcut()"
      [recents]="0"
      [(query)]="query"
      [(open)]="open"
      (ran)="ran.push($event.id)"
    >
      @if (custom()) {
        <ng-template
          rubyCommandItem
          let-hit
          let-command="command"
        >
          <span class="custom-row">{{ command.label }} at {{ hit.key }}</span>
        </ng-template>
      }
      @if (customEmpty()) {
        <ng-template rubyOptionEmpty>
          <span class="custom-empty">No command matches</span>
        </ng-template>
      }
    </ruby-command-menu>
  `,
})
class Host {
  readonly menu = viewChild.required(RubyCommandMenu);
  readonly commands = signal<readonly RubyCommand[]>([]);
  readonly filter = signal(true);
  readonly loading = signal(false);
  readonly emptyText = signal<string | null>(null);
  readonly custom = signal(false);
  readonly customEmpty = signal(false);
  readonly query = signal('');
  readonly open = signal(false);
  readonly canClose = signal<RubyDialogCloseGuard>(true);
  readonly shortcut = signal('');
  readonly ran: string[] = [];
}

const LOCAL: readonly RubyCommand[] = [
  { id: 'new', label: 'New issue', group: 'Create', run: vi.fn() },
  { id: 'archived', label: 'Archive all', group: 'Create', disabled: true, run: vi.fn() },
  {
    id: 'go',
    label: 'Go to',
    group: 'Navigate',
    children: [
      { id: 'inbox', label: 'Inbox' },
      { id: 'theme', label: 'Theme', children: [{ id: 'dark', label: 'Dark' }] },
    ],
  },
  {
    id: 'issue',
    label: 'Fix login',
    group: 'Issues',
    actions: [{ id: 'close-issue', label: 'Close issue', shortcut: 'shift+x', disabled: true }],
  },
];

async function render(setup: (host: Host) => void = () => undefined) {
  const fixture = TestBed.createComponent(Host);
  setup(fixture.componentInstance);
  fixture.detectChanges();
  const settle = async () => {
    await fixture.whenStable();
    fixture.detectChanges();
  };
  await settle();
  return { app: fixture.componentInstance, host: fixtureHost(fixture), settle };
}

const field = () => document.querySelector<HTMLInputElement>('.ruby-cmd-input');
const rows = () => [...document.querySelectorAll<HTMLElement>('.ruby-cmd [role="option"]')];
const labels = () =>
  rows().map((r) => r.querySelector('.ruby-option-label')?.textContent.trim() ?? '');
const active = () => rows().find((r) => r.getAttribute('aria-selected') === 'true');

function type(input: HTMLInputElement, text: string): void {
  Object.assign(input, { value: text }).dispatchEvent(new Event('input', { bubbles: true }));
}

function press(key: string, init: KeyboardEventInit = {}): void {
  field()!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...init }));
}

describe('Command menu', () => {
  beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));

  it('opens again when asked to during its exit', async () => {
    expect.hasAssertions();
    const { app, settle } = await render((h) => h.commands.set(LOCAL));
    app.menu().show();
    await settle();
    const first = field();
    app.menu().close();
    app.menu().show();
    await vi.waitFor(async () => {
      await settle();
      expect(first?.isConnected).toBe(false);
      expect(field()).not.toBeNull();
    });
    expect(app.open()).toBe(true);
  });

  it('opens and closes through [(open)]', async () => {
    expect.hasAssertions();
    const { app, settle } = await render((h) => h.commands.set(LOCAL));
    app.open.set(true);
    await vi.waitFor(async () => {
      await settle();
      expect(field()).not.toBeNull();
    });
    app.menu().close();
    await vi.waitFor(async () => {
      await settle();
      expect(app.open()).toBe(false);
      expect(field()).toBeNull();
    });
    app.menu().show();
    await settle();
    expect(app.open()).toBe(true);
  });

  it('keeps local ranking by default and reports the query', async () => {
    expect.hasAssertions();
    const { app, settle } = await render((h) => h.commands.set(LOCAL));
    app.menu().show();
    await settle();
    type(field()!, 'inbox');
    await settle();
    expect(app.query()).toBe('inbox');
    expect(labels()).toEqual(['Inbox']);
  });

  it('lists server results in their order with filter off', async () => {
    expect.hasAssertions();
    const { app, settle } = await render((h) => {
      h.filter.set(false);
      h.commands.set([
        { id: 'b', label: 'Zebra report' },
        { id: 'a', label: 'Alpha report' },
      ]);
    });
    app.menu().show();
    await settle();
    type(field()!, 'alpha');
    await settle();
    expect(app.query()).toBe('alpha');
    expect(labels()).toEqual(['Zebra report', 'Alpha report']);
  });

  it('skips disabled commands with the keyboard and on click', async () => {
    expect.hasAssertions();
    const { app, settle } = await render((h) => h.commands.set(LOCAL));
    app.menu().show();
    await settle();
    const disabled = rows().find((r) => r.textContent.includes('Archive all'))!;
    expect(disabled.getAttribute('aria-disabled')).toBe('true');
    expect(active()?.textContent).toContain('New issue');
    // The CDK key manager reads the legacy keyCode.
    press('ArrowDown', { keyCode: 40 });
    await settle();
    expect(active()?.textContent).toContain('Go to');
    disabled.click();
    await settle();
    expect(LOCAL[1].run).not.toHaveBeenCalled();
    expect(app.ran).toEqual([]);
  });

  it('ignores the shortcut of a disabled secondary action', async () => {
    expect.hasAssertions();
    const { app, settle } = await render((h) => h.commands.set(LOCAL));
    app.menu().show();
    await settle();
    type(field()!, 'fix login');
    await settle();
    expect(active()?.textContent).toContain('Fix login');
    press('X', { shiftKey: true });
    await settle();
    expect(app.ran).toEqual([]);
    expect(app.open()).toBe(true);
  });

  it('shows skeleton rows that never run while loading', async () => {
    expect.hasAssertions();
    const { app, settle } = await render((h) => {
      h.commands.set(LOCAL);
      h.loading.set(true);
    });
    app.menu().show();
    await settle();
    expect(rows().length).toBeGreaterThan(0);
    expect(rows().every((r) => r.getAttribute('aria-disabled') === 'true')).toBe(true);
    expect(active()).toBeUndefined();
    press('Enter');
    await settle();
    expect(app.ran).toEqual([]);
  });

  it('shows the configured empty text', async () => {
    expect.hasAssertions();
    const { app, settle } = await render((h) => {
      h.commands.set(LOCAL);
      h.emptyText.set('Nothing found');
    });
    app.menu().show();
    await settle();
    type(field()!, 'qqqq');
    await settle();
    expect(document.querySelector('.ruby-cmd .ruby-option-empty')?.textContent.trim()).toBe(
      'Nothing found',
    );
  });

  it('shows a projected empty template in place of the empty text', async () => {
    expect.hasAssertions();
    const { app, settle } = await render((h) => {
      h.commands.set(LOCAL);
      h.emptyText.set('Nothing found');
      h.customEmpty.set(true);
    });
    app.menu().show();
    await settle();
    type(field()!, 'qqqq');
    await settle();
    const empty = document.querySelector('.ruby-cmd .ruby-option-empty');
    expect(empty?.querySelector('.custom-empty')?.textContent).toBe('No command matches');
    expect(empty?.textContent).not.toContain('Nothing found');
  });

  it('opens on a nested page from show()', async () => {
    expect.hasAssertions();
    const { app, settle } = await render((h) => h.commands.set(LOCAL));
    app.menu().show(undefined, 'theme');
    await settle();
    expect(labels()).toEqual(['Dark']);
    expect(document.querySelector('.ruby-cmd-crumb')?.textContent).toContain('Theme');
    press('Backspace');
    await settle();
    expect(labels()).toEqual(['Inbox', 'Theme']);
  });

  it('renders a custom row with its hit and command', async () => {
    expect.hasAssertions();
    const { app, settle } = await render((h) => {
      h.commands.set(LOCAL);
      h.custom.set(true);
    });
    app.menu().show();
    await settle();
    const first = rows()[0];
    expect(first.querySelector('.custom-row')?.textContent).toBe('New issue at new');
    expect(first.getAttribute('aria-label')).toBe('New issue');
  });
});

describe('Command menu close guard', () => {
  const panel = () => document.querySelector<HTMLElement>('.ruby-cmd');

  function pressBackdrop(): void {
    const backdrop = document.querySelector<HTMLElement>('.ruby-cmd-backdrop')!;
    backdrop.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }

  function swipeDown(): void {
    const head = document.querySelector<HTMLElement>('.ruby-cmd-head')!;
    const at = (type: string, clientY: number) =>
      new PointerEvent(type, { bubbles: true, isPrimary: true, button: 0, pointerId: 1, clientY });
    head.dispatchEvent(at('pointerdown', 0));
    window.dispatchEvent(at('pointermove', 400));
    window.dispatchEvent(at('pointerup', 400));
  }

  async function opened(guard: RubyDialogCloseGuard) {
    const view = await render((h) => {
      h.commands.set(LOCAL);
      h.canClose.set(guard);
    });
    view.app.menu().show();
    await view.settle();
    return view;
  }

  const nativePointerCapture = Object.getOwnPropertyDescriptor(
    Element.prototype,
    'setPointerCapture',
  );

  beforeEach(() => {
    TestBed.inject(RubyMotion).setSpeed(0);
    // jsdom has no layout queries or pointer capture; the sheet drag needs both.
    vi.stubGlobal('matchMedia', (media: string) => ({ matches: true, media }));
    Element.prototype.setPointerCapture = () => undefined;
  });

  afterEach(() => {
    restoreElementMethod('setPointerCapture', nativePointerCapture);
    vi.unstubAllGlobals();
    document.body.replaceChildren();
  });

  it('asks for Escape, the backdrop, the swipe and the close button, and stays open when refused', async () => {
    expect.hasAssertions();
    const guard = vi.fn((_request: RubyDialogCloseRequest) => false);
    const { app, settle } = await opened(guard);

    press('Escape');
    pressBackdrop();
    swipeDown();
    document.querySelector<HTMLElement>('.ruby-cmd-close')!.click();
    await settle();

    expect(guard.mock.calls.map(([request]) => request.reason)).toEqual([
      'escape',
      'outside',
      'swipe',
      'close',
    ]);
    expect(app.open()).toBe(true);
    expect(panel()?.style.transform).toBe('');
  });

  it('reads a guard that changes while open, including one that starts as true', async () => {
    expect.hasAssertions();
    const { app, settle } = await opened(true);
    const guard = vi.fn((_request: RubyDialogCloseRequest) => false);
    app.canClose.set(guard);
    await settle();

    press('Escape');
    pressBackdrop();
    await settle();
    expect(guard.mock.calls.map(([request]) => request.reason)).toEqual(['escape', 'outside']);
    expect(app.open()).toBe(true);

    app.canClose.set(true);
    await settle();
    press('Escape');
    await vi.waitFor(async () => {
      await settle();
      expect(app.open()).toBe(false);
    });
  });

  it('clears the search and leaves a page on Escape without asking', async () => {
    expect.hasAssertions();
    const guard = vi.fn(() => false);
    const { app, settle } = await opened(guard);
    type(field()!, 'go');
    await settle();
    press('Escape');
    await settle();
    expect(app.query()).toBe('');
    expect(guard).not.toHaveBeenCalled();
  });

  it('asks once while an answer is pending, then closes', async () => {
    expect.hasAssertions();
    let allow: (allowed: boolean) => void = () => undefined;
    const answer = new Promise<boolean>((done) => {
      allow = done;
    });
    const guard = vi.fn(() => answer);
    const { app, settle } = await opened(guard);

    press('Escape');
    pressBackdrop();
    document.querySelector<HTMLElement>('.ruby-cmd-close')!.click();
    expect(guard).toHaveBeenCalledOnce();
    expect(app.open()).toBe(true);

    allow(true);
    await vi.waitFor(async () => {
      await settle();
      expect(app.open()).toBe(false);
    });
  });

  it('closes without asking when a command runs, on [open]="false" and on close()', async () => {
    expect.hasAssertions();
    const guard = vi.fn(() => false);
    const { app, settle } = await opened(guard);

    type(field()!, 'new issue');
    await settle();
    press('Enter');
    await vi.waitFor(async () => {
      await settle();
      expect(app.open()).toBe(false);
    });

    app.open.set(true);
    await settle();
    app.open.set(false);
    await vi.waitFor(async () => {
      await settle();
      expect(field()).toBeNull();
    });

    app.menu().show();
    await settle();
    app.menu().close();
    await vi.waitFor(async () => {
      await settle();
      expect(app.open()).toBe(false);
    });
    expect(guard).not.toHaveBeenCalled();
  });

  it('closes on its shortcut from inside the open menu, asking once', async () => {
    expect.hasAssertions();
    const guard = vi.fn((_request: RubyDialogCloseRequest) => false);
    const { app, settle } = await render((h) => {
      h.commands.set(LOCAL);
      h.canClose.set(guard);
      h.shortcut.set('mod+j');
    });
    const page = vi.fn();
    const off = TestBed.inject(RubyHotkeys).bind('mod+j', page);
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'j', ctrlKey: true, bubbles: true }),
    );
    expect(page).toHaveBeenCalledOnce();
    off();

    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'j', ctrlKey: true, bubbles: true }),
    );
    await settle();
    expect(app.open()).toBe(true);
    const offPage = TestBed.inject(RubyHotkeys).bind('mod+j', page);

    press('j', { ctrlKey: true });
    await settle();
    expect(guard.mock.calls.map(([request]) => request.reason)).toEqual(['trigger']);
    expect(app.open()).toBe(true);
    expect(page).toHaveBeenCalledOnce();

    guard.mockReturnValue(true);
    press('j', { ctrlKey: true });
    await vi.waitFor(async () => {
      await settle();
      expect(app.open()).toBe(false);
    });
    expect(guard).toHaveBeenCalledTimes(2);
    expect(page).toHaveBeenCalledOnce();
    offPage();
  });

  it('keeps the actions key for the action panel when the shortcut is the same', async () => {
    expect.hasAssertions();
    const guard = vi.fn(() => false);
    const { app, settle } = await render((h) => {
      h.commands.set(LOCAL);
      h.canClose.set(guard);
      h.shortcut.set('mod+k');
    });
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }),
    );
    await settle();
    expect(app.open()).toBe(true);
    press('k', { ctrlKey: true });
    await settle();
    expect(guard).not.toHaveBeenCalled();
    expect(app.open()).toBe(true);
  });
});
