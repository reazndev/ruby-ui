import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import {
  findComposerTrigger,
  type RubyComposerSubmitOn,
  type RubyComposerTrigger,
  RubyPromptComposer,
} from './prompt-composer';
import { fixtureHost } from '../../fixture-host';

@Component({
  imports: [RubyPromptComposer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-prompt-composer
      [(value)]="draft"
      [clearOnSend]="clearOnSend()"
      [submitOn]="submitOn()"
      [disabled]="disabled()"
      [maxLength]="maxLength()"
      [triggers]="['@', '/']"
      [dictation]="false"
      (send)="sent.push($event)"
      (trigger)="triggers.push($event)"
      (triggerKeydown)="keys.push($event.key)"
    />
  `,
})
class Host {
  readonly composer = viewChild.required(RubyPromptComposer);
  readonly draft = signal('');
  readonly clearOnSend = signal(true);
  readonly submitOn = signal<RubyComposerSubmitOn>('enter');
  readonly disabled = signal(false);
  readonly maxLength = signal<number | undefined>(undefined);
  readonly sent: string[] = [];
  readonly triggers: Array<RubyComposerTrigger | null> = [];
  readonly keys: string[] = [];
}

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const text = host.querySelector('textarea')!;
  const send = host.querySelector<HTMLButtonElement>('.ruby-composer-send')!;
  const type = (value: string) => {
    text.value = value;
    text.setSelectionRange(value.length, value.length);
    text.dispatchEvent(new InputEvent('input', { bubbles: true }));
    fixture.detectChanges();
  };
  const press = (key: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
    text.dispatchEvent(event);
    fixture.detectChanges();
    return event;
  };
  return { fixture, app: fixture.componentInstance, text, send, type, press };
}

describe('RubyPromptComposer', () => {
  it('binds the draft both ways', () => {
    const { fixture, app, text, type } = render();
    app.draft.set('Saved draft');
    fixture.detectChanges();
    expect(text.value).toBe('Saved draft');

    type('Typed');
    expect(app.draft()).toBe('Typed');
  });

  it('sends on Enter and clears the draft', () => {
    const { app, text, type, press } = render();
    type('Hello');
    expect(press('Enter').defaultPrevented).toBe(true);
    expect(app.sent).toEqual(['Hello']);
    expect(app.draft()).toBe('');
    expect(text.value).toBe('');
  });

  it('keeps the draft after a send with clearOnSend off', () => {
    const { fixture, app, text, type, send } = render();
    app.clearOnSend.set(false);
    type('Keep me');
    send.click();
    fixture.detectChanges();
    expect(app.sent).toEqual(['Keep me']);
    expect(app.draft()).toBe('Keep me');
    expect(text.value).toBe('Keep me');
  });

  it('sends on Ctrl+Enter and lets Enter add a line with submitOn mod-enter', () => {
    const { fixture, app, type, press } = render();
    app.submitOn.set('mod-enter');
    fixture.detectChanges();
    type('Line one');
    expect(press('Enter').defaultPrevented).toBe(false);
    expect(app.sent).toEqual([]);
    press('Enter', { metaKey: true });
    expect(app.sent).toEqual(['Line one']);
  });

  it('holds Enter while an IME composes', () => {
    const { app, type, press } = render();
    type('かな');
    press('Enter', { isComposing: true });
    expect(app.sent).toEqual([]);
  });

  it('locks the text and send while disabled', () => {
    const { fixture, app, text, send, type, press } = render();
    type('Hello');
    app.disabled.set(true);
    fixture.detectChanges();
    expect(text.disabled).toBe(true);
    expect(send.hasAttribute('data-disabled') || send.disabled).toBe(true);
    press('Enter');
    expect(app.sent).toEqual([]);
  });

  it('passes maxLength to the text box', () => {
    const { fixture, app, text } = render();
    expect(text.hasAttribute('maxlength')).toBe(false);
    app.maxLength.set(20);
    fixture.detectChanges();
    expect(text.getAttribute('maxlength')).toBe('20');
  });

  it('reports a trigger, routes list keys to the app and replaces the word', () => {
    const { fixture, app, type, press, text } = render();
    type('Ask @ad');
    expect(app.triggers.at(-1)).toEqual({ char: '@', query: 'ad', range: { start: 4, end: 7 } });

    expect(press('Enter').defaultPrevented).toBe(true);
    press('ArrowDown');
    expect(app.keys).toEqual(['Enter', 'ArrowDown']);
    expect(app.sent).toEqual([]);

    app.composer().replaceTrigger('@Ada ');
    fixture.detectChanges();
    expect(text.value).toBe('Ask @Ada ');
    expect(app.draft()).toBe('Ask @Ada ');
    expect(app.triggers.at(-1)).toBeNull();
  });

  it('keeps the caret after a word replaced mid-text', async () => {
    const { fixture, app, text } = render();
    text.focus();
    text.value = 'Ask @ad today';
    text.setSelectionRange(7, 7);
    text.dispatchEvent(new InputEvent('input', { bubbles: true }));
    fixture.detectChanges();
    expect(app.triggers.at(-1)).toEqual({ char: '@', query: 'ad', range: { start: 4, end: 7 } });

    app.composer().replaceTrigger('@Ada');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(text.value).toBe('Ask @Ada today');
    expect(document.activeElement).toBe(text);
    expect([text.selectionStart, text.selectionEnd]).toEqual([8, 8]);
  });

  it('closes a trigger on Escape until the caret leaves its word', () => {
    const { app, type, press } = render();
    type('/sum');
    press('Escape');
    expect(app.triggers.at(-1)).toBeNull();
    type('/summ');
    expect(app.triggers.at(-1)).toBeNull();
    type('/summ /tr');
    expect(app.triggers.at(-1)).toEqual({ char: '/', query: 'tr', range: { start: 6, end: 9 } });
  });
});

describe('findComposerTrigger', () => {
  const chars = ['@'];
  it('finds a trigger only at the start of a word', () => {
    expect(findComposerTrigger('mail a@b', 8, 8, chars)).toBeNull();
    expect(findComposerTrigger('@', 1, 1, chars)).toEqual({
      char: '@',
      query: '',
      range: { start: 0, end: 1 },
    });
  });

  it('covers the whole word around the caret', () => {
    expect(findComposerTrigger('hi @adam there', 6, 6, chars)).toEqual({
      char: '@',
      query: 'ad',
      range: { start: 3, end: 8 },
    });
  });

  it('ignores a selection', () => {
    expect(findComposerTrigger('@ada', 1, 3, chars)).toBeNull();
  });
});
