import { ChangeDetectionStrategy, Component, Directive, HOST_TAG_NAME, ViewEncapsulation, booleanAttribute, inject, input } from '@angular/core';
import { NgpButton } from 'ng-primitives/button';
import { RubyShape } from '../foundations/shape';
import { RubyIcon, RubyIconData } from '../icons';
import { RubySpinner } from '../feedback/spinner';

export type RubyButtonVariant = 'primary' | 'secondary' | 'float' | 'ghost' | 'danger';
export type RubyButtonSize = 'sm' | 'md' | 'lg';

/**
 * Paint per variant, shared by every button-like component: primary and danger wear the pillow
 * cap, secondary is the quiet neutral fill, float is the +1 popup paint for controls over photos and
 * video, ghost has no layer and only fills on hover.
 */
const PAINT: Record<RubyButtonVariant, string | null> = {
  primary: 'primary',
  secondary: 'quiet',
  float: 'float',
  ghost: null,
  danger: 'danger',
};

export const buttonPaint = (variant: RubyButtonVariant): string | null => PAINT[variant];

/** Spinner size per button size: the icon size, so loading never changes the width. */
const SPINNER_SIZE: Record<RubyButtonSize, number> = { sm: 14, md: 16, lg: 18 };

/** Host bindings shared by every button-like component in this folder. */
export const RUBY_BUTTON_HOST = {
  class: 'ruby-btn ruby-interactive',
  '[attr.data-variant]': 'variant()',
  '[attr.data-size]': 'size()',
  '[attr.data-layer]': 'paint() ? 1 : null',
  '[attr.data-paint]': 'paint()',
  '[attr.type]': 'isButton ? type() : null',
  '[attr.aria-busy]': 'ngp.pending() || null',
};

/** Inputs shared by RubyButton and RubyIconButton. */
@Directive()
export abstract class RubyButtonBase {
  /** primary = ruby pillow cap, secondary = quiet fill, float = popup paint over media, ghost = hover fill only, danger = red pillow cap. */
  readonly variant = input<RubyButtonVariant>('secondary');
  readonly size = input<RubyButtonSize>('md');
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
  imports: [RubyIcon, RubySpinner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpButton, inputs: ['disabled', 'ngpButtonPending: loading'] }, RubyShape],
  host: {
    ...RUBY_BUTTON_HOST,
    '[attr.data-icon]': 'icon() ? "" : null',
    '[attr.data-icon-end]': 'iconEnd() ? "" : null',
  },
  template: `
    <span class="ruby-btn-body">
      @if (icon(); as i) {
        <ruby-icon [icon]="i" />
      }
      <ng-content />
      @if (iconEnd(); as i) {
        <ruby-icon [icon]="i" />
      }
    </span>
    <span class="ruby-btn-spinner" aria-hidden="true"><ruby-spinner [size]="spinnerSize()" /></span>
  `,
  styleUrl: './button.scss',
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
  imports: [RubyIcon, RubySpinner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpButton, inputs: ['disabled', 'ngpButtonPending: loading'] }, RubyShape],
  host: {
    ...RUBY_BUTTON_HOST,
    class: 'ruby-btn ruby-interactive ruby-btn-only-icon',
    '[attr.data-round]': 'round() ? "" : null',
    '[attr.aria-label]': 'label()',
  },
  template: `
    <span class="ruby-btn-body"><ruby-icon [icon]="icon()" /></span>
    <span class="ruby-btn-spinner" aria-hidden="true"><ruby-spinner [size]="spinnerSize()" /></span>
  `,
  styleUrl: './button.scss',
})
export class RubyIconButton extends RubyButtonBase {
  override readonly variant = input<RubyButtonVariant>('ghost');
  readonly icon = input.required<RubyIconData>();
  readonly label = input.required<string>({ alias: 'aria-label' });
  /** A circle instead of a G2 square. */
  readonly round = input(false, { transform: booleanAttribute });
}

export const RubyButtonImports = [RubyButton, RubyIconButton] as const;
