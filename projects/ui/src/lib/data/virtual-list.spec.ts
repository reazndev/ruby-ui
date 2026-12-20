import { FixedSizeVirtualScrollStrategy, type VirtualScrollStrategy } from '@angular/cdk/scrolling';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RubyVirtualListImports } from './virtual-list';
import { fixtureHost } from '../../fixture-host';

const ROW = 36;
const VIEW = 100;
const rows = (from: number, to: number) =>
  Array.from({ length: to - from }, (_, i) => ({ id: from + i }));

interface Row {
  readonly id: number;
}

@Component({
  imports: [RubyVirtualListImports],
  template: `
    <ruby-virtual-list
      [items]="items()"
      [itemSize]="${ROW}"
      [anchor]="anchor()"
      [strategy]="strategy()"
      [reachThreshold]="40"
      (reachedStart)="starts = starts + 1"
      (reachedEnd)="ends = ends + 1"
    >
      <ng-template
        rubyVirtualItem
        let-row
        >{{ row.id }}</ng-template
      >
    </ruby-virtual-list>
  `,
})
class ListHost {
  readonly items = signal<readonly Row[]>(rows(0, 20));
  readonly anchor = signal<'top' | 'bottom'>('top');
  readonly strategy = signal<VirtualScrollStrategy | undefined>(undefined);
  starts = 0;
  ends = 0;
}

let resizes: Array<(entries: readonly unknown[]) => void> = [];

beforeEach(() => {
  resizes = [];
  vi.stubGlobal(
    'ResizeObserver',
    class {
      public observe = vi.fn();
      public unobserve = vi.fn();
      public disconnect = vi.fn();
      public constructor(callback: (entries: readonly unknown[]) => void) {
        resizes.push(callback);
      }
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

/** jsdom has no layout: the viewport gets a 100px height and a content height from the spacer. */
function fakeLayout(viewport: HTMLElement) {
  let top = 0;
  const spacer = () => viewport.querySelector<HTMLElement>('.cdk-virtual-scroll-spacer');
  const height = () => {
    const content = Number.parseFloat(spacer()?.style.height ?? '');
    return Number.isNaN(content) ? VIEW : Math.max(VIEW, content);
  };
  Object.defineProperties(viewport, {
    clientHeight: { configurable: true, get: () => VIEW },
    scrollHeight: { configurable: true, get: height },
    scrollTop: {
      configurable: true,
      get: () => top,
      set: (value: number) => {
        top = Math.min(Math.max(0, value), height() - VIEW);
      },
    },
  });
}

async function render(setup?: (host: ListHost) => void) {
  const fixture = TestBed.createComponent(ListHost);
  setup?.(fixture.componentInstance);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const viewport = () => {
    const el = host.querySelector<HTMLElement>('cdk-virtual-scroll-viewport');
    if (!el) {
      throw new Error('No viewport');
    }
    return el;
  };
  fakeLayout(viewport());
  await fixture.whenStable();
  fixture.detectChanges();
  const resize = () => {
    for (const callback of resizes) {
      callback([]);
    }
  };
  resize();
  const scrollTo = (top: number) => {
    viewport().scrollTop = top;
    viewport().dispatchEvent(new Event('scroll'));
  };
  const update = async (items: readonly Row[]) => {
    fixture.componentInstance.items.set(items);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    resize();
  };
  return { fixture, list: fixture.componentInstance, host, viewport, scrollTo, update };
}

describe('Virtual list defaults', () => {
  it('keeps fixed rows of itemSize', async () => {
    const { host } = await render();
    const list = host.querySelector<HTMLElement>('ruby-virtual-list');
    expect(list?.style.getPropertyValue('--row-h')).toBe('36px');
    expect(list?.hasAttribute('data-rows')).toBe(false);
    expect(host.querySelector('.cdk-virtual-scroll-spacer')?.getAttribute('style')).toContain(
      `${20 * ROW}px`,
    );
  });
});

describe('Virtual list edges', () => {
  it('fires nothing on load when the rows fill the list', async () => {
    const { list } = await render();
    expect(list.starts).toBe(0);
    expect(list.ends).toBe(0);
  });

  it('fires reachedEnd once near the bottom, and again after leaving and coming back', async () => {
    const { list, scrollTo } = await render();
    const bottom = 20 * ROW - VIEW;
    scrollTo(bottom - 100);
    expect(list.ends).toBe(0);
    scrollTo(bottom - 20);
    scrollTo(bottom);
    expect(list.ends).toBe(1);
    scrollTo(0);
    scrollTo(bottom);
    expect(list.ends).toBe(2);
  });

  it('fires reachedStart when the user scrolls back to the top', async () => {
    const { list, scrollTo } = await render();
    scrollTo(300);
    expect(list.starts).toBe(0);
    scrollTo(10);
    expect(list.starts).toBe(1);
  });

  it('keeps asking for rows while a page does not fill the list', async () => {
    const { list, update } = await render((host) => host.items.set(rows(0, 2)));
    expect(list.ends).toBe(1);
    await update(rows(0, 3));
    expect(list.ends).toBe(2);
    await update(rows(0, 20));
    expect(list.ends).toBe(2);
  });
});

describe('Virtual list bottom anchor', () => {
  const bottomOf = (count: number) => count * ROW - VIEW;

  it('opens at the last row without firing reachedEnd', async () => {
    const { list, viewport } = await render((host) => host.anchor.set('bottom'));
    expect(viewport().scrollTop).toBe(bottomOf(20));
    expect(list.ends).toBe(0);
  });

  it('keeps the rows in view still when rows come in above', async () => {
    const { list, viewport, scrollTo, update } = await render((host) => host.anchor.set('bottom'));
    scrollTo(10);
    expect(list.starts).toBe(1);
    const fromBottom = viewport().scrollHeight - VIEW - viewport().scrollTop;
    await update([...rows(-10, 0), ...list.items()]);
    expect(viewport().scrollHeight - VIEW - viewport().scrollTop).toBe(fromBottom);
    expect(viewport().scrollTop).toBe(10 + 10 * ROW);
    expect(list.starts).toBe(1);
  });

  it('follows new rows at the bottom while it is there', async () => {
    const { list, viewport, update } = await render((host) => host.anchor.set('bottom'));
    await update([...list.items(), ...rows(20, 25)]);
    expect(viewport().scrollTop).toBe(bottomOf(25));
  });

  it('stays put when rows arrive below while the user reads above', async () => {
    const { list, viewport, scrollTo, update } = await render((host) => host.anchor.set('bottom'));
    scrollTo(200);
    await update([...list.items(), ...rows(20, 25)]);
    expect(viewport().scrollTop).toBe(200);
  });
});

describe('Virtual list strategy', () => {
  it('uses the given strategy and lets rows size to their content', async () => {
    const strategy = new FixedSizeVirtualScrollStrategy(50, 100, 200);
    const attach = vi.spyOn(strategy, 'attach');
    const { host } = await render((h) => h.strategy.set(strategy));
    const list = host.querySelector<HTMLElement>('ruby-virtual-list');
    expect(attach).toHaveBeenCalledOnce();
    expect(list?.getAttribute('data-rows')).toBe('auto');
    expect(list?.style.getPropertyValue('--row-h')).toBe('');
    expect(host.querySelector('.cdk-virtual-scroll-spacer')?.getAttribute('style')).toContain(
      `${20 * 50}px`,
    );
  });
});
