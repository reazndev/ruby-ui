import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';

import { RubyContentSwap } from '../effects/content-swap';
import { scrollerOf } from '../foundations/dom';
import { lastModality, trackModality } from '../foundations/interactions/modality';
import { RubyMotion } from '../foundations/motion/motion';
import { RubyShape } from '../foundations/shape/shape';

interface TipText {
  label: string;
  keys: string;
}

/** The tip waits this long before it first opens, so a pointer passing over the bar does not pop it. Matches `rubyTooltip`. */
const SHOW_DELAY = 450;
/** After the tip hides, a new hot item within this window shows it at once. */
const GRACE = 300;
/** The space between the tip and its bar, as in toolbar-tip.scss. */
const GAP = 8;
/** The least space between the tip and the side of the viewport. */
const EDGE = 8;

@Component({
  selector: 'ruby-toolbar-tip',
  imports: [RubyContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RubyShape],
  host: {
    class: 'ruby-action-tip',
    'aria-hidden': 'true',
    '[class.on]': 'tipOn()',
    '[class.jump]': '!dir()',
    '[style.--position.px]': 'position()',
  },
  template: `
    @for (s of [session()]; track s) {
      <ruby-content-swap
        [key]="tip().label"
        [direction]="dir()"
        [axis]="axis()"
      >
        <span
          #body
          class="ruby-action-tip-body"
        >
          {{ tip().label }}
          @if (tip().keys) {
            <kbd
              ><span>{{ tip().keys }}</span></kbd
            >
          }
        </span>
      </ruby-content-swap>
    }
  `,
  styleUrl: './toolbar-tip.scss',
})
export class RubyToolbarTip {
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  private readonly body = viewChild<ElementRef<HTMLElement>>('body');
  /** The tip keeps its last text while it fades out. */
  protected readonly tip = signal<TipText>({ label: '', keys: '' });
  protected readonly tipOn = signal(false);
  protected readonly position = signal(0);
  protected readonly axis = signal<'x' | 'y'>('x');
  /** Travel direction of the tip: -1, 1, or 0 when it appears in place. */
  protected readonly dir = signal(0);
  /** Counts jumps (appearing, or a keyboard move). Each one mounts a fresh swap, so the label lands at once at full width instead of swapping from the last one. */
  protected readonly session = signal(0);
  /** The hot item while the tip waits to open. */
  private pending: HTMLElement | null = null;
  private openTimer?: ReturnType<typeof setTimeout>;
  private hiddenAt = -Infinity;
  /** The item the open tip names, watched because a toggle can rename itself while it is hot. */
  private shown: HTMLElement | null = null;
  private renames?: MutationObserver;

  constructor() {
    trackModality();
    afterRenderEffect({
      earlyRead: () => (this.tipOn() ? { shift: this.edgeShift(), below: this.below() } : null),
      write: (read) => {
        const place = read();
        // A tip that is fading out keeps its place.
        if (place) {
          this.host.style.setProperty('--shift', `${place.shift}px`);
          this.host.toggleAttribute('data-below', place.below);
        }
      },
    });
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.openTimer);
      this.watch(null);
    });
  }

  onHot(el: HTMLElement | null): void {
    if (!el || (el.getAttribute('aria-label') ?? '') === '') {
      this.cancelOpen();
      if (this.tipOn()) {
        this.hiddenAt = performance.now();
      }
      this.tipOn.set(false);
      this.watch(null);
      return;
    }
    const delay = this.motion.ms(SHOW_DELAY);
    const now =
      this.tipOn() ||
      delay === 0 ||
      lastModality() === 'keyboard' ||
      performance.now() - this.hiddenAt < GRACE;
    if (now) {
      this.cancelOpen();
      this.show(el);
      return;
    }
    this.pending = el;
    this.openTimer ??= setTimeout(() => {
      this.openTimer = undefined;
      if (this.pending) {
        this.show(this.pending);
      }
    }, delay);
  }

  private cancelOpen(): void {
    clearTimeout(this.openTimer);
    this.openTimer = undefined;
    this.pending = null;
  }

  /** The part of the screen the bar's scroller leaves visible. The tip has to fit in it. */
  private visible(bar: HTMLElement): { left: number; right: number; top: number; bottom: number } {
    const view = this.host.ownerDocument.documentElement;
    const scroller = scrollerOf(bar).getBoundingClientRect();
    return {
      left: Math.max(EDGE, scroller.left),
      right: Math.min(view.clientWidth - EDGE, scroller.right),
      top: Math.max(0, scroller.top),
      bottom: Math.min(view.clientHeight, scroller.bottom),
    };
  }

  /** How far a row's tip moves off its item's centre to stay in sight. */
  private edgeShift(): number {
    this.tip();
    const position = this.position();
    const bar = this.host.parentElement;
    const width = this.body()?.nativeElement.offsetWidth ?? 0;
    if (this.axis() === 'y' || !bar) {
      return 0;
    }
    const left = bar.getBoundingClientRect().left + bar.clientLeft + position - width / 2;
    const visible = this.visible(bar);
    return Math.max(visible.left, Math.min(left, visible.right - width)) - left;
  }

  /** Whether a row's tip opens below: the bar's scroller or the window would cut it off above. */
  private below(): boolean {
    this.position();
    const bar = this.host.parentElement;
    if (this.axis() === 'y' || !bar) {
      return false;
    }
    const visible = this.visible(bar);
    const { top, bottom } = bar.getBoundingClientRect();
    const need = this.host.offsetHeight + GAP;
    return top - visible.top < need && visible.bottom - bottom >= need;
  }

  private watch(el: HTMLElement | null): void {
    if (el === this.shown) {
      return;
    }
    this.renames?.disconnect();
    this.shown = el;
    if (el) {
      this.renames ??= new MutationObserver(() => this.onHot(this.shown));
      this.renames.observe(el, { attributeFilter: ['aria-label', 'aria-keyshortcuts'] });
    }
  }

  private show(el: HTMLElement): void {
    this.watch(el);
    const label = el.getAttribute('aria-label') ?? '';
    const vertical = this.host.parentElement?.dataset['orientation'] === 'vertical';
    const position = vertical
      ? el.offsetTop + el.offsetHeight / 2
      : el.offsetLeft + el.offsetWidth / 2;
    // A held arrow key must never trail a slide (motion rule 4), so keyboard moves jump like an appearance.
    const slides = this.tipOn() && lastModality() !== 'keyboard';
    this.axis.set(vertical ? 'y' : 'x');
    // The swap blurs the travelling label, so the bubble gets no blur of its own.
    this.dir.set(slides ? Math.sign(position - this.position()) : 0);
    if (!slides) {
      this.session.update((s) => s + 1);
    }
    this.position.set(position);
    this.tip.set({ label, keys: el.getAttribute('aria-keyshortcuts') ?? '' });
    this.tipOn.set(true);
  }
}
