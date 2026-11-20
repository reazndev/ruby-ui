import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, computed, inject, input, model, output } from '@angular/core';
import { NgpThreadMessage } from 'ng-primitives/ai';
import { provideRovingFocusGroupState } from 'ng-primitives/roving-focus';
import { RuShape } from '../foundations/shape';
import { RuActionBar } from '../actions/action-bar';
import { RuIconButton } from '../actions/button';
import { RuCopyButton } from '../actions/copy-button';
import { RuToggleButton } from '../actions/toggle-button';
import { RuToolbar, RuToolbarItem } from '../actions/toolbar';
import { ruPencil, ruRefreshCw, ruThumbsDown, ruThumbsUp } from '../icons';
import { RuBreakpoints } from '../services/breakpoints';

export type RuMessageFrom = 'user' | 'assistant';

/**
 * One chat message. A user message is a raised (+1) bubble on the right; an assistant message
 * sits on the ground (0) at full width. Put `ru-message-actions` inside: it shows on hover or
 * keyboard focus (always on touch screens) and stays hidden while the message streams. Must sit
 * inside `ru-thread`, which keeps the newest message in view as it grows.
 *
 *   <ru-message from="assistant" [streaming]="busy()">
 *     <ru-streaming-text [text]="answer()" [streaming]="busy()" />
 *     <ru-message-actions [text]="answer()" (retry)="ask()" />
 *   </ru-message>
 */
@Component({
  selector: 'ru-message',
  imports: [RuShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpThreadMessage],
  host: {
    class: 'ru-message',
    '[attr.data-from]': 'from()',
    '[attr.data-streaming]': 'streaming() ? "" : null',
    '[attr.aria-busy]': 'streaming() || null',
  },
  template: `
    <div class="ru-message-body" ruShape [attr.data-layer]="from() === 'user' ? 1 : null" [attr.data-paint]="from() === 'user' ? 'surface' : null">
      <ng-content />
    </div>
    <ng-content select="ru-message-actions" />
  `,
  styles: `
    .ru-message {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 6px;
      min-width: 0;
      flex: none;
    }
    .ru-message-body {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 100%;
      min-width: 0;
    }
    .ru-message[data-from='assistant'] > .ru-message-body { width: 100%; }
    .ru-message[data-from='user'] { align-items: flex-end; }
    .ru-message[data-from='user'] > .ru-message-body {
      max-width: min(82%, 560px);
      padding: 9px 15px 10px;
      border-radius: var(--r-card);
      color: var(--fg);
      font: 400 14.5px/1.55 var(--font);
      overflow-wrap: anywhere;
    }

    /* Actions keep their space, so showing them never moves the thread. */
    .ru-message > ru-message-actions {
      opacity: 0;
      transition: opacity var(--t-hover) var(--ease-out);
    }
    .ru-message:is(:hover, :focus-within) > ru-message-actions,
    .ru-message > ru-message-actions:has([data-ru-open], [aria-pressed='true'], [data-copied]) {
      opacity: 1;
    }
    @media (hover: none) {
      .ru-message > ru-message-actions { opacity: 1; }
    }
    /* Hover screens: a user message's actions wait beside its bubble, so they hold no empty row
       between the question and the reply. Touch screens show them below, always visible. */
    @media (hover: hover) {
      .ru-message[data-from='user']:has(> ru-message-actions) {
        flex-direction: row-reverse;
        align-items: flex-end;
      }
    }
    .ru-message[data-streaming] > ru-message-actions { visibility: hidden; }
  `,
})
export class RuMessage {
  readonly from = input<RuMessageFrom>('assistant');
  readonly streaming = input(false, { transform: booleanAttribute });
}

export type RuMessageAction = 'copy' | 'retry' | 'rate' | 'edit';

/**
 * How the actions sit:
 * - `tray`: the action bar's −2 tray, with one tooltip that slides between buttons.
 * - `quiet`: ghost buttons in a plain row.
 */
export type RuMessageActionsLook = 'tray' | 'quiet';

