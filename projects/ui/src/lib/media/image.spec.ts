import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';

import { RubyImage } from './image';
import { fixtureHost } from '../../fixture-host';

it('forwards image request settings, reports failure and retries on a new source', () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    },
  );
  const fixture = TestBed.createComponent(RubyImage);
  try {
    const error = vi.fn();
    fixture.componentInstance.errored.subscribe(error);
    fixture.componentRef.setInput('alt', 'Ridge');
    fixture.componentRef.setInput('lazy', 'false');
    fixture.componentRef.setInput('crossOrigin', 'anonymous');
    fixture.componentRef.setInput('referrerPolicy', 'no-referrer');
    fixture.componentRef.setInput('src', '/ridge.webp');
    fixture.detectChanges();
    const host: HTMLElement = fixtureHost(fixture);
    const image = host.querySelector('img')!;
    expect(image.hasAttribute('loading')).toBe(false);
    expect(image.getAttribute('crossorigin')).toBe('anonymous');
    expect(image.getAttribute('referrerpolicy')).toBe('no-referrer');
    image.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(error).toHaveBeenCalledOnce();
    fixture.componentRef.setInput('src', '/lake.webp');
    fixture.detectChanges();
    expect(host.querySelector('ruby-skeleton')).not.toBeNull();
    image.dispatchEvent(new Event('load'));
    fixture.detectChanges();
    expect(fixture.componentInstance.loaded()).toBe(true);
  } finally {
    fixture.destroy();
    vi.unstubAllGlobals();
  }
});
