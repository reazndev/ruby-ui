import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { RubySaveBar } from './save-bar';
import { fixtureHost } from '../../../fixture-host';
import { RubyHotkeys } from '../../overlays/hotkeys';
import { RubyAnnouncer } from '../../services/announcer';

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

  it('says a save failed until the app clears it, and never calls it saved', () => {
    const polite = vi.spyOn(TestBed.inject(RubyAnnouncer), 'polite').mockResolvedValue(undefined);
    const fixture = TestBed.createComponent(RubySaveBar);
    const set = (name: string, value: boolean) => {
      fixture.componentRef.setInput(name, value);
      fixture.detectChanges();
    };
    const note = () => fixtureHost(fixture).querySelector('.ruby-save-bar-note')!;
    const text = () => note().querySelector('.ruby-swap-body:not(.ruby-swap-ghost)')?.textContent;
    set('dirty', true);
    save();
    set('failed', true);
    expect(text()?.trim()).toBe('Save failed');
    expect(note().hasAttribute('data-alert')).toBe(true);
    expect(polite).toHaveBeenLastCalledWith('Save failed');

    set('failed', false);
    expect(text()?.trim()).toBe('Unsaved changes');
    // The person puts the old values back by hand.
    set('dirty', false);
    expect(polite).toHaveBeenLastCalledWith('Save failed');
  });
});