/** The buttons, shared by every look. Lives inside the bar so the toolbar items find their toolbar. */
@Component({
  selector: 'ru-message-buttons',
  imports: [RuIconButton, RuCopyButton, RuToggleButton, RuToolbarItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    @let a = owner.actions();
    @if (a.includes('copy')) {
      <button ruCopyButton ruToolbarItem [size]="size()" [value]="owner.text()" aria-label="Copy"></button>
    }
    @if (a.includes('edit')) {
      <button ruIconButton ruToolbarItem [size]="size()" [icon]="icons.edit" aria-label="Edit" (click)="owner.edit.emit()"></button>
    }
    @if (a.includes('retry')) {
      <button ruIconButton ruToolbarItem [size]="size()" [icon]="icons.retry" aria-label="Retry" (click)="owner.retry.emit()"></button>
    }
    @if (a.includes('rate')) {
      <button
        ruToggleButton
        ruToolbarItem
        iconOnly
        [size]="size()"
        [icon]="icons.up"
        aria-label="Good answer"
        [selected]="owner.rating() === 'up'"
        (selectedChange)="owner.rate('up', $event)"
      ></button>
      <button
        ruToggleButton
        ruToolbarItem
        iconOnly
        [size]="size()"
        [icon]="icons.down"
        aria-label="Bad answer"
        [selected]="owner.rating() === 'down'"
        (selectedChange)="owner.rate('down', $event)"
      ></button>
    }
  `,
})
export class RuMessageButtons {
  protected readonly owner = inject(RuMessageActions);
  /** Small under a mouse; a finger gets the next size, with a taller hit area (see styles). */
  protected readonly size = computed(() => (this.breakpoints.pointer() === 'coarse' ? 'md' : 'sm'));
  private readonly breakpoints = inject(RuBreakpoints);
  protected readonly icons = { edit: ruPencil, retry: ruRefreshCw, up: ruThumbsUp, down: ruThumbsDown };
}

/**
 * Copy, retry, edit and rate buttons for a message, with arrow-key focus. Pick the buttons with
 * `actions`; `text` is what Copy copies.
 *
 *   <ru-message-actions [text]="answer" [(rating)]="rating" (retry)="ask()" />
 *   <ru-message-actions look="quiet" [actions]="['copy', 'edit']" [text]="prompt" (edit)="…" />
 */
@Component({
  selector: 'ru-message-actions',
  imports: [RuActionBar, RuToolbar, RuMessageButtons],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-message-actions', '[attr.data-look]': 'look()' },
  // ng-primitives' toolbar joins the nearest enclosing focus ring (a tabset's, or another
  // message's), which takes the bar's tab stop away. Each message's bar gets a ring of its own.
  providers: [provideRovingFocusGroupState({ inherit: false })],
  template: `
    @switch (look()) {
      @case ('tray') {
        <ru-action-bar aria-label="Message actions"><ru-message-buttons /></ru-action-bar>
      }
      @case ('quiet') {
        <ru-toolbar aria-label="Message actions" surface="none"><ru-message-buttons /></ru-toolbar>
      }
    }
  `,
  styles: `
    .ru-message-actions { display: flex; }
    /* Buttons sit side by side, so only the height grows to a 40px touch target. */
    @media (pointer: coarse) {
      .ru-message-actions .ru-btn::after { content: ''; position: absolute; inset: -4px 0; }
    }
    .ru-message-actions[data-look='quiet'] > .ru-toolbar { gap: 0; padding: 0; margin-left: -6px; }
    .ru-message[data-from='user'] > .ru-message-actions[data-look='quiet'] > .ru-toolbar { margin: 0 -6px 0 0; }
    @media (hover: hover) {
      .ru-message[data-from='user'] > .ru-message-actions[data-look='quiet'] > .ru-toolbar { margin: 0; }
    }
  `,
})
export class RuMessageActions {
  readonly look = input<RuMessageActionsLook>('tray');
  readonly actions = input<readonly RuMessageAction[]>(['copy', 'retry', 'rate']);
  /** What Copy puts on the clipboard. */
  readonly text = input('');
  readonly rating = model<'up' | 'down' | null>(null);
  readonly retry = output<void>();
  readonly edit = output<void>();

  /** Selecting one thumb clears the other; unselecting clears the rating. */
  rate(value: 'up' | 'down', on: boolean): void {
    this.rating.set(on ? value : this.rating() === value ? null : this.rating());
  }
}
