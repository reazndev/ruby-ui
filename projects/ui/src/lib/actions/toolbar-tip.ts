import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, ViewEncapsulation, inject, signal } from '@angular/core';
import { lastModality, trackModality } from '../foundations/interactions';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { motionBlur } from '../foundations/motion/effects';
import { RubyShape } from '../foundations/shape';
import { RubyContentSwap } from '../effects/content-swap';

interface TipText {
  label: string;
  keys: string;
}

/** The tip waits this long before it first opens, so a pointer passing over the bar does not pop it. Matches `rubyTooltip`. */
const SHOW_DELAY = 450;
/** After the tip hides, a new hot item within this window shows it at once. */
const GRACE = 300;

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
    <ruby-content-swap [key]="tip().label" [direction]="dir()" [axis]="axis()">
      <span class="ruby-action-tip-body">
        {{ tip().label }}
        @if (tip().keys) {
          <kbd>{{ tip().keys }}</kbd>
        }
      </span>
    </ruby-content-swap>
  `,
  styleUrl: './toolbar-tip.scss',
})
export class RubyToolbarTip {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  /** The tip keeps its last text while it fades out. */
  protected readonly tip = signal<TipText>({ label: '', keys: '' });
  protected readonly tipOn = signal(false);
  protected readonly position = signal(0);
  protected readonly axis = signal<'x' | 'y'>('x');
  /** Travel direction of the tip: -1, 1, or 0 when it appears in place. */
  protected readonly dir = signal(0);
  /** The hot item while the tip waits to open. */
  private pending: HTMLElement | null = null;
  private openTimer?: ReturnType<typeof setTimeout>;
  private hiddenAt = -Infinity;

  constructor() {
    trackModality();
    inject(DestroyRef).onDestroy(() => clearTimeout(this.openTimer));
  }

  onHot(el: HTMLElement | null): void {
    if (!el || !el.getAttribute('aria-label')) {
      this.cancelOpen();
      if (this.tipOn()) this.hiddenAt = performance.now();
      this.tipOn.set(false);
      return;
    }
    const delay = this.motion.ms(SHOW_DELAY);
    const now = this.tipOn() || !delay || lastModality() === 'keyboard' || performance.now() - this.hiddenAt < GRACE;
    if (now) {
      this.cancelOpen();
      this.show(el);
      return;
    }
    this.pending = el;
    this.openTimer ??= setTimeout(() => {
      this.openTimer = undefined;
      if (this.pending) this.show(this.pending);
    }, delay);
  }

  private cancelOpen(): void {
    clearTimeout(this.openTimer);
    this.openTimer = undefined;
    this.pending = null;
  }

  private show(el: HTMLElement): void {
    const label = el.getAttribute('aria-label') ?? '';
    const vertical = this.host.parentElement?.dataset['orientation'] === 'vertical';
    const position = vertical ? el.offsetTop + el.offsetHeight / 2 : el.offsetLeft + el.offsetWidth / 2;
    const delta = this.tipOn() ? position - this.position() : 0;
    this.axis.set(vertical ? 'y' : 'x');
    this.dir.set(Math.sign(delta));
    if (delta) {
      motionBlur(this.host, this.motion.ms(RUBY_DURATION.move), Math.min(1.8, Math.abs(delta) / 40), this.axis());
    }
    this.position.set(position);
    this.tip.set({ label, keys: el.getAttribute('aria-keyshortcuts') ?? '' });
    this.tipOn.set(true);
  }
}
