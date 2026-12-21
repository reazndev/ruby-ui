import {
  type AnimationCallbackEvent,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  output,
  ViewEncapsulation,
} from '@angular/core';
import { NgpThreadMessage } from 'ng-primitives/ai';

import { RubyThread } from './thread';
import { RubyIconButton } from '../actions/button';
import { RubyCopyButton } from '../actions/copy-button';
import { RubyToggleButton } from '../actions/toggle-button';
import { RubyToolbar, RubyToolbarItem } from '../actions/toolbar';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { RubyShape } from '../foundations/shape/shape';
import { rubyPencil, rubyRefreshCw, rubyThumbsDown, rubyThumbsUp } from '../icons';
import { RubyBreakpoints } from '../services/breakpoints';
import { injectRubyLabels } from '../services/labels';

export type RubyMessageFrom = 'user' | 'assistant';

/**
 * One chat message. A user message is a −1 bubble on the right; an assistant message
 * sits on the ground (0) at full width. Put `ruby-message-actions` inside: it shows on hover or
 * keyboard focus (always on touch screens) and stays hidden while the message streams. Must sit
 * inside `ruby-thread`, which keeps the newest message in view as it grows. A message added after
 * the thread opens rises in; a user's bubble grows from its bottom-right corner, by the composer.
 * A message put before others (an older page) appears without motion.
 *
 * `[rubyMessageHeader]` goes above the body (an author name, a time) and `[rubyMessageFooter]`
 * below it (a delivery status, a Retry button). Both stay visible, unlike the actions.
 *
 *   <ruby-message from="assistant" [streaming]="busy()">
 *     <ruby-streaming-text [text]="answer()" [streaming]="busy()" />
 *     <ruby-message-actions [text]="answer()" (retry)="ask()" />
 *   </ruby-message>
 */
@Component({
  selector: 'ruby-message',
  imports: [RubyShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpThreadMessage],
  host: {
    class: 'ruby-message',
    '[attr.data-from]': 'from()',
    '[attr.data-streaming]': 'streaming() ? "" : null',
    '[attr.aria-busy]': 'streaming() || null',
    '(animate.enter)': 'enter($event)',
  },
  template: `
    <ng-content select="[rubyMessageHeader]" />
    <div
      class="ruby-message-body"
      rubyShape
      [attr.data-layer]="from() === 'user' ? -1 : null"
    >
      <ng-content />
    </div>
    <ng-content select="ruby-message-actions" />
    <ng-content select="[rubyMessageFooter]" />
  `,
  styles: `
    /* Public knobs (docs/restyling.md): --ruby-message-radius, -padding, -font-size for the user
       bubble. Each is only read, with today's value as the fallback. */
    .ruby-message {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 6px;
      min-width: 0;
      flex: none;
      z-index: 0;
      transition: z-index 0s var(--t-hover);
    }
    /* The next message would paint over a tooltip that opens below the actions. */
    .ruby-message:is(:hover, :focus-within) {
      z-index: 1;
      transition-delay: 0s;
    }
    .ruby-message-body {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 100%;
      min-width: 0;
    }
    .ruby-message[data-from='assistant'] > .ruby-message-body {
      width: 100%;
    }
    .ruby-message[data-from='user'] {
      align-items: flex-end;
      transform-origin: bottom right;
    }
    .ruby-message[data-from='user'] > .ruby-message-body {
      max-width: min(82%, 560px);
      padding: var(--ruby-message-padding, 9px 15px 10px);
      border-radius: var(--ruby-message-radius, var(--r-card));
      color: var(--fg);
      font: 400 var(--ruby-message-font-size, 14.5px)/1.55 var(--font);
      overflow-wrap: anywhere;
    }

    /* Actions keep their space, so showing them never moves the thread. */
    .ruby-message > ruby-message-actions {
      opacity: 0;
      transition: opacity var(--t-hover) var(--ease-out);
    }
    .ruby-message:is(:hover, :focus-within) > ruby-message-actions,
    .ruby-message
      > ruby-message-actions:has([data-ruby-open], [aria-pressed='true'], [data-copied]) {
      opacity: 1;
    }
    @media (hover: none) {
      .ruby-message > ruby-message-actions {
        opacity: 1;
      }
    }
    /* Hover screens: a user message's actions wait beside its bubble, so they hold no empty row
       between the question and the reply. Touch screens show them below, always visible. */
    @media (hover: hover) {
      .ruby-message[data-from='user']:has(> ruby-message-actions) {
        flex-direction: row-reverse;
        align-items: flex-end;
      }
    }
    .ruby-message[data-streaming] > ruby-message-actions {
      visibility: hidden;
    }

    .ruby-message > :is([rubyMessageHeader], [rubyMessageFooter]) {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
      font: var(--weight) 12px/16px var(--font);
      color: var(--fg-3);
    }
    /* Beside the hover actions, header and footer take lines of their own above and below. */
    @media (hover: hover) {
      .ruby-message[data-from='user']:has(> ruby-message-actions):has(
          > [rubyMessageHeader],
          > [rubyMessageFooter]
        ) {
        flex-wrap: wrap;
      }
      .ruby-message[data-from='user']:has(> ruby-message-actions)
        > :is([rubyMessageHeader], [rubyMessageFooter]) {
        flex-basis: 100%;
        justify-content: flex-end;
      }
      .ruby-message[data-from='user']:has(> ruby-message-actions) > [rubyMessageHeader] {
        order: -1;
      }
    }
  `,
})
export class RubyMessage {
  readonly from = input<RubyMessageFrom>('assistant');
  readonly streaming = input(false, { transform: booleanAttribute });

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  private readonly thread = inject(RubyThread, { optional: true });

