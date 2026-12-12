import { Directive, inject, input } from '@angular/core';
import { NgpButton } from 'ng-primitives/button';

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

export const BUTTON_SURFACE_HOST = {
  class: 'ruby-btn ruby-interactive',
  '[attr.data-variant]': 'variant()',
  '[attr.data-size]': 'size()',
  '[attr.data-layer]': 'paint() ? 1 : null',
  '[attr.data-paint]': 'paint()',
};

export const LEADING_ICON_HOST = {
  '[attr.data-icon]': 'icon() ? "" : null',
};

/** The face and hit area are the same whether the action loads or waits for a hold. */
@Directive({ host: BUTTON_SURFACE_HOST })
export abstract class RubyButtonSurface {
  readonly size = input<RubyButtonSize>('md');
  protected readonly ngp = inject(NgpButton);
  protected abstract readonly variant: () => RubyButtonVariant;

  protected paint(): string | null {
    return buttonPaint(this.variant());
  }
}
