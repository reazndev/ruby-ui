import { ChangeDetectionStrategy, Component, ElementRef, ViewEncapsulation, afterNextRender, inject, viewChild } from '@angular/core';
import { NgpThread, NgpThreadViewport } from 'ng-primitives/ai';
import { RuMotion } from '../foundations/motion/motion';
import { RuInteractive } from '../foundations/interactions';
import { RuLayer, RuShape } from '../foundations/shape';
import { RuScrollFade } from '../layout/scroll-fade';
import { RuIcon, ruArrowDown } from '../icons';

/**
 * A chat: a scrolling list of messages that sticks to the bottom while an answer streams, and a
 * footer slot for the composer. Built on ng-primitives thread: scrolling up lets go of the bottom,
 * and a floating round arrow brings the reader back. Messages (`ru-message`) go straight inside;
 * anything marked `ruThreadFooter` (usually `ru-prompt-composer`) sits below the list. Give the
 * thread a height.
 *
 *   <ru-thread>
 *     @for (m of messages(); track m.id) { <ru-message [from]="m.from">…</ru-message> }
 *     <ru-prompt-composer ruThreadFooter (send)="ask($event)" />
 *   </ru-thread>
 */
@Component({
  selector: 'ru-thread',
  exportAs: 'ruThread',
  imports: [NgpThreadViewport, RuIcon, RuShape, RuLayer, RuInteractive, RuScrollFade],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpThread],
  host: { class: 'ru-thread' },
  template: `
    <div class="ru-thread-stage">
      <div
        #log
        class="ru-thread-viewport"
        ngpThreadViewport
        #viewport="ngpThreadViewport"
        ruScrollFade="y"
        role="log"
        aria-live="off"
        tabindex="-1"
      >
        <ng-content />
      </div>
      <button
        type="button"
        class="ru-thread-jump ru-touch"
        ruShape
        ruInteractive
        [ruLayer]="1"
        [class.on]="!viewport.isAtBottom()"
        [attr.aria-hidden]="viewport.isAtBottom() || null"
        [attr.tabindex]="viewport.isAtBottom() ? -1 : null"
        aria-label="Jump to latest"
        (click)="toLatest()"
      >
        <ru-icon [icon]="arrowDown" />
      </button>
    </div>
    <ng-content select="[ruThreadFooter]" />
  `,
  styles: `
    .ru-thread {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-height: 0;
    }
    .ru-thread-stage {
      position: relative;
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .ru-thread-viewport {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding: 12px 4px 16px;
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-width: thin;
      scrollbar-color: var(--row-line) transparent;
    }
    .ru-thread-jump {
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
    .ru-thread-viewport:focus { outline: none; }
    .ru-thread-jump > ru-icon { font-size: 16px; }
    .ru-thread-jump:not(.on) {
      opacity: 0;
      scale: 0.9;
      translate: -50% 10px;
      visibility: hidden;
      pointer-events: none;
      transition-duration: var(--t-hover), var(--t-hover), var(--t-hover), 0s;
      transition-delay: 0s, 0s, 0s, var(--t-hover);
    }
    .ru-thread-jump[data-focus-visible] { --s-focus: 1; }
  `,
})
export class RuThread {
  protected readonly arrowDown = ruArrowDown;
  private readonly thread = inject(NgpThread);
  private readonly motion = inject(RuMotion);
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
    const hadFocus = log.parentElement?.querySelector('.ru-thread-jump') === document.activeElement;
    this.thread.scrollToBottom(this.motion.instant() ? 'instant' : 'smooth');
    if (hadFocus) log.focus({ preventScroll: true });
  }
}
