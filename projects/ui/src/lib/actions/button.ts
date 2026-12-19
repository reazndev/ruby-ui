import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  HOST_TAG_NAME,
  inject,
  input,
  linkedSignal,
  ViewEncapsulation,
} from '@angular/core';
import { NgpButton } from 'ng-primitives/button';

import {
  BUTTON_SURFACE_HOST,
  LEADING_ICON_HOST,
  RubyButtonBody,
  type RubyButtonSize,
  RubyButtonSurface,
  type RubyButtonVariant,
} from './button-surface';
import { RubySpinner } from './spinner';
import { cancelAnimations } from '../foundations/dom';
import { RUBY_EASE } from '../foundations/motion/easing';
import { motionBlur } from '../foundations/motion/effects';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { RubyShape } from '../foundations/shape/shape';
import { type RubyIconData } from '../icons';

/** Spinner size per button size: the icon size, so loading never changes the width. */
const SPINNER_SIZE: Record<RubyButtonSize, number> = { sm: 14, md: 16, lg: 18 };

const LOADING_BUTTON_HOST = {
  '[attr.type]': 'isButton ? type() : null',
  '[attr.aria-busy]': 'ngp.pending() || null',
};

/** All host bindings for consumers that compose their own loading buttons. */
export const RUBY_BUTTON_HOST = {
  ...BUTTON_SURFACE_HOST,
  ...LOADING_BUTTON_HOST,
  '[attr.data-variant]': 'variant()',
};

// Both slots stay in the grid so the label keeps the button's width and accessible name.
function swapLoading(host: HTMLElement, pending: boolean, duration: number): Animation[] {
  const body = host.querySelector<HTMLElement>(':scope > .ruby-btn-body')!;
  const spinner = host.querySelector<HTMLElement>(':scope > .ruby-btn-spinner')!;
  const [outgoing, incoming] = pending ? [body, spinner] : [spinner, body];
  const center = { opacity: 1, transform: 'none' };
  const timing = { duration, easing: RUBY_EASE.io };
  motionBlur(outgoing, duration, 1.2, 'y');
  motionBlur(incoming, duration, 1.2, 'y');
  return [
    outgoing.animate([center, { opacity: 0, transform: 'translateY(-6px) scale(0.92)' }], timing),
    incoming.animate([{ opacity: 0, transform: 'translateY(6px) scale(0.92)' }, center], timing),
  ];
}

/** Shared native host for a button, an icon button or an app's own button. */
@Directive({ host: LOADING_BUTTON_HOST })
abstract class RubyButtonHost extends RubyButtonSurface {
  readonly el: HTMLButtonElement | HTMLAnchorElement =
    inject<ElementRef<HTMLButtonElement | HTMLAnchorElement>>(ElementRef).nativeElement;
  /** primary = ruby pillow cap, secondary = quiet fill, float = popup paint over media, ghost = hover fill only, danger = red pillow cap. */
  readonly variant = input<RubyButtonVariant>('secondary');
  /** `type` on a <button>; ignored on links. */
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  protected readonly ngp = inject(NgpButton);
  protected readonly isButton = inject(HOST_TAG_NAME) === 'button';

  protected readonly faceVariant = () => this.variant();
}

/** Pair with a rubyButtonBody span in the host component's template. */
@Directive({
  selector: 'button[rubyButtonStyle], a[rubyButtonStyle]',
  hostDirectives: [NgpButton, RubyShape],
})
export class RubyButtonStyle extends RubyButtonHost {
  // Angular only lets a wrapper forward inputs declared on its immediate host directive.
  readonly disabled = input(false, {
    transform: (value: unknown): boolean | 'soft' =>
      value === 'soft' ? 'soft' : booleanAttribute(value),
  });

  constructor() {
    super();
    effect(() => this.ngp.setDisabled(this.disabled()));
  }
}

