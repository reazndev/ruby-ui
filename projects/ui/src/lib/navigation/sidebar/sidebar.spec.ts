import { Component, signal, viewChild, viewChildren } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  RubySidebar,
  RubySidebarGroup,
  RubySidebarImports,
  RubySidebarItem,
  type RubySidebarSearchPredicate,
  RubySidebarSection,
} from './sidebar';
import { fixtureHost } from '../../../fixture-host';
import { RubyMotion } from '../../foundations/motion/motion';
import { RubyHotkeys } from '../../overlays/hotkeys';
import { RubyBreakpoints } from '../../services/breakpoints';

@Component({
  imports: [RubySidebarImports],
  template: `
    <ruby-sidebar
      [persist]="key()"
      [shortcut]="shortcut()"
      [collapseMode]="mode()"
      side="right"
    >
      <ng-container rubySidebarTop>
        <button id="new"><span>New</span></button>
        <input />
      </ng-container>
      <ruby-sidebar-section label="Work">
        <div>
          <button
            rubySidebarItem
            label="Inbox"
          ></button>
          <button rubySidebarItemAction>Compose</button>
        </div>
        <ruby-sidebar-section
          label="Projects"
          [(open)]="projects"
        >
          <button
            rubySidebarItem
            label="Web"
          ></button>
        </ruby-sidebar-section>
      </ruby-sidebar-section>
      <div rubySidebarFooter>
        <button
          id="popup"
          aria-haspopup="menu"
          >Options</button
        >
        <div
          role="radiogroup"
          aria-label="Appearance"
        >
          <button
            id="appearance-base"
            type="button"
            role="radio"
            aria-checked="false"
            >Base</button
          >
        </div>
        <a
          id="account"
          href="#account"
          >Account</a
        >
      </div>
      <div rubySidebarMain>
        <button rubySidebarTrigger>Open</button>
      </div>
    </ruby-sidebar>
  `,
})
class Host {
  readonly mode = signal<'rail' | 'offscreen'>('rail');
  readonly projects = signal(true);
  readonly key = signal('');
  readonly shortcut = signal('');
  readonly sidebar = viewChild.required(RubySidebar);
  readonly items = viewChildren(RubySidebarItem);
}

function press(target: EventTarget = document): void {
  const apple = TestBed.inject(RubyHotkeys).apple;
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'b',
      ctrlKey: !apple,
      metaKey: apple,
      bubbles: true,
      cancelable: true,
    }),
  );
}

const narrow = signal(false);

function setupSidebar(): void {
  beforeEach(() => {
    narrow.set(false);
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = vi.fn();
      },
    );
    TestBed.overrideProvider(RubyBreakpoints, { useValue: { isNarrowShell: narrow } });
    TestBed.inject(RubyMotion).setSpeed(0);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    sessionStorage.clear();
    document.documentElement.removeAttribute('data-speed');
  });
}

@Component({
  imports: [RubySidebarImports],
  template: `
    <ruby-sidebar>
      <div rubySidebarHeader>
        <button id="switcher">Workspace</button>
        <a
          id="home"
          href="#home"
          >Home</a
        >
      </div>
      <div rubySidebarMain></div>
    </ruby-sidebar>
  `,
})
class HeaderHost {
  readonly sidebar = viewChild.required(RubySidebar);
}

