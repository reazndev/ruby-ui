import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  input,
  ViewEncapsulation,
} from '@angular/core';

import { RubyIcon, type RubyIconData } from '../icons';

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
  '[attr.data-size]': 'size()',
  '[attr.data-layer]': 'paint() ? 1 : null',
  '[attr.data-paint]': 'paint()',
};

export const LEADING_ICON_HOST = {
  '[attr.data-icon]': 'icon() ? "" : null',
};

/** The native control owns keyboard behavior. The face only chooses the paint and size. */
@Directive({
  host: {
    ...BUTTON_SURFACE_HOST,
    '[attr.data-variant]': 'faceVariant()',
  },
})
export abstract class RubyButtonFace {
  protected abstract readonly size: () => RubyButtonSize | null;
  protected abstract readonly faceVariant: () => RubyButtonVariant | 'selected';

  protected paint(): string | null {
    const variant = this.faceVariant();
    return variant === 'selected' ? 'control' : buttonPaint(variant);
  }
}

@Directive()
export abstract class RubyButtonSurface extends RubyButtonFace {
  readonly size = input<RubyButtonSize>('md');
}

/** Icon placement and label alignment stay the same when an action swaps its content. */
@Component({
  selector: 'span[rubyButtonBody]',
  imports: [RubyIcon],
  encapsulation: ViewEncapsulation.None,
  styleUrl: './button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ruby-btn-body',
    '[attr.data-leading]': 'icon() ? "" : null',
    '[attr.data-trailing]': 'iconEnd() ? "" : null',
  },
  template: `
    @if (icon(); as i) {
      <ruby-icon
        [icon]="i"
        [morph]="morph()"
      />
    }
    <span class="ruby-btn-label"><ng-content /></span>
    @if (iconEnd(); as i) {
      <ruby-icon [icon]="i" />
    }
  `,
})
export class RubyButtonBody {
  readonly icon = input<RubyIconData | null>(null);
  readonly iconEnd = input<RubyIconData | null>(null);
  readonly morph = input<'ease' | 'spring'>('ease');
}
