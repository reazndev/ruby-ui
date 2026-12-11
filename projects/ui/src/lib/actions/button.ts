import { ChangeDetectionStrategy, Component, Directive, HOST_TAG_NAME, ViewEncapsulation, booleanAttribute, inject, input } from '@angular/core';
import { NgpButton } from 'ng-primitives/button';
import { RuShape } from '../foundations/shape';
import { RuIcon, RuIconData } from '../icons';
import { RuSpinner } from '../feedback/spinner';

export type RuButtonVariant = 'primary' | 'secondary' | 'float' | 'ghost' | 'danger';
export type RuButtonSize = 'sm' | 'md' | 'lg';

/**
 * Paint per variant, shared by every button-like component: primary and danger wear the pillow
 * cap, secondary is the quiet neutral fill, float is the +1 popup paint for controls over photos and
 * video, ghost has no layer and only fills on hover.
 */
const PAINT: Record<RuButtonVariant, string | null> = {
  primary: 'primary',
  secondary: 'quiet',
  float: 'float',
  ghost: null,
  danger: 'danger',
};

export const buttonPaint = (variant: RuButtonVariant): string | null => PAINT[variant];

/** Spinner size per button size: the icon size, so loading never changes the width. */
const SPINNER_SIZE: Record<RuButtonSize, number> = { sm: 14, md: 16, lg: 18 };

/** Host bindings shared by every button-like component in this folder. */
export const RU_BUTTON_HOST = {
  class: 'ru-btn ru-interactive',
  '[attr.data-variant]': 'variant()',
  '[attr.data-size]': 'size()',
  '[attr.data-layer]': 'paint() ? 1 : null',
  '[attr.data-paint]': 'paint()',
  '[attr.type]': 'isButton ? type() : null',
  '[attr.aria-busy]': 'ngp.pending() || null',
};

/** Inputs shared by RuButton and RuIconButton. */
@Directive()
export abstract class RuButtonBase {
  /** primary = ruby pillow cap, secondary = quiet fill, float = popup paint over media, ghost = hover fill only, danger = red pillow cap. */
  readonly variant = input<RuButtonVariant>('secondary');
  readonly size = input<RuButtonSize>('md');
  /** `type` on a <button>; ignored on links. */
  readonly type = input<'button' | 'submit' | 'reset'>('button');

  protected readonly ngp = inject(NgpButton);
  protected readonly isButton = inject(HOST_TAG_NAME) === 'button';
  protected paint(): string | null {
    return buttonPaint(this.variant());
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
    ...RU_BUTTON_HOST,
    '[attr.data-icon]': 'icon() ? "" : null',
    '[attr.data-icon-end]': 'iconEnd() ? "" : null',
  },
  template: `
    <span class="ru-btn-body">
      @if (icon(); as i) {
        <ru-icon [icon]="i" />
      }
      <ng-content />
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
    ...RU_BUTTON_HOST,
    class: 'ru-btn ru-interactive ru-btn-only-icon',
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