describe('RubySidebar', () => {
  setupSidebar();

  it('closes the drawer on a link in the header, not on its buttons', () => {
    narrow.set(true);
    const fixture = TestBed.createComponent(HeaderHost);
    const root = fixtureHost(fixture);
    fixture.detectChanges();
    const sidebar = fixture.componentInstance.sidebar();
    sidebar.setOpen(true);
    fixture.detectChanges();
    root.querySelector<HTMLElement>('#switcher')!.click();
    expect(sidebar.open()).toBe(true);
    root.querySelector<HTMLElement>('#home')!.click();
    expect(sidebar.open()).toBe(false);
  });
  it('removes nested items from roving focus when an ancestor closes', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = fixtureHost(fixture);
    const web = root.querySelector<HTMLElement>('.ruby-side-section[data-nested] .ruby-side-item')!;
    expect(web.textContent.trim()).toBe('Web');
    root.querySelector<HTMLElement>('.ruby-side-heading')!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.projects()).toBe(true);
    expect(fixture.componentInstance.items()[1].focusItem.disabled()).toBe(true);
    root.querySelector<HTMLElement>('.ruby-side-heading')!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.items()[1].focusItem.disabled()).toBe(false);
  });

  it('restores an offscreen desktop sidebar using the same trigger as the phone drawer', () => {
    const fixture = TestBed.createComponent(Host);
    const root = fixtureHost(fixture);
    fixture.componentInstance.mode.set('offscreen');
    fixture.detectChanges();
    root.querySelector<HTMLElement>('.ruby-side-toggle')!.click();
    fixture.detectChanges();
    expect(root.querySelector('ruby-sidebar')?.getAttribute('data-side')).toBe('right');
    expect(root.querySelector('aside')!.inert).toBe(true);
    const trigger = root.querySelector<HTMLElement>('.ruby-side-trigger')!;
    expect(trigger.hasAttribute('aria-haspopup')).toBe(false);
    trigger.click();
    fixture.detectChanges();
    expect(root.querySelector('aside')!.inert).toBe(false);
    expect(fixture.componentInstance.sidebar().open()).toBe(false);
  });

  it('restores a saved key, updates it on collapse and leaves other keys alone', () => {
    const fixture = TestBed.createComponent(Host);
    const host = fixture.componentInstance;
    localStorage.setItem('work', 'true');
    localStorage.setItem('home', 'true');
    host.key.set('work');
    fixture.detectChanges();
    expect(host.sidebar().collapsed()).toBe(true);
    host.sidebar().collapsed.set(false);
    fixture.detectChanges();
    expect(localStorage.getItem('work')).toBe('false');
    host.key.set('home');
    fixture.detectChanges();
    expect(host.sidebar().collapsed()).toBe(true);
    host.key.set('');
    fixture.detectChanges();
    host.sidebar().collapsed.set(false);
    fixture.detectChanges();
    expect(localStorage.getItem('home')).toBe('true');
  });

  it('binds the requested shortcut outside editors and toggles the drawer on phones', () => {
    const fixture = TestBed.createComponent(Host);
    const host = fixture.componentInstance;
    fixture.detectChanges();
    press();
    expect(host.sidebar().collapsed()).toBe(false);
    host.shortcut.set('mod+b');
    fixture.detectChanges();
    press(fixtureHost(fixture).querySelector('input')!);
    expect(host.sidebar().collapsed()).toBe(false);
    press();
    expect(host.sidebar().collapsed()).toBe(true);
    narrow.set(true);
    fixture.detectChanges();
    press();
    expect(host.sidebar().open()).toBe(true);
    fixture.destroy();
    expect(TestBed.inject(RubyHotkeys).active()).toHaveLength(0);
  });

  it('closes on projected actions and leaves popups, checkable controls and search controls usable', () => {
    expect.assertions(6);
    narrow.set(true);
    const fixture = TestBed.createComponent(Host);
    const root = fixtureHost(fixture);
    fixture.detectChanges();
    const sidebar = fixture.componentInstance.sidebar();
    for (const selector of ['#new span', '#account', '.ruby-side-item']) {
      sidebar.setOpen(true);
      fixture.detectChanges();
      root.querySelector<HTMLElement>('#popup')!.click();
      root.querySelector<HTMLElement>('#appearance-base')!.click();
      root.querySelector('input')!.click();
      expect(sidebar.open()).toBe(true);
      root.querySelector<HTMLElement>(selector)!.click();
      fixture.detectChanges();
      expect(sidebar.open()).toBe(false);
    }
  });
});

