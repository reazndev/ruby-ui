import { TestBed } from '@angular/core/testing';
import { NgpOverlayRegistry } from 'ng-primitives/portal';
import { expect, it, vi } from 'vitest';

import { RubyHotkeys } from '../overlays/hotkeys';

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
