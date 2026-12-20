import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  ViewEncapsulation,
} from '@angular/core';
import type { NgpOverlayContent, NgpPlacement } from 'ng-primitives/portal';

import { rubyChevronDown, RubyIcon } from '../icons';
import { RubyButton } from './button';
import { RubyButtonGroup, type RubyButtonGroupVariant } from './button-group';
import { type RubyButtonSize } from './button-surface';
import { RubyMenuTrigger } from '../overlays/menu';
import { injectLabelOr } from '../services/labels';

/**
 * A primary action joined to a menu toggle. The menu is a `<ruby-menu>` template opened from the
 * toggle through `RubyMenuTrigger` (the shared floating stack with 6px offset).
 *
 *   <ruby-split-button variant="primary" [menu]="more" (action)="deploy()">Deploy</ruby-split-button>
 *   <ng-template #more><ruby-menu>…</ruby-menu></ng-template>
 */
@Component({
  selector: 'ruby-split-button',
  imports: [RubyButtonGroup, RubyButton, RubyIcon, RubyMenuTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-split' },
  template: `
    <ruby-button-group [variant]="variant()">
      <button
        rubyButton
        [size]="size()"
        [disabled]="disabled()"
        (click)="action.emit()"
        ><ng-content
      /></button>
      <button
        rubyButton
        class="ruby-split-toggle"
        [size]="size()"
        [disabled]="disabled()"
        [rubyMenuTrigger]="menu()"
        [rubyMenuTriggerPlacement]="placement()"
        [rubyMenuTriggerDisabled]="disabled()"
        [attr.aria-label]="menuLabel()"
      >
        <ruby-icon [icon]="chevron" />
      </button>
    </ruby-button-group>
  `,
  styles: `
    .ruby-split {
      display: inline-flex;
    }
    .ruby-split-toggle.ruby-btn {
      --pad: 0px;
      width: calc(var(--h) - 2px);
      min-width: 0;
    }
    .ruby-split-toggle ruby-icon {
      transition: rotate var(--t-move) var(--ease-spring);
    }
    .ruby-split-toggle[data-open] ruby-icon {
      rotate: 180deg;
    }
  `,
})
export class RubySplitButton {
  /** primary (default) or secondary quiet fill, as on a button group. */
  readonly variant = input<RubyButtonGroupVariant>('primary');
  readonly size = input<RubyButtonSize>('md');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The menu template, a `<ruby-menu>`. */
  readonly menu = input.required<NgpOverlayContent<unknown>>();
  /** Where the menu opens: a side, plus `-start` or `-end` to align it there (centred without). */
  readonly placement = input<NgpPlacement>('bottom-end');
  /** Accessible name of the toggle. */
  readonly menuLabelOverride = input<string>(undefined, { alias: 'menuLabel' });
  readonly menuLabel = injectLabelOr(this.menuLabelOverride, 'moreOptions');
  /** The main action was clicked. */
  readonly action = output<void>();

  protected readonly chevron = rubyChevronDown;
}
