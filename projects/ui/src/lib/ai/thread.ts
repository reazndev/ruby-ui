import { ChangeDetectionStrategy, Component, ViewEncapsulation, inject, input } from '@angular/core';
import { NgpThread, NgpThreadViewport } from 'ng-primitives/ai';
import { RuMotion } from '../foundations/motion/motion';
import { RuInteractive } from '../foundations/interactions';
import { RuLayer, RuShape } from '../foundations/shape';
import { RuScrollFade } from '../data/scroll-fade';
import { RuIcon, ruArrowDown } from '../icons';

/**
 * The "jump to latest" control shown while the reader is scrolled up:
 * - `round`: a floating round arrow button.
 * - `pill`: a floating pill with an arrow and "Latest".
 */
export type RuThreadJump = 'round' | 'pill';

/**
 * A chat: a scrolling list of messages that sticks to the bottom while an answer streams, and a
 * footer slot for the composer. Built on ng-primitives thread: scrolling up lets go of the bottom,
 * and a floating control brings the reader back. Messages (`ru-message`) go straight inside;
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
      <div class="ru-thread-viewport" ngpThreadViewport #viewport="ngpThreadViewport" ruScrollFade="y" role="log" aria-live="off">
        <ng-content />
      </div>
      <button
        type="button"
        class="ru-thread-jump"
        ruShape
        ruInteractive
        [ruLayer]="2"
        [attr.data-look]="jump()"
        [class.on]="!viewport.isAtBottom()"
        [attr.aria-hidden]="viewport.isAtBottom() || null"
        [attr.tabindex]="viewport.isAtBottom() ? -1 : null"
        aria-label="Jump to latest"
        (click)="toLatest()"
      >
        <ru-icon [icon]="arrowDown" />
        @if (jump() === 'pill') {
          <span>Latest</span>
        }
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
      --fade: 28px;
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
      gap: 6px;
      height: 34px;
      min-width: 34px;
      padding: 0;
      border: 0;
      border-radius: var(--r);
      background: none;
      color: var(--fg);
      font: var(--weight) 13px/1 var(--font);
      cursor: pointer;
      translate: -50% 0;
      transition:
        opacity var(--t-enter) var(--ease-out),
        scale var(--t-enter) var(--ease-spring),
        translate var(--t-enter) var(--ease-spring),
        visibility 0s linear 0s;
    }
    .ru-thread-jump[data-look='pill'] { padding: 0 14px 0 11px; }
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
  readonly jump = input<RuThreadJump>('round');

  protected readonly arrowDown = ruArrowDown;
  private readonly thread = inject(NgpThread);
  private readonly motion = inject(RuMotion);

  /** Scrolls to the newest message; the thread then follows the stream again. */
  toLatest(): void {
    this.thread.scrollToBottom(this.motion.instant() ? 'instant' : 'smooth');
  }
}
