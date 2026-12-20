import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { RubySaveBar } from './save-bar';
import { fixtureHost } from '../../../fixture-host';
import { RubyHotkeys } from '../../overlays/hotkeys';

@Component({
  imports: [RubySaveBar],
  template: `
    <ruby-save-bar
      dirty
      saveLabel="Publish"
      discardLabel="Revert"
      [saveDisabled]="blocked()"
      [shortcutScope]="scope()"
      (save)="saves = saves + 1"
    >
      <button
        rubySaveBarAction
        id="preview"
        >Preview</button
      >
    </ruby-save-bar>
  `,
})
class Host {
  readonly blocked = signal(true);
  readonly scope = signal('global');
  saves = 0;
}

function save(): KeyboardEvent {
  const apple = TestBed.inject(RubyHotkeys).apple;
  const event = new KeyboardEvent('keydown', {
    key: 's',
    metaKey: apple,
    ctrlKey: !apple,
    bubbles: true,
    cancelable: true,
  });
  document.body.dispatchEvent(event);
  return event;
}

describe('RubySaveBar', () => {
  it('takes labels and extra actions, and holds ⌘S while Save is disabled', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = fixtureHost(fixture);
    const buttons = [...root.querySelectorAll<HTMLButtonElement>('.ruby-save-bar-body > button')];
    expect(buttons.map((b) => b.textContent.trim())).toEqual(['Preview', 'Revert', 'Publish']);
    expect(buttons[2].disabled).toBe(true);
    expect(save().defaultPrevented).toBe(true);
    expect(fixture.componentInstance.saves).toBe(0);

    fixture.componentInstance.blocked.set(false);
    fixture.detectChanges();
    save();
    expect(fixture.componentInstance.saves).toBe(1);
  });

  it('binds its shortcuts in the given scope', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.blocked.set(false);
    fixture.componentInstance.scope.set('editor');
    fixture.detectChanges();
    const hotkeys = TestBed.inject(RubyHotkeys);
    save();
    expect(fixture.componentInstance.saves).toBe(0);
    const leave = hotkeys.enter('editor');
    save();
    expect(fixture.componentInstance.saves).toBe(1);
    leave();
  });
});
