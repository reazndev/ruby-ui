import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeAll, describe, expect, it } from 'vitest';
import { RubyMotion } from '../foundations/motion/motion';
import { RubyCollapsibleImports } from './collapsible';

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
});
