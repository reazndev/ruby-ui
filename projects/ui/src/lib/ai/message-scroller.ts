import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
  WritableSignal,
} from '@angular/core';
import { NgpThread, NgpThreadViewport } from 'ng-primitives/ai';
import { RuSlidingNumber } from '../effects/sliding-number';
import { RuInteractive } from '../foundations/interactions';
import { RuMotion } from '../foundations/motion/motion';
import { RuLayer, RuShape } from '../foundations/shape';
import { RuIcon, ruArrowDown } from '../icons';
import { RuScrollFade } from '../layout/scroll-fade';

/**
 * The floating "jump to latest" control of a scroller that follows new content. A round arrow
 * while the reader is only scrolled up; once new entries arrive below, it stretches into a pill
 * that counts them ("↓ 3 new"), the count rolling as more come in. Shared by `ru-thread` and
 * `ru-message-scroller`; not used on its own.
 */
@Component({
  selector: 'ru-scroll-jump',
  imports: [RuIcon, RuShape, RuLayer, RuInteractive, RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-scroll-jump-host' },
  template: `
    <button
      type="button"
      class="ru-scroll-jump ru-touch"
      ruShape
      ruInteractive
      [ruLayer]="2"
      [class.on]="away()"
      [attr.data-count]="count() ? '' : null"
      [attr.aria-hidden]="!away() || null"
      [attr.tabindex]="away() ? null : -1"
      [attr.aria-label]="count() ? count() + ' new, jump to latest' : 'Jump to latest'"
      (click)="jump.emit()"
    >
      <ru-icon [icon]="arrowDown" />
      <span class="ru-scroll-jump-label" aria-hidden="true">
        <ru-sliding-number [value]="shown()" [announce]="false" />&nbsp;{{ newLabel() }}
      </span>
    </button>
  `,
  styleUrl: './message-scroller.scss',
})
export class RuScrollJump {
  /** The reader is scrolled away from the bottom. */
  readonly away = input(false);
  /** Entries that arrived below since the reader scrolled away. */
  readonly count = input(0);
  readonly newLabel = input('new');
  readonly jump = output<void>();

  protected readonly arrowDown = ruArrowDown;
  /** Keeps the last count while the pill folds back into the round arrow. */
  protected readonly shown = signal(0);

  constructor() {
    effect(() => {
      const c = this.count();
      if (c > 0) this.shown.set(c);
    });
  }
}

/**
 * Counts entries added to `log` while the reader is away from the bottom, and resets once they are
 * back. Returns the count and a stop function.
 */
export function countArrivals(log: HTMLElement, away: () => boolean, selector?: string): { count: WritableSignal<number>; stop: () => void } {
  const count = signal(0);
  const observer = new MutationObserver((records) => {
    if (!away()) return;
    const added = records.flatMap((r) => [...r.addedNodes]).filter((n): n is Element => n instanceof Element && (!selector || n.matches(selector)));
    if (added.length) count.update((c) => c + added.length);
  });
  observer.observe(log, { childList: true });
  return { count, stop: () => observer.disconnect() };
}

/**
 * A scroller that follows new content: it sticks to the bottom while entries are added or an
 * entry grows (a streamed answer, a build log, an activity feed), lets go when the reader scrolls
 * up, and offers a floating control to jump back that counts what arrived meanwhile. Built on
 * ng-primitives thread (`ngpThreadViewport`). Give it a height.
 *
 *   <ru-message-scroller style="height: 320px" aria-label="Build log">
 *     @for (line of lines(); track line.id) { <div class="line">{{ line.text }}</div> }
 *   </ru-message-scroller>
 *
 * `ru-thread` already contains one; use this one for anything that isn't a chat.
 */
@Component({
  selector: 'ru-message-scroller',
  exportAs: 'ruMessageScroller',
  imports: [NgpThreadViewport, RuScrollFade, RuScrollJump],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpThread],
  host: { class: 'ru-message-scroller' },
  template: `
    <div
      #log
      class="ru-message-scroller-viewport"
      ngpThreadViewport
      #viewport="ngpThreadViewport"
      [ngpThreadViewportThreshold]="threshold()"
      [ngpThreadViewportInitialScrollPosition]="start()"
      ruScrollFade="y"
      [attr.role]="role()"
      [attr.aria-label]="label() || null"
      aria-live="off"
      tabindex="0"
    >
      <ng-content />
    </div>
    <ru-scroll-jump [away]="!viewport.isAtBottom()" [count]="arrived()" [newLabel]="newLabel()" (jump)="toLatest()" />
  `,
  styleUrl: './message-scroller.scss',
})
export class RuMessageScroller {
  /** How close to the bottom (px) still counts as at the bottom, so it keeps following (70). */
  readonly threshold = input(70, { transform: numberAttribute });
  /** Where it opens: at the newest entry (`end`, default) or the oldest. */
  readonly start = input<'start' | 'end'>('end');
  /** `log` (default) for chat and output; `feed` for a list of articles. */
  readonly role = input<'log' | 'feed' | 'region'>('log');
  readonly label = input<string>('', { alias: 'aria-label' });
  /** Word after the count on the jump pill: "3 new". */
  readonly newLabel = input('new');
  /** Count only entries matching this selector (direct children); empty counts every element. */
  readonly countSelector = input('');
  /** Count new entries at all (true). */
  readonly countNew = input(true, { transform: booleanAttribute });

  private readonly viewport = viewChild.required(NgpThreadViewport);
  private readonly log = viewChild.required<ElementRef<HTMLElement>>('log');
  private readonly thread = inject(NgpThread);
  private readonly motion = inject(RuMotion);
  private counter: ReturnType<typeof countArrivals> | null = null;
  private readonly ready = signal(false);
  protected readonly arrived = computed(() => (this.ready() && this.countNew() ? (this.counter?.count() ?? 0) : 0));

  constructor() {
    afterNextRender(() => {
      this.counter = countArrivals(this.log().nativeElement, () => !untracked(this.viewport().isAtBottom), untracked(this.countSelector) || undefined);
      this.ready.set(true);
    });
    // Back at the bottom: nothing is new any more.
    effect(() => {
      if (this.viewport().isAtBottom()) untracked(() => this.counter?.count.set(0));
    });
    inject(DestroyRef).onDestroy(() => this.counter?.stop());
  }

  /** Scrolls to the newest entry; the scroller then follows again. */
  toLatest(): void {
    const log = this.log().nativeElement;
    const hadFocus = this.isJumpFocused();
    this.thread.scrollToBottom(this.motion.instant() ? 'instant' : 'smooth');
    if (hadFocus) log.focus({ preventScroll: true });
  }

  /** Scrolls an entry into view, e.g. from a citation or a search hit. */
  scrollTo(entry: Element, block: ScrollLogicalPosition = 'start'): void {
    entry.scrollIntoView({ block, behavior: this.motion.instant() ? 'instant' : 'smooth' });
  }

  private isJumpFocused(): boolean {
    return !!document.activeElement?.closest('.ru-scroll-jump') && this.log().nativeElement.parentElement!.contains(document.activeElement);
  }
}
