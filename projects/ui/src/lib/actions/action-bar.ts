import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, ViewEncapsulation, inject, signal } from '@angular/core';
import { NgpToolbar } from 'ng-primitives/toolbar';
import { lastModality, trackModality } from '../foundations/interactions';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { motionBlur } from '../foundations/motion/effects';
import { RubyShape } from '../foundations/shape';
import { RubyContentSwap } from '../effects';
import { RUBY_BAR_FOCUS_RING, injectBarHotItem } from './toolbar';

interface TipText {
  label: string;
  keys: string;
}

const center = (el: HTMLElement) => el.offsetLeft + el.offsetWidth / 2;

/** The tip waits this long before it first opens, so a pointer passing over the bar does not pop it. Matches `rubyTooltip`. */
const SHOW_DELAY = 450;
/** After the tip hides, a new hot item within this window shows it at once. */
const GRACE = 300;

/**
 * A −1 tray of actions with arrow-key focus and one tooltip that slides to the hot item and swaps
 * its label in the direction of travel. Items are any controls marked `rubyToolbarItem`; the label comes from `aria-label` and the key
 * hint from `aria-keyshortcuts`, so the accessible name and the tooltip never drift apart.
 *
 *   <ruby-action-bar aria-label="Message">
 *     <button rubyButton rubyToolbarItem [icon]="rubyUndo2">Reply</button>
 *     <button rubyIconButton rubyToolbarItem [icon]="rubyArchive" aria-label="Archive" aria-keyshortcuts="E"></button>
 *   </ruby-action-bar>
 */
@Component({
  selector: 'ruby-action-bar',
  imports: [RubyShape, RubyContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpToolbar, RubyShape],
  providers: [RUBY_BAR_FOCUS_RING],
  host: {
    class: 'ruby-toolbar ruby-action-bar',
    'data-surface': 'well',
    'data-layer': '-1',
  },
  template: `
    <ng-content />
    <span class="ruby-action-tip" rubyShape aria-hidden="true" [class.on]="tipOn()" [class.jump]="!dir()" [style.--x.px]="x()">
      <ruby-content-swap [key]="tip().label" [direction]="dir()">
        <span class="ruby-action-tip-body">
          {{ tip().label }}
          @if (tip().keys) {
            <kbd>{{ tip().keys }}</kbd>
          }
        </span>
      </ruby-content-swap>
    </span>
  `,
  styleUrls: ['./button.scss', './toolbar.scss', './action-bar.scss'],
})
export class RubyActionBar {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  /** The tip keeps its last text while it fades out. */
  protected readonly tip = signal<TipText>({ label: '', keys: '' });
  protected readonly tipOn = signal(false);
  protected readonly x = signal(0);
  /** Travel direction of the tip: -1, 1, or 0 when it appears in place. */
  protected readonly dir = signal(0);
  /** The hot item while the tip waits to open. */
  private pending: HTMLElement | null = null;
  private openTimer?: ReturnType<typeof setTimeout>;
  private hiddenAt = -Infinity;

  constructor() {
    trackModality();
    injectBarHotItem((el) => this.onHot(el));
    inject(DestroyRef).onDestroy(() => clearTimeout(this.openTimer));
  }

  private onHot(el: HTMLElement | null): void {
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
    const x = center(el);
    const sliding = this.tipOn();
    this.dir.set(sliding ? Math.sign(x - this.x()) : 0);
    if (sliding) {
      const tip = this.host.querySelector<HTMLElement>('.ruby-action-tip');
      if (tip) motionBlur(tip, this.motion.ms(RUBY_DURATION.move), Math.min(1.8, Math.abs(x - this.x()) / 40));
    }
    this.x.set(x);
    this.tip.set({ label, keys: el.getAttribute('aria-keyshortcuts') ?? '' });
    this.tipOn.set(true);
  }
}