  protected enter(event: AnimationCallbackEvent): void {
    if (this.thread?.rendered !== true || this.motion.instant() || this.isPrepended()) {
      event.animationComplete();
      return;
    }
    this.host
      .animate(
        [
          { opacity: 0, translate: '0 6px', scale: 0.98 },
          { opacity: 1, translate: '0 0', scale: 1 },
        ],
        { duration: this.motion.ms(RUBY_DURATION.enter), easing: RUBY_EASE.out },
      )
      .finished.then(event.animationComplete, event.animationComplete);
  }

  /** A message with a message after it was put before others, as an older page is. */
  private isPrepended(): boolean {
    for (let next = this.host.nextElementSibling; next; next = next.nextElementSibling) {
      if (next.classList.contains('ruby-message')) {
        return true;
      }
    }
    return false;
  }
}

export type RubyMessageAction = 'copy' | 'retry' | 'rate' | 'edit';

/**
 * How the actions sit:
 * - `tray`: the toolbar's −1 tray, with one tooltip that slides between buttons.
 * - `quiet`: ghost buttons in a plain row.
 */
export type RubyMessageActionsLook = 'tray' | 'quiet';

/** The buttons, shared by every look. Lives inside the bar so the toolbar items find their toolbar. */
@Component({
  selector: 'ruby-message-buttons',
  imports: [RubyIconButton, RubyCopyButton, RubyToggleButton, RubyToolbarItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: ':host { display: contents; }',
  template: `
    @let a = owner.actions();
    @if (a.includes('copy')) {
      <button
        rubyCopyButton
        rubyToolbarItem
        [size]="size()"
        [value]="owner.text()"
        [attr.aria-label]="labels.copy"
      ></button>
    }
    @if (a.includes('edit')) {
      <button
        rubyIconButton
        rubyToolbarItem
        [size]="size()"
        [icon]="icons.edit"
        [aria-label]="labels.edit"
        (click)="owner.edit.emit()"
      ></button>
    }
    @if (a.includes('retry')) {
      <button
        rubyIconButton
        rubyToolbarItem
        [size]="size()"
        [icon]="icons.retry"
        [aria-label]="labels.retry"
        (click)="owner.retry.emit()"
      ></button>
    }
    @if (a.includes('rate')) {
      <button
        rubyToggleButton
        rubyToolbarItem
        iconOnly
        [size]="size()"
        [icon]="icons.up"
        [attr.aria-label]="labels.goodAnswer"
        [selected]="owner.rating() === 'up'"
        (selectedChange)="owner.rate('up', $event)"
      ></button>
      <button
        rubyToggleButton
        rubyToolbarItem
        iconOnly
        [size]="size()"
        [icon]="icons.down"
        [attr.aria-label]="labels.badAnswer"
        [selected]="owner.rating() === 'down'"
        (selectedChange)="owner.rate('down', $event)"
      ></button>
    }
  `,
})
export class RubyMessageButtons {
  protected readonly labels = injectRubyLabels();
  protected readonly owner = inject(RubyMessageActions);
  /** Small under a mouse; a finger gets the next size, with a taller hit area (see styles). */
  protected readonly size = computed(() => (this.breakpoints.pointer() === 'coarse' ? 'md' : 'sm'));
  private readonly breakpoints = inject(RubyBreakpoints);
  protected readonly icons = {
    edit: rubyPencil,
    retry: rubyRefreshCw,
    up: rubyThumbsUp,
    down: rubyThumbsDown,
  };
}

/**
 * Copy, retry, edit and rate buttons for a message, with arrow-key focus. Pick the buttons with
 * `actions`; `text` is what Copy copies.
 *
 *   <ruby-message-actions [text]="answer" [(rating)]="rating" (retry)="ask()" />
 *   <ruby-message-actions look="quiet" [actions]="['copy', 'edit']" [text]="prompt" (edit)="…" />
 */
@Component({
  selector: 'ruby-message-actions',
  imports: [RubyToolbar, RubyMessageButtons],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-message-actions', '[attr.data-look]': 'look()' },
  template: `
    <ruby-toolbar
      [attr.aria-label]="labels.messageActions"
      [surface]="look() === 'tray' ? 'well' : 'none'"
      [tooltips]="look() === 'tray'"
    >
      <ruby-message-buttons />
    </ruby-toolbar>
  `,
  styles: `
    .ruby-message-actions {
      display: flex;
    }
    .ruby-message-actions[data-look='tray'] > .ruby-toolbar {
      gap: 2px;
    }
    .ruby-message-actions[data-look='quiet'] > .ruby-toolbar {
      gap: 0;
      padding: 0;
      margin-left: -6px;
    }
    .ruby-message[data-from='user'] > .ruby-message-actions[data-look='quiet'] > .ruby-toolbar {
      margin: 0 -6px 0 0;
    }
    @media (hover: hover) {
      .ruby-message[data-from='user'] > .ruby-message-actions[data-look='quiet'] > .ruby-toolbar {
        margin: 0;
      }
    }
  `,
})
export class RubyMessageActions {
  protected readonly labels = injectRubyLabels();
  readonly look = input<RubyMessageActionsLook>('tray');
  readonly actions = input<readonly RubyMessageAction[]>(['copy', 'retry', 'rate']);
  /** What Copy puts on the clipboard. */
  readonly text = input('');
  readonly rating = model<'up' | 'down' | null>(null);
  readonly retry = output<void>();
  readonly edit = output<void>();

  /** Selecting one thumb clears the other; unselecting clears the rating. */
  rate(value: 'up' | 'down', on: boolean): void {
    if (on) {
      this.rating.set(value);
    } else if (this.rating() === value) {
      this.rating.set(null);
    }
  }
}

export const RubyMessageImports = [RubyMessage, RubyMessageActions, RubyMessageButtons] as const;
