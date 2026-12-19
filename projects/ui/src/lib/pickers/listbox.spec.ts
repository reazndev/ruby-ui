import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { RubyListboxImports } from './listbox';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';

// setSpeed stores the pick and writes data-speed; specs share one window, so put both back.
afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

@Component({
  imports: [RubyListboxImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-listbox
      aria-label="Files"
      [mode]="mode()"
      [options]="custom() ? [] : files"
      [disabled]="disabled()"
      [(value)]="picked"
    >
      @if (custom()) {
        @for (file of files; track file.value) {
          <div
            rubyOption
            [value]="file.value"
            [disabled]="file.disabled"
          >
            <span rubyOptionLead>X</span>
            <span rubyOptionLabel>{{ file.label }}</span>
            <span rubyOptionHint>Yesterday</span>
            <span rubyMeta>1 KB</span>
          </div>
        }
      }
    </ruby-listbox>
  `,
})
class Host {
  readonly files = ['Alpha', 'Beta', 'Gamma', 'Delta'].map((label, value) => ({
    label,
    value,
    disabled: value === 1,
  }));
  readonly custom = signal(false);
  readonly disabled = signal(false);
  readonly mode = signal<'single' | 'multiple'>('multiple');
  readonly picked = signal<number[]>([]);
}

describe.each([false, true])('Listbox with projected rows: %s', (custom) => {
  beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));

  function render() {
    const fixture = TestBed.createComponent(Host);
    const host = fixture.componentInstance;
    host.custom.set(custom);
    fixture.detectChanges();
    const list = fixtureHost(fixture).querySelector<HTMLElement>('ruby-listbox')!;
    const rows = list.querySelectorAll<HTMLElement>('.ruby-option');
    const key = (key: string, init: KeyboardEventInit = {}) => {
      list.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...init }));
      fixture.detectChanges();
    };
    const click = (index: number, shiftKey = false) => {
      rows[index].dispatchEvent(new MouseEvent('click', { shiftKey, bubbles: true }));
      fixture.detectChanges();
    };
    return { host, rows, list, key, click, fixture };
  }

  it('extends and shrinks a range without selecting a disabled row', () => {
    const { host, click } = render();
    click(0);
    click(3, true);
    expect(host.picked()).toEqual([0, 2, 3]);
    click(2, true);
    expect(host.picked()).toEqual([0, 2]);
  });

  it('anchors Shift+Arrow at the previously active row', () => {
    const { host, key } = render();
    key('Home');
    key('ArrowDown', { shiftKey: true });
    expect(host.picked()).toEqual([0, 2]);
  });

  it('selects all enabled options and clears the selection', () => {
    const { host, key } = render();
    key('a', { ctrlKey: true });
    expect(host.picked()).toEqual([0, 2, 3]);
    key('Escape');
    expect(host.picked()).toEqual([]);
  });

  it('leaves single selection to the primitive', () => {
    const { host, fixture, click, key, rows } = render();
    host.mode.set('single');
    fixture.detectChanges();
    click(0);
    click(3, true);
    key('a', { metaKey: true });
    expect(host.picked()).toEqual([3]);
    expect(rows[3].getAttribute('aria-selected')).toBe('true');
  });

  it('ignores shortcuts while disabled', () => {
    const { host, fixture, key } = render();
    host.disabled.set(true);
    fixture.detectChanges();
    key('a', { metaKey: true });
    expect(host.picked()).toEqual([]);
  });
});
