import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';

import { RubyToolbarTip } from './toolbar-tip';
import { fixtureHost } from '../../fixture-host';

it('follows the name of the item it is open on', async () => {
  const fixture = TestBed.createComponent(RubyToolbarTip);
  const item = document.createElement('button');
  item.setAttribute('aria-label', 'Show list');
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  fixture.componentInstance.onHot(item);
  fixture.detectChanges();
  const label = () =>
    fixtureHost(fixture).querySelector(
      '.ruby-swap-body:not(.ruby-swap-ghost) .ruby-action-tip-body',
    )?.textContent;
  expect(label()?.trim()).toBe('Show list');

  item.setAttribute('aria-label', 'Hide list');
  await Promise.resolve();
  fixture.detectChanges();
  expect(label()?.trim()).toBe('Hide list');
  fixture.destroy();
});

it('opens below the bar when its scroller has no room above', () => {
  const fixture = TestBed.createComponent(RubyToolbarTip);
  const tip = fixtureHost(fixture);
  const scroller = document.createElement('div');
  scroller.style.overflowY = 'auto';
  const bar = document.createElement('div');
  bar.append(tip);
  scroller.append(bar);
  document.body.append(scroller);
  scroller.getBoundingClientRect = () => new DOMRect(0, 100, 300, 400);
  let top = 104;
  bar.getBoundingClientRect = () => new DOMRect(0, top, 200, 30);
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  const open = () => {
    const item = document.createElement('button');
    item.setAttribute('aria-label', 'Copy');
    fixture.componentInstance.onHot(null);
    fixture.detectChanges();
    fixture.componentInstance.onHot(item);
    fixture.detectChanges();
    return tip.hasAttribute('data-below');
  };
  vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(800);
  expect(open()).toBe(true);
  top = 200;
  expect(open()).toBe(false);
  fixture.destroy();
  scroller.remove();
  vi.restoreAllMocks();
});
