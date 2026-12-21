import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';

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
