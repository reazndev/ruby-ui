import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ViewEncapsulation,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { NgpButton } from 'ng-primitives/button';
import { RubyMotion } from '../foundations/motion/motion';
import { RubyShape } from '../foundations/shape';
import { RubyIcon, RubyIconData } from '../icons';
import { RubyButtonSize } from './button';

/** How long the confirm step waits for the second press at Instant speed. */
const CONFIRM_WINDOW_MS = 3000;

/**
 * A destructive button whose fill sweeps left to right while held and fires `confirm` on release once full. Releasing
 * early drains the fill. Space and Enter hold it from the keyboard. At Instant speed there is no
 * fill to watch, so the first press arms a confirm step and the second press fires.
 *
 *   <button rubyHoldButton [icon]="rubyTrash2" (confirm)="delete()">Delete</button>
 */
@Component({
  selector: 'button[rubyHoldButton]',
  exportAs: 'rubyHoldButton',
  imports: [RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpButton, inputs: ['disabled'] }, RubyShape],
  host: {
    class: 'ruby-btn ruby-interactive ruby-hold',
    type: 'button',
    'data-layer': '1',
    'data-paint': 'danger',
    'data-variant': 'danger',
    '[attr.data-size]': 'size()',
    '[attr.data-holding]': 'holding() ? "" : null',
    '[attr.data-full]': 'full() ? "" : null',
    '[attr.data-arming]': 'arming() ? "" : null',
    '[style.--hold-ms]': 'motion.ms(duration())',
    '(pointerdown)': 'start($event)',
    '(pointerup)': 'release()',
    '(pointerleave)': 'cancel()',
    '(pointercancel)': 'cancel()',
    '(keydown)': 'key($event, true)',
    '(keyup)': 'key($event, false)',
    '(click)': 'click()',
    '(blur)': 'cancel(); arming.set(false)',
  },
  template: `
    <span class="ruby-hold-fill" aria-hidden="true"></span>
    <span class="ruby-btn-body">
      @if (icon(); as i) {
        <ruby-icon [icon]="i" />
      }
      <span class="ruby-hold-label">
        <span class="ruby-hold-idle"><ng-content /></span>
        <span class="ruby-hold-confirm">{{ confirmLabel() }}</span>
      </span>
    </span>
  `,
  styleUrls: ['./button.scss', './hold-button.scss'],
})
export class RubyHoldButton {
  /** Hold time at speed ×1, in ms; scales with the motion speed. */
  readonly duration = input(1200);
  readonly icon = input<RubyIconData | null>(null);
  readonly size = input<RubyButtonSize>('md');
  /** Label of the confirm step at Instant speed. */
  readonly confirmLabel = input('Confirm');
  readonly confirm = output<void>();

  protected readonly motion = inject(RubyMotion);
  private readonly ngp = inject(NgpButton);
  protected readonly holding = signal(false);
  protected readonly full = signal(false);
  protected readonly arming = signal(false);
  private timer?: ReturnType<typeof setTimeout>;
  private armTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.timer);
      clearTimeout(this.armTimer);
    });
  }

  protected start(e?: PointerEvent): void {
    if (this.ngp.disabled() === true || this.motion.instant() || (e && e.button !== 0)) return;
    this.holding.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.full.set(true), this.motion.ms(this.duration()));
  }

  protected release(): void {
    if (this.full()) this.confirm.emit();
    this.cancel();
  }

  protected cancel(): void {
    clearTimeout(this.timer);
    this.holding.set(false);
    this.full.set(false);
  }

  protected key(e: KeyboardEvent, down: boolean): void {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    if (this.ngp.disabled() === true || this.motion.instant()) return;
    e.preventDefault();
    if (down && !e.repeat) this.start();
    if (!down) this.release();
  }

  /** The Instant fallback: first press arms, second press fires. */
  protected click(): void {
    if (this.ngp.disabled() === true || !this.motion.instant()) return;
    clearTimeout(this.armTimer);
    if (this.arming()) {
      this.arming.set(false);
      this.confirm.emit();
      return;
    }
    this.arming.set(true);
    this.armTimer = setTimeout(() => this.arming.set(false), CONFIRM_WINDOW_MS);
  }
}
