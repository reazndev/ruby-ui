import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  output,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { NgpButton } from 'ng-primitives/button';

import { LEADING_ICON_HOST, RubyButtonBody, RubyButtonSurface } from './button-surface';
import { injectRubyDefaults } from '../foundations/config/defaults';
import { RubyMotion } from '../foundations/motion/motion';
import { RubyShape } from '../foundations/shape/shape';
import { type RubyIconData } from '../icons';
import { injectLabelOr } from '../services/labels';

/** How long the confirm step waits for the second press at Instant speed. */
const CONFIRM_WINDOW_MS = 3000;

/** Hold time at speed ×1 when none is set, or when the one set is not a finite number. */
const HOLD_MS = 1200;

/** Angular skips an input's transform for the initial value, so the default runs through it here. */
const holdMs = (value: number) => (Number.isFinite(value) ? Math.max(300, value) : HOLD_MS);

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
  imports: [RubyButtonBody],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpButton, inputs: ['disabled'] }, RubyShape],
  host: {
    ...LEADING_ICON_HOST,
    class: 'ruby-hold',
    type: 'button',
    'data-shape-progress': '',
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
    '(click)': 'click($event)',
    '(blur)': 'cancel(); arming.set(false)',
  },
  template: `
    <span
      rubyButtonBody
      [icon]="icon()"
    >
      <span class="ruby-hold-label">
        <span class="ruby-hold-idle ruby-btn-label"><ng-content /></span>
        @if (motion.instant() || arming()) {
          <span class="ruby-hold-confirm ruby-btn-label">{{ confirmLabel() }}</span>
        }
      </span>
    </span>
  `,
  styleUrl: './hold-button.scss',
})
export class RubyHoldButton extends RubyButtonSurface {
  /** Hold time at speed ×1, in ms; scales with the motion speed. */
  readonly duration = input(holdMs(injectRubyDefaults('holdButton').duration ?? HOLD_MS), {
    transform: holdMs,
  });
  readonly icon = input<RubyIconData | null>(null);
  /** Label of the confirm step at Instant speed. */
  readonly confirmLabelOverride = input<string>(undefined, { alias: 'confirmLabel' });
  readonly confirmLabel = injectLabelOr(this.confirmLabelOverride, 'holdConfirm');
  readonly confirm = output<void>();

  protected readonly motion = inject(RubyMotion);
  protected readonly ngp = inject(NgpButton);
  protected readonly holding = signal(false);
  protected readonly full = signal(false);
  protected readonly arming = signal(false);
  private timer?: ReturnType<typeof setTimeout>;
  private armTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    super();
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.timer);
      clearTimeout(this.armTimer);
    });
  }
  protected readonly faceVariant = () => 'danger' as const;

  protected start(e?: PointerEvent): void {
    if (this.ngp.disabled() === true || this.motion.instant() || (e && e.button !== 0)) {
      return;
    }
    this.holding.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.full.set(true), this.motion.ms(this.duration()));
  }

  protected release(): void {
    if (this.full()) {
      this.confirm.emit();
    }
    this.cancel();
  }

  protected cancel(): void {
    clearTimeout(this.timer);
    this.holding.set(false);
    this.full.set(false);
  }

  protected key(e: KeyboardEvent, down: boolean): void {
    if (e.key !== ' ' && e.key !== 'Enter') {
      return;
    }
    if (this.ngp.disabled() === true || this.motion.instant()) {
      return;
    }
    e.preventDefault();
    if (down && !e.repeat) {
      this.start();
    }
    if (!down) {
      this.release();
    }
  }

  /** Assistive technology can send a click without a press to time. */
  protected click(event: MouseEvent): void {
    if (this.ngp.disabled() === true || (!this.motion.instant() && event.detail !== 0)) {
      return;
    }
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
