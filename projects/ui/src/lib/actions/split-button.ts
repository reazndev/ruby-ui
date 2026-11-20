import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, input, output } from '@angular/core';
import { NgpOverlayContent } from 'ng-primitives/portal';
import { RuIcon, ruChevronDown } from '../icons';
import { RuMenuTrigger } from '../overlays/menu';
import { RuButton, RuButtonSize } from './button';
import { RuButtonGroup, RuButtonGroupVariant } from './button-group';

/**
 * A primary action joined to a menu toggle. The menu is a `<ru-menu>` template opened from the
 * toggle through `RuMenuTrigger` (the shared floating stack with 6px offset).
 *
 *   <ru-split-button variant="primary" [menu]="more" (action)="deploy()">Deploy</ru-split-button>
 *   <ng-template #more><ru-menu>…</ru-menu></ng-template>
 */
@Component({
  selector: 'ru-split-button',
  imports: [RuButtonGroup, RuButton, RuIcon, RuMenuTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-split' },
  template: `
    <ru-button-group [variant]="variant()">
      <button ruButton [size]="size()" [disabled]="disabled()" (click)="action.emit()"><ng-content /></button>
      <button
        ruButton
        class="ru-split-toggle"
        [size]="size()"
        [disabled]="disabled()"
        [ruMenuTrigger]="menu()"
        ruMenuTriggerPlacement="bottom-end"
        [ruMenuTriggerDisabled]="disabled()"
        [attr.aria-label]="menuLabel()"
      >
        <ru-icon [icon]="chevron" />
      </button>
    </ru-button-group>
  `,
  styles: `
    .ru-split { display: inline-flex; }
    .ru-split-toggle.ru-btn { --pad: 0px; width: calc(var(--h) - 2px); min-width: 0; }
    .ru-split-toggle ru-icon { transition: rotate var(--t-move) var(--ease-spring); }
    .ru-split-toggle[data-open] ru-icon { rotate: 180deg; }
  `,
})
export class RuSplitButton {
  /** primary (default), raised control cap or secondary quiet fill, as on a button group. */
  readonly variant = input<RuButtonGroupVariant>('primary');
  readonly size = input<RuButtonSize>('md');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The menu template (an element with `ngpMenu`). */
  readonly menu = input.required<NgpOverlayContent<unknown>>();
  /** Accessible name of the toggle. */
  readonly menuLabel = input('More options');
  /** The main action was clicked. */
  readonly action = output<void>();

  protected readonly chevron = ruChevronDown;
}