/** Inputs shared by RubyButton and RubyIconButton. */
@Directive()
export abstract class RubyButtonBase extends RubyButtonHost {
  /** The spinner mounts on the first `loading` and stays, so idle buttons carry no spinner. */
  protected readonly hasSpinner = linkedSignal<boolean, boolean>({
    source: () => this.ngp.pending(),
    computation: (pending, previous) => pending || previous?.value === true,
  });

  constructor() {
    super();
    const host = this.el;
    const motion = inject(RubyMotion);
    let shown: boolean | undefined;
    let running: Animation[] | undefined;

    const cancel = () => {
      cancelAnimations(running ?? []);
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
      if (running || shown === pending) {
        return;
      }

      shown = pending;
      const swap = swapLoading(host, pending, motion.ms(RUBY_DURATION.move));
      running = swap;
      Promise.allSettled(swap.map((animation) => animation.finished))
        .then(() => {
          if (running !== swap) {
            return;
          }
          running = undefined;
          sync();
        })
        .catch((error: unknown) => reportError(error));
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
 *   <button rubyButton variant="primary" [icon]="rubyPlus">New issue</button>
 *   <a rubyButton variant="ghost" href="/docs" [iconEnd]="rubyArrowRight">Docs</a>
 *   <button rubyButton [loading]="saving()">Save</button>
 *
 * `loading` swaps the content for a spinner without changing the width; the button stays
 * focusable but ignores clicks (ng-primitives pending). `disabled` also accepts `'soft'`.
 */
@Component({
  selector: 'button[rubyButton], a[rubyButton]',
  exportAs: 'rubyButton',
  imports: [RubyButtonBody, RubySpinner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [
    { directive: NgpButton, inputs: ['disabled', 'ngpButtonPending: loading'] },
    RubyShape,
  ],
  host: {
    ...LEADING_ICON_HOST,
    '[attr.data-icon-end]': 'iconEnd() ? "" : null',
  },
  template: `
    <span
      rubyButtonBody
      [icon]="icon()"
      [iconEnd]="iconEnd()"
      ><ng-content
    /></span>
    @if (hasSpinner()) {
      <span
        class="ruby-btn-spinner"
        aria-hidden="true"
        ><ruby-spinner [size]="spinnerSize()"
      /></span>
    }
  `,
})
export class RubyButton extends RubyButtonBase {
  /** Leading icon. */
  readonly icon = input<RubyIconData | null>(null);
  /** Trailing icon. */
  readonly iconEnd = input<RubyIconData | null>(null);
}

/**
 * A button with only an icon. The accessible name is required; pair it with a tooltip.
 *
 *   <button rubyIconButton [icon]="rubyCopy" aria-label="Copy link"></button>
 *   <button rubyIconButton [icon]="rubyPlus" aria-label="New" variant="primary" round></button>
 *
 * A ghost G2 square by default; `round` makes it a circle, and `variant` paints it like any button.
 */
@Component({
  selector: 'button[rubyIconButton], a[rubyIconButton]',
  exportAs: 'rubyIconButton',
  imports: [RubyButtonBody, RubySpinner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [
    { directive: NgpButton, inputs: ['disabled', 'ngpButtonPending: loading'] },
    RubyShape,
  ],
  host: {
    class: 'ruby-btn-only-icon',
    '[attr.data-round]': 'round() ? "" : null',
    '[attr.aria-label]': 'label()',
  },
  template: `
    <span
      rubyButtonBody
      [icon]="icon()"
    ></span>
    @if (hasSpinner()) {
      <span
        class="ruby-btn-spinner"
        aria-hidden="true"
        ><ruby-spinner [size]="spinnerSize()"
      /></span>
    }
  `,
})
export class RubyIconButton extends RubyButtonBase {
  override readonly variant = input<RubyButtonVariant>('ghost');
  readonly icon = input.required<RubyIconData>();
  readonly label = input.required<string>({ alias: 'aria-label' });
  /** A circle instead of a G2 square. */
  readonly round = input(false, { transform: booleanAttribute });
}

export const RubyButtonImports = [RubyButton, RubyIconButton] as const;
