import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  inject,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { NgpThread, NgpThreadViewport } from 'ng-primitives/ai';

import { RubyInteractive } from '../foundations/interactions/interactive';
import { RubyMotion } from '../foundations/motion/motion';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { rubyArrowDown, RubyIcon } from '../icons';
import { RubyScrollFade } from '../layout/scroll-fade';
import { injectRubyLabels } from '../services/labels';

/**
 * A chat: a scrolling list of messages that sticks to the bottom while an answer streams, and a
 * footer slot for the composer. Built on ng-primitives thread: scrolling up lets go of the bottom,
 * and a floating round arrow brings the reader back. Messages (`ruby-message`) go straight inside;
 * anything marked `rubyThreadFooter` (usually `ruby-prompt-composer`) sits below the list. Give the
 * thread a height.
 *
 *   <ruby-thread>
 *     @for (m of messages(); track m.id) { <ruby-message [from]="m.from">…</ruby-message> }
 *     <ruby-prompt-composer rubyThreadFooter (send)="ask($event)" />
 *   </ruby-thread>
 */
@Component({
  selector: 'ruby-thread',
  exportAs: 'rubyThread',
  imports: [NgpThreadViewport, RubyIcon, RubyShape, RubyLayer, RubyInteractive, RubyScrollFade],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpThread],
  host: { class: 'ruby-thread' },
  template: `
    <div class="ruby-thread-stage">
      <div
        #log
        class="ruby-thread-viewport"
        ngpThreadViewport
        #viewport="ngpThreadViewport"
        rubyScrollFade="y"
        role="log"
        aria-live="off"
        tabindex="-1"
      >
        <ng-content />
      </div>
      <button
        type="button"
        class="ruby-thread-jump ruby-touch"
        rubyShape
        rubyInteractive
        [rubyLayer]="1"
        [class.on]="!viewport.isAtBottom()"
        [attr.aria-hidden]="viewport.isAtBottom() || null"
        [attr.tabindex]="viewport.isAtBottom() ? -1 : null"
        [attr.aria-label]="labels.jumpToLatest"
        (click)="toLatest()"
      >
        <ruby-icon [icon]="arrowDown" />
      </button>
    </div>
    <ng-content select="[rubyThreadFooter]" />
  `,
  styles: `
    /* Public knobs (docs/restyling.md): --ruby-thread-gap, -padding. Each is only read, with
       today's value as the fallback. */
    .ruby-thread {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-height: 0;
    }
    .ruby-thread-stage {
      position: relative;
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .ruby-thread-viewport {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      gap: var(--ruby-thread-gap, 14px);
      padding: var(--ruby-thread-padding, 12px 4px 16px);
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-width: thin;
      scrollbar-color: var(--row-line) transparent;
    }
    .ruby-thread-jump {
      position: absolute;
      left: 50%;
      bottom: 12px;
      z-index: var(--z-raised);
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      padding: 0;
      border: 0;
      border-radius: var(--r);
      background: none;
      color: var(--fg);
      cursor: pointer;
      translate: -50% 0;
      transition:
        opacity var(--t-enter) var(--ease-out),
        scale var(--t-enter) var(--ease-spring),
        translate var(--t-enter) var(--ease-spring),
        visibility 0s linear 0s;
    }
    /* Focus lands here after the jump button hides itself; the log needs no ring. */
    .ruby-thread-viewport:focus {
      outline: none;
    }
    .ruby-thread-jump > ruby-icon {
      font-size: 16px;
    }
    .ruby-thread-jump:not(.on) {
      opacity: 0;
      scale: 0.9;
      translate: -50% 10px;
      visibility: hidden;
      pointer-events: none;
      transition-duration: var(--t-hover), var(--t-hover), var(--t-hover), 0s;
      transition-delay: 0s, 0s, 0s, var(--t-hover);
    }
    .ruby-thread-jump[data-focus-visible] {
      --s-focus: 1;
    }
  `,
})
export class RubyThread {
  protected readonly labels = injectRubyLabels();
  protected readonly arrowDown = rubyArrowDown;
  private readonly thread = inject(NgpThread);
  private readonly motion = inject(RubyMotion);
  private readonly log = viewChild.required<ElementRef<HTMLElement>>('log');
  /** False during the first render: messages already there when the thread opens do not animate in. */
  rendered = false;

  constructor() {
    afterNextRender(() => (this.rendered = true));
  }

  /** Scrolls to the newest message; the thread then follows the stream again. */
  toLatest(): void {
    const log = this.log().nativeElement;
    // The button hides once at the bottom; focus on it moves to the log instead of the page.
    const hadFocus =
      log.parentElement?.querySelector('.ruby-thread-jump') === document.activeElement;
    this.thread.scrollToBottom(this.motion.instant() ? 'instant' : 'smooth');
    if (hadFocus) {
      log.focus({ preventScroll: true });
    }
  }
}
