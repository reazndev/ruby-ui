import {
  afterEveryRender,
  afterNextRender,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  type ElementRef,
  inject,
  output,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { NgpThread, NgpThreadViewport } from 'ng-primitives/ai';

import { listen } from '../foundations/dom';
import { RubyInteractive } from '../foundations/interactions/interactive';
import { RubyMotion } from '../foundations/motion/motion';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { rubyArrowDown, RubyIcon } from '../icons';
import { RubyScrollFade } from '../layout/scroll-fade';
import { injectRubyLabels } from '../services/labels';

/** How close to the top, in pixels, counts as the start; the same reach the primitive gives the bottom. */
const START_THRESHOLD = 70;
/** How close to the bottom, in pixels, counts as the newest message. */
const END_THRESHOLD = 70;
/** The most that rounding can leave below a list scrolled all the way down. */
const ROUNDING = 1;
const SCROLL_UP_KEYS = new Set(['ArrowUp', 'PageUp', 'Home']);
const scrollsUp = (e: KeyboardEvent) => SCROLL_UP_KEYS.has(e.key) || (e.key === ' ' && e.shiftKey);

/**
 * A chat: a scrolling list of messages that sticks to the bottom while an answer streams, and a
 * footer slot for the composer. Built on ng-primitives thread: scrolling up lets go of the bottom,
 * and a floating round arrow brings the reader back. Messages (`ruby-message`) go straight inside;
 * anything marked `rubyThreadFooter` (usually `ruby-prompt-composer`) sits below the list. Give the
 * thread a height.
 *
 * Older messages load on demand: `(reachedStart)` fires when the reader scrolls to the top, and
 * messages the app then puts before the first one keep the reader's place (ng-primitives
 * compensates the scroll) and do not animate in. Anything else inside, such as an unread line
 * between two messages, scrolls with them.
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
        [ngpThreadViewportThreshold]="released() ? rounding : endThreshold"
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
  private readonly changes = inject(ChangeDetectorRef);
  protected readonly endThreshold = END_THRESHOLD;
  protected readonly rounding = ROUNDING;
  /**
   * The reader scrolled up, even by a little, so new words must not pull the list back down. It
   * lasts until they scroll down to the bottom again.
   */
  protected readonly released = signal(false);
  /** The reader is scrolling. Anything else that moves the list is the thread, or content that shrank. */
  private reading = false;
  /** The height the list had when it set off for the newest message, or null when it is not on its way. */
  private heading: number | null = null;
  /** False during the first render: messages already there when the thread opens do not animate in. */
  rendered = false;
  /**
   * The reader scrolled to the top of the list: load older messages and put them first. Fires
   * once each time the top is reached, so it fires again after the new messages push it away.
   */
  readonly reachedStart = output<void>();

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.rendered = true;
      const log = this.log().nativeElement;
      let atStart = log.scrollTop <= START_THRESHOLD;
      listen(
        log,
        'scroll',
        () => {
          const near = log.scrollTop <= START_THRESHOLD;
          if (near && !atStart) {
            this.reachedStart.emit();
          }
          atStart = near;
        },
        { destroyRef, passive: true },
      );
      this.followReader(log, destroyRef);
    });
    // A message added on the way down moves the bottom, so the scroll carries on to the new one.
    afterEveryRender({
      read: () => {
        if (this.heading !== null && this.log().nativeElement.scrollHeight !== this.heading) {
          this.head();
        }
      },
    });
  }

  private followReader(log: HTMLElement, destroyRef: DestroyRef): void {
    const options = { destroyRef, passive: true };
    let scrolling = false;
    const read = (started: boolean) => {
      // At the top there is nowhere to scroll up to, so no `scrollend` would follow.
      if (started && log.scrollTop > 0) {
        this.reading = true;
        this.heading = null;
      }
    };
    listen<WheelEvent>(log, 'wheel', (e) => read(e.deltaY < 0), options);
    listen(log, 'touchmove', () => read(true), options);
    listen<KeyboardEvent>(log, 'keydown', (e) => read(scrollsUp(e)), options);
    // A press on the scrollbar lands on the list itself, and so does one between two messages.
    listen(log, 'pointerdown', (e) => read(e.target === log), options);
    listen(
      log,
      'scrollend',
      () => {
        scrolling = false;
        this.reading = false;
      },
      options,
    );
    // A press or a swipe that scrolled nothing is over once it lifts. Momentum goes on to `scrollend`.
    const lifted = () => {
      if (!scrolling) {
        this.reading = false;
      }
    };
    ['pointerup', 'touchend', 'touchcancel'].forEach((type) =>
      listen(log.ownerDocument, type, lifted, options),
    );
    let last = log.scrollTop;
    listen(
      log,
      'scroll',
      () => {
        scrolling = true;
        const top = log.scrollTop;
        const below = log.scrollHeight - top - log.clientHeight;
        if (below <= END_THRESHOLD) {
          this.heading = null;
        }
        if (this.reading && top < last && below > ROUNDING) {
          this.release(true);
        } else if (below <= ROUNDING || (top > last && below <= END_THRESHOLD)) {
          this.release(false);
        }
        last = top;
      },
      options,
    );
  }

  /** Lands at once: the next word may arrive before the coming render would pass the threshold on. */
  private release(released: boolean): void {
    if (this.released() !== released) {
      this.released.set(released);
      this.changes.detectChanges();
    }
  }

  private head(): void {
    const { scrollHeight, scrollTop, clientHeight } = this.log().nativeElement;
    this.heading = scrollHeight - scrollTop - clientHeight > END_THRESHOLD ? scrollHeight : null;
    this.thread.scrollToBottom(this.motion.instant() ? 'instant' : 'smooth');
  }

  /** Scrolls to the newest message; the thread then follows the stream again. */
  toLatest(): void {
    const log = this.log().nativeElement;
    // The button hides once at the bottom; focus on it moves to the log instead of the page.
    const hadFocus =
      log.parentElement?.querySelector('.ruby-thread-jump') === document.activeElement;
    this.reading = false;
    this.release(false);
    this.head();
    if (hadFocus) {
      log.focus({ preventScroll: true });
    }
  }
}