@Component({
  imports: [RubySidebarImports],
  template: `
    <ruby-sidebar
      [query]="query()"
      [searchPredicate]="predicate()"
    >
      <ruby-sidebar-section
        label="Work"
        persist="work-open"
      >
        <button
          rubySidebarItem
          label="Inbox"
          unread
          (click)="clicks = clicks + 1"
        >
          <span
            rubySidebarItemTrailing
            class="dot"
          ></span>
        </button>
        <button
          rubySidebarItem
          label="Archive"
          disabled
          (click)="clicks = clicks + 1"
        ></button>
        <ruby-sidebar-group persist="design-open">
          <button
            rubySidebarItem
            label="Design"
            [category]="category()"
          ></button>
          <button
            rubySidebarItem
            label="Tokens"
            [keywords]="['colors']"
          ></button>
        </ruby-sidebar-group>
      </ruby-sidebar-section>
      <div rubySidebarMain></div>
    </ruby-sidebar>
  `,
})
class ItemsHost {
  readonly query = signal('');
  readonly category = signal(true);
  readonly predicate = signal<RubySidebarSearchPredicate | undefined>(undefined);
  readonly section = viewChild.required(RubySidebarSection);
  readonly group = viewChild.required(RubySidebarGroup);
  readonly items = viewChildren(RubySidebarItem);
  clicks = 0;
}

describe('RubySidebar items', () => {
  setupSidebar();

  it('keeps a disabled item focusable but inert, and marks unread items', () => {
    const fixture = TestBed.createComponent(ItemsHost);
    fixture.detectChanges();
    const root = fixtureHost(fixture);
    const [inbox, archive] = root.querySelectorAll<HTMLElement>('.ruby-side-item');
    expect(inbox.hasAttribute('data-unread')).toBe(true);
    expect(inbox.getAttribute('aria-description')).toBe('Unread');
    expect(inbox.textContent.trim()).toBe('Inbox');
    expect(archive.hasAttribute('aria-description')).toBe(false);
    expect(inbox.querySelector('.ruby-side-label + [rubySidebarItemTrailing]')).not.toBeNull();
    expect(archive.getAttribute('aria-disabled')).toBe('true');
    expect(fixture.componentInstance.items()[1].focusItem.disabled()).toBe(false);
    archive.click();
    expect(fixture.componentInstance.clicks).toBe(0);
    inbox.click();
    expect(fixture.componentInstance.clicks).toBe(1);
  });

  it('restores and saves section and group state under their keys', () => {
    localStorage.setItem('work-open', 'false');
    const fixture = TestBed.createComponent(ItemsHost);
    fixture.detectChanges();
    const host = fixture.componentInstance;
    expect(host.section().open()).toBe(false);
    host.group().open.set(false);
    fixture.detectChanges();
    expect(localStorage.getItem('design-open')).toBe('false');
    host.section().open.set(true);
    fixture.detectChanges();
    expect(localStorage.getItem('work-open')).toBe('true');
  });

  it('folds a category from its own row and keeps its chevron out of the tab order', () => {
    const fixture = TestBed.createComponent(ItemsHost);
    fixture.detectChanges();
    const root = fixtureHost(fixture);
    const design = root.querySelector<HTMLElement>('[data-parent]')!;
    expect(design.getAttribute('aria-expanded')).toBe('true');
    expect(root.querySelector('button.ruby-side-fold')).toBeNull();
    design.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.group().open()).toBe(false);
    expect(design.getAttribute('aria-expanded')).toBe('false');
  });

  it('leaves a parent button with category off to its own click, beside a fold button', () => {
    const fixture = TestBed.createComponent(ItemsHost);
    fixture.componentInstance.category.set(false);
    fixture.detectChanges();
    const root = fixtureHost(fixture);
    const design = root.querySelector<HTMLElement>('[data-parent]')!;
    expect(design.hasAttribute('aria-expanded')).toBe(false);
    expect(root.querySelector('button.ruby-side-fold')).not.toBeNull();
    design.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.group().open()).toBe(true);
  });

  it('filters with a custom predicate that sees labels, keywords and context', () => {
    const fixture = TestBed.createComponent(ItemsHost);
    const host = fixture.componentInstance;
    const seen: string[][] = [];
    host.predicate.set((query, item) => {
      seen.push([item.label, ...item.context]);
      return item.keywords.includes(query);
    });
    host.query.set('colors');
    fixture.detectChanges();
    const filtered = host.items().map((item) => item.filtered());
    // Design stays as the parent of the matching Tokens.
    expect(filtered).toEqual([true, true, false, false]);
    expect(seen).toContainEqual(['Tokens', 'Work', 'Design']);
  });
});
