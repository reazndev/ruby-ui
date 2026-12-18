import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { RubyMotion } from '../foundations/motion/motion';
import { RubyCollapsibleImports } from './collapsible';

// setSpeed stores the pick and writes data-speed; specs share one window, so put both back.
afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

@Component({
  imports: [RubyCollapsibleImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div rubyCollapsible [(open)]="open">
      <button rubyCollapsibleTrigger>Details</button>
      <ruby-collapsible-content>
        <p class="eager">Always here</p>
        <ng-template rubyCollapsibleLazy><p class="lazy">Built on open</p></ng-template>
      </ruby-collapsible-content>
    </div>
  `,
})
class Host {
  readonly open = signal(false);
}

describe('RubyCollapsibleLazy', () => {
  // jsdom has no ResizeObserver, which the content's height animation uses.
  beforeAll(() => {
    const ignore = (): void => undefined;
    globalThis.AnimationEvent ??= class extends Event {
      readonly animationName = "";
      readonly elapsedTime = 0;
      readonly pseudoElement = "";
    };
    globalThis.ResizeObserver ??= class {
      observe = ignore;
      unobserve = ignore;
      disconnect = ignore;
    };
  });

  it('builds lazy content on the first open and keeps it', () => {
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const setOpen = (open: boolean) => {
      fixture.componentInstance.open.set(open);
      fixture.detectChanges();
    };

    expect(el.querySelector('.eager')).not.toBeNull();
    expect(el.querySelector('.lazy')).toBeNull();
    setOpen(true);
    const lazy = el.querySelector('.lazy');
    expect(lazy?.closest('.ruby-disclosure-inner')).not.toBeNull();
    setOpen(false);
    expect(el.querySelector('.lazy')).toBe(lazy);
  });
  it('does not query animations without a pending disclosure marker', async () => {
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const panel = root.querySelector('ruby-collapsible-content') as HTMLElement;
    const inner = panel.firstElementChild as HTMLElement;
    const outside = vi.fn((): Animation[] => []);
    const inside = vi.fn((): Animation[] => []);
    panel.getAnimations = outside;
    inner.getAnimations = inside;
    const next = async () => {
      await Promise.resolve();
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      await Promise.resolve();
    };

    await next();
    expect(outside).not.toHaveBeenCalled();
    expect(inside).not.toHaveBeenCalled();

    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    expect(panel.hasAttribute('data-enter')).toBe(true);
    await next();
    fixture.detectChanges();
    expect(outside).toHaveBeenCalled();
    expect(inside).toHaveBeenCalled();
    expect(panel.hasAttribute('data-enter')).toBe(false);
  });
  it('does not query animations or mark a disclosure that starts open', async () => {
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    const panel = (fixture.nativeElement as HTMLElement).querySelector('ruby-collapsible-content') as HTMLElement;
    const query = vi.fn((): Animation[] => []);
    panel.getAnimations = query;
    (panel.firstElementChild as HTMLElement).getAnimations = query;
    await Promise.resolve();
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    expect(panel.hasAttribute('data-open')).toBe(true);
    expect(panel.hasAttribute('data-enter')).toBe(false);
    expect(query).not.toHaveBeenCalled();
  });
  it('does not re-query animations if a native end event already cleared the marker', async () => {
    TestBed.inject(RubyMotion).setSpeed(0);
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const panel = (fixture.nativeElement as HTMLElement).querySelector('ruby-collapsible-content') as HTMLElement;
    let finish!: () => void;
    const finished = new Promise<void>((resolve) => (finish = resolve));
    const query = vi.fn(() => [{ finished }] as unknown as Animation[]);
    panel.getAnimations = query;
    (panel.firstElementChild as HTMLElement).getAnimations = () => [];

    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    await Promise.resolve();
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    expect(query).toHaveBeenCalledTimes(1);

    panel.dispatchEvent(new Event('animationend'));
    fixture.detectChanges();
    expect(panel.hasAttribute('data-enter')).toBe(false);
    finish();
    await Promise.resolve();
    await Promise.resolve();
    expect(query).toHaveBeenCalledTimes(1);
  });
});
