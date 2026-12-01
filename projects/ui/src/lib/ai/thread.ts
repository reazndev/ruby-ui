import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NgpThread, NgpThreadViewport } from 'ng-primitives/ai';
import { RuMotion } from '../foundations/motion/motion';
import { RuScrollFade } from '../layout/scroll-fade';
import { RuScrollJump, countArrivals } from './message-scroller';

/**
 * A chat: a scrolling list of messages that sticks to the bottom while an answer streams, and a
 * footer slot for the composer. Built on ng-primitives thread: scrolling up lets go of the bottom,
 * and a floating round arrow brings the reader back; messages that arrive meanwhile stretch it
 * into a pill that counts them ("↓ 2 new"). Messages (`ru-message`) go straight inside;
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
  imports: [NgpThreadViewport, RuScrollFade, RuScrollJump],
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
      <ru-scroll-jump [away]="!viewport.isAtBottom()" [count]="arrived()" [newLabel]="newLabel()" (jump)="toLatest()" />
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
    /* Focus lands here after the jump button hides itself; the log needs no ring. */
    .ru-thread-viewport:focus { outline: none; }
  `,
})
export class RuThread {
  /** Word after the count on the jump pill: "2 new". */
  readonly newLabel = input('new');

  private readonly thread = inject(NgpThread);
  private readonly motion = inject(RuMotion);
  private readonly log = viewChild.required<ElementRef<HTMLElement>>('log');
  private readonly viewport = viewChild.required(NgpThreadViewport);
  private counter: ReturnType<typeof countArrivals> | null = null;
  private readonly ready = signal(false);
  /** Messages that arrived below while the reader was scrolled up. */
  protected readonly arrived = computed(() => (this.ready() ? (this.counter?.count() ?? 0) : 0));

  constructor() {
    afterNextRender(() => {
      this.counter = countArrivals(this.log().nativeElement, () => !untracked(this.viewport().isAtBottom), 'ru-message');
      this.ready.set(true);
    });
    effect(() => {
      if (this.viewport().isAtBottom()) untracked(() => this.counter?.count.set(0));
    });
    inject(DestroyRef).onDestroy(() => this.counter?.stop());
  }

  /** Scrolls to the newest message; the thread then follows the stream again. */
  toLatest(): void {
    const log = this.log().nativeElement;
    // The button hides once at the bottom; focus on it moves to the log instead of the page.
    const hadFocus = !!document.activeElement?.closest('.ru-scroll-jump') && log.parentElement!.contains(document.activeElement);
    this.thread.scrollToBottom(this.motion.instant() ? 'instant' : 'smooth');
    if (hadFocus) log.focus({ preventScroll: true });
  }
}
