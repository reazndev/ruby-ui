import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  HOST_TAG_NAME,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  inject,
  input,
} from '@angular/core';
import { NgpButton } from 'ng-primitives/button';
import { motionBlur } from '../foundations/motion/effects';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { RuShape } from '../foundations/shape';
import { RuIcon, RuIconData } from '../icons';
import { RuSpinner } from '../feedback/spinner';
import { BUTTON_SURFACE_HOST, LEADING_ICON_HOST, RuButtonSize, RuButtonSurface, RuButtonVariant } from './button-surface';

export { buttonPaint } from './button-surface';
export type { RuButtonSize, RuButtonVariant } from './button-surface';

/** Spinner size per button size: the icon size, so loading never changes the width. */
const SPINNER_SIZE: Record<RuButtonSize, number> = { sm: 14, md: 16, lg: 18 };

const LOADING_BUTTON_HOST = {
  '[attr.type]': 'isButton ? type() : null',
  '[attr.aria-busy]': 'ngp.pending() || null',
};

/** All host bindings for consumers that compose their own loading buttons. */
export const RU_BUTTON_HOST = { ...BUTTON_SURFACE_HOST, ...LOADING_BUTTON_HOST };

// Both slots stay in the grid so the label keeps the button's width and accessible name.
function swapLoading(host: HTMLElement, pending: boolean, duration: number): Animation[] {
  const body = host.querySelector<HTMLElement>(':scope > .ru-btn-body')!;
  const spinner = host.querySelector<HTMLElement>(':scope > .ru-btn-spinner')!;
  const [outgoing, incoming] = pending ? [body, spinner] : [spinner, body];
  const center = { opacity: 1, transform: 'none' };
  const timing = { duration, easing: RU_EASE.io };
  motionBlur(outgoing, duration, 1.2, 'y');
  motionBlur(incoming, duration, 1.2, 'y');
  return [
    outgoing.animate([center, { opacity: 0, transform: 'translateY(-6px) scale(0.92)' }], timing),
    incoming.animate([{ opacity: 0, transform: 'translateY(6px) scale(0.92)' }, center], timing),
  ];
}

/** Inputs shared by RuButton and RuIconButton. */
@Directive({ host: LOADING_BUTTON_HOST })
export abstract class RuButtonBase extends RuButtonSurface {
  /** primary = ruby pillow cap, secondary = quiet fill, float = popup paint over media, ghost = hover fill only, danger = red pillow cap. */
  readonly variant = input<RuButtonVariant>('secondary');
  /** `type` on a <button>; ignored on links. */
  readonly type = input<'button' | 'submit' | 'reset'>('button');

  protected readonly isButton = inject(HOST_TAG_NAME) === 'button';

  constructor() {
    super();
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const motion = inject(RuMotion);
    let shown: boolean | undefined;
    let running: Animation[] | undefined;

    const cancel = () => {
      running?.forEach((animation) => animation.cancel());
      running = undefined;
    };

    // Finish the upward pass if a fast request ends while the spinner is entering.
    const sync = () => {
      const pending = this.ngp.pending();
      if (shown === undefined || motion.instant()) {
        cancel();
        shown = pending;
        return;
      }
      if (running || shown === pending) return;

      shown = pending;
      const swap = swapLoading(host, pending, motion.ms(RU_DURATION.move));
      running = swap;
      Promise.allSettled(swap.map((animation) => animation.finished)).then(() => {
        if (running !== swap) return;
        running = undefined;
        sync();
      });
    };
    afterRenderEffect({ write: sync });
    inject(DestroyRef).onDestroy(cancel);
  }

  protected spinnerSize(): number {
    return SPINNER_SIZE[this.size()];
  }
}

/**
 * A pill button on ng-primitives button, drawn by the shape engine.
 *
 *   <button ruButton variant="primary" [icon]="ruPlus">New issue</button>
 *   <a ruButton variant="ghost" href="/docs" [iconEnd]="ruArrowRight">Docs</a>
 *   <button ruButton [loading]="saving()">Save</button>
 *
 * `loading` swaps the content for a spinner without changing the width; the button stays
 * focusable but ignores clicks (ng-primitives pending). `disabled` also accepts `'soft'`.
 */
@Component({
  selector: 'button[ruButton], a[ruButton]',
  exportAs: 'ruButton',
  imports: [RuIcon, RuSpinner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpButton, inputs: ['disabled', 'ngpButtonPending: loading'] }, RuShape],
  host: {
    ...LEADING_ICON_HOST,
    '[attr.data-icon-end]': 'iconEnd() ? "" : null',
  },
  template: `
    <span class="ru-btn-body">
      @if (icon(); as i) {
        <ru-icon [icon]="i" />
      }
      <span class="ru-btn-label"><ng-content /></span>
      @if (iconEnd(); as i) {
        <ru-icon [icon]="i" />
      }
    </span>
    <span class="ru-btn-spinner" aria-hidden="true"><ru-spinner [size]="spinnerSize()" /></span>
  `,
  styleUrl: './button.scss',
})
export class RuButton extends RuButtonBase {
  /** Leading icon. */
  readonly icon = input<RuIconData | null>(null);
  /** Trailing icon. */
  readonly iconEnd = input<RuIconData | null>(null);
}

/**
 * A button with only an icon. The accessible name is required; pair it with a tooltip.
 *
 *   <button ruIconButton [icon]="ruCopy" aria-label="Copy link"></button>
 *   <button ruIconButton [icon]="ruPlus" aria-label="New" variant="primary" round></button>
 *
 * A ghost G2 square by default; `round` makes it a circle, and `variant` paints it like any button.
 */
@Component({
  selector: 'button[ruIconButton], a[ruIconButton]',
  exportAs: 'ruIconButton',
  imports: [RuIcon, RuSpinner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpButton, inputs: ['disabled', 'ngpButtonPending: loading'] }, RuShape],
  host: {
    class: 'ru-btn-only-icon',
    '[attr.data-round]': 'round() ? "" : null',
    '[attr.aria-label]': 'label()',
  },
  template: `
    <span class="ru-btn-body"><ru-icon [icon]="icon()" /></span>
    <span class="ru-btn-spinner" aria-hidden="true"><ru-spinner [size]="spinnerSize()" /></span>
  `,
  styleUrl: './button.scss',
})
export class RuIconButton extends RuButtonBase {
  override readonly variant = input<RuButtonVariant>('ghost');
  readonly icon = input.required<RuIconData>();
  readonly label = input.required<string>({ alias: 'aria-label' });
  /** A circle instead of a G2 square. */
  readonly round = input(false, { transform: booleanAttribute });
}
