import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NgpRovingFocusGroup } from 'ng-primitives/roving-focus';
import { describe, expect, it, vi } from 'vitest';

import { RubyMenu, RubyMenuItem, RubySubmenuTrigger } from './menu';
import { fixtureHost } from '../../fixture-host';

@Component({
  imports: [RubyMenuItem, NgpRovingFocusGroup],
  template: `
    <div ngpRovingFocusGroup>
      <button
        rubyMenuItem
        [disabled]="disabled()"
        (click)="runs = runs + 1"
        >Rename</button
      >
    </div>
  `,
})
class Host {
  readonly disabled = signal<boolean | 'soft'>('soft');
  runs = 0;
}

@Component({
  imports: [RubyMenu, RubyMenuItem, RubySubmenuTrigger, NgpRovingFocusGroup],
  template: `
    <div ngpRovingFocusGroup>
      <button
        rubyMenuItem
        [rubySubmenuTrigger]="more"
        [disabled]="disabled()"
        >More</button
      >
    </div>
    <ng-template #more>
      <ruby-menu><button rubyMenuItem>Archive</button></ruby-menu>
    </ng-template>
  `,
})
class SubmenuHost {
  readonly disabled = signal<boolean | 'soft'>('soft');
}

describe('RubyMenuItem', () => {
  it('keeps a soft-disabled row focusable and blocks its click', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const row = fixtureHost(fixture).querySelector('button')!;
    expect(row.getAttribute('aria-disabled')).toBe('true');
    expect(row.getAttribute('data-disabled')).toBe('soft');
    expect(row.disabled).toBe(false);
    row.click();
    expect(fixture.componentInstance.runs).toBe(0);

    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();
    expect(row.disabled).toBe(true);

    fixture.componentInstance.disabled.set(false);
    fixture.detectChanges();
    expect(row.hasAttribute('aria-disabled')).toBe(false);
    row.click();
    expect(fixture.componentInstance.runs).toBe(1);
  });

  it('keeps the submenu of a soft-disabled row shut on hover and keyboard', async () => {
    expect.hasAssertions();
    const fixture = TestBed.createComponent(SubmenuHost);
    fixture.detectChanges();
    const row = fixtureHost(fixture).querySelector('button')!;
    const stillShut = async (event: Event) => {
      row.dispatchEvent(event);
      for (let tick = 0; tick < 5; tick++) {
        fixture.detectChanges();
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
      expect(row.getAttribute('aria-expanded')).not.toBe('true');
    };
    expect(row.disabled).toBe(false);
    row.focus();
    expect(document.activeElement).toBe(row);
    await stillShut(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
    await stillShut(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await stillShut(new MouseEvent('click', { bubbles: true }));

    fixture.componentInstance.disabled.set(false);
    fixture.detectChanges();
    row.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(row.getAttribute('aria-expanded')).toBe('true');
    });

    fixture.componentInstance.disabled.set('soft');
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(row.getAttribute('aria-expanded')).not.toBe('true');
    });
  });
});
