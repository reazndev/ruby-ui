import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  inject,
  input,
  signal,
} from '@angular/core';
import { NgpContextMenu, NgpContextMenuTrigger, provideContextMenuConfig } from 'ng-primitives/context-menu';
import {
  NgpMenu,
  NgpMenuItem,
  NgpMenuItemCheckbox,
  NgpMenuItemRadio,
  NgpMenuItemRadioGroup,
  NgpMenuTrigger,
  NgpSubmenuTrigger,
  provideMenuConfig,
} from 'ng-primitives/menu';
import { RuIndicator } from '../foundations/indicator';
import { hoverZone } from '../foundations/interactions';
import { RuLayer, RuShape } from '../foundations/shape';
import { RuIcon } from '../icons/icon';
import { ruCheck } from '../icons/icons';
import { railJoinShape } from './rail-join';
import { floatMotion } from './float';

/**
 * Looks of the menu panel:
 * - `pill`: a soft highlight pill that springs between items.
 * - `rail`: the highlight grows out of a rail on the left edge through two concave corners.
 * - `compact`: Raycast-style rows with a shortcut column and a sunken (−1) highlight.
 */
export type RuMenuVariant = 'pill' | 'rail' | 'compact';

/**
 * Opens a menu from this element (click, Enter, Space, ArrowDown).
 *
 *   <button [ruMenuTrigger]="menu">Options</button>
 *   <ng-template #menu><ru-menu>…items…</ru-menu></ng-template>
 */
@Directive({
  selector: '[ruMenuTrigger]',
  exportAs: 'ruMenuTrigger',
  providers: [provideMenuConfig({ offset: 6 })],
  hostDirectives: [
    {
      directive: NgpMenuTrigger,
      inputs: [
        'ngpMenuTrigger: ruMenuTrigger',
        'ngpMenuTriggerPlacement: ruMenuTriggerPlacement',
        'ngpMenuTriggerOffset: ruMenuTriggerOffset',
        'ngpMenuTriggerDisabled: ruMenuTriggerDisabled',
        'ngpMenuTriggerContext: ruMenuTriggerContext',
      ],
    },
  ],
})
export class RuMenuTrigger {}

/** Opens a submenu from a menu item on hover intent, ArrowRight or Enter. Put it next to `ruMenuItem`. */
@Directive({
  selector: '[ruSubmenuTrigger]',
  hostDirectives: [
    {
      directive: NgpSubmenuTrigger,
      inputs: ['ngpSubmenuTrigger: ruSubmenuTrigger', 'ngpSubmenuTriggerPlacement: ruSubmenuTriggerPlacement'],
    },
  ],
  host: { class: 'ru-menu-sub' },
})
export class RuSubmenuTrigger {}

/** Opens a context menu on right-click or long press, at the pointer. */
@Directive({
  selector: '[ruContextMenuTrigger]',
  providers: [provideContextMenuConfig({ offset: 2 })],
  hostDirectives: [
    {
      directive: NgpContextMenuTrigger,
      inputs: [
        'ngpContextMenuTrigger: ruContextMenuTrigger',
        'ngpContextMenuTriggerDisabled: ruContextMenuTriggerDisabled',
        'ngpContextMenuTriggerContext: ruContextMenuTriggerContext',
      ],
    },
  ],
})
export class RuContextMenuTrigger {}

const ITEMS = '.ru-menu-item';

/**
 * The panel logic shared by `ru-menu` and `ru-context-menu`: one highlight that follows the pointer
 * (nearest item, so gaps are never dead) and keyboard focus, and springs between items.
 */
@Directive()
abstract class RuMenuPanel {
  readonly variant = input<RuMenuVariant>('pill');

  protected readonly railJoinShape = railJoinShape;
  /** The highlighted item. */
  protected readonly active = signal<HTMLElement | null>(null);

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);

  /** Call from the subclass constructor. */
  protected setup(fromTrigger: boolean): void {
    const host = this.host;
    floatMotion({ fromTrigger, from: 0.92 });

    // Keep the highlight on a submenu's trigger while the pointer is inside that submenu.
    const settle = () => this.active.set(host.querySelector<HTMLElement>(`${ITEMS}[aria-expanded="true"]`));
    const onFocus = (e: FocusEvent) => {
      // Only keyboard focus moves the highlight; ng-primitives also focuses a submenu's first row
      // when the pointer opens it, which would light up a row the pointer isn't on.
      const item = (e.target as HTMLElement).closest<HTMLElement>(ITEMS);
      if (item && host.contains(item) && item.matches(':focus-visible')) this.active.set(item);
    };
    host.addEventListener('focusin', onFocus);
    let zone: ReturnType<typeof hoverZone> | null = null;
    afterNextRender(() => {
      zone = hoverZone(host, ITEMS, (item) => {
        if (!item) return settle();
        this.active.set(item);
        if (document.activeElement !== item) item.focus({ preventScroll: true });
      });
    });
    this.destroyRef.onDestroy(() => {
      zone?.destroy();
      host.removeEventListener('focusin', onFocus);
    });
  }
}

const PANEL_TEMPLATE = `
  <div class="ru-float-surface ru-menu-surface" ruShape ruLayer="2">
    @if (variant() === 'rail') {
      <span class="ru-menu-rail"></span>
    }
    @if (active(); as item) {
      <span
        class="ru-menu-highlight"
        [ruIndicator]="item"
        [ruShape]="variant() === 'rail' ? railJoinShape : ''"
        [attr.data-layer]="variant() === 'compact' ? -1 : null"
      ></span>
    }
    <ng-content />
  </div>
`;

/**
 * A dropdown menu on layer +2: icons, shortcuts, submenus, checkable items and one sliding
 * highlight instead of a fill per item.
 *
 *   <ru-menu variant="pill">
 *     <button ruMenuItem><ru-icon [icon]="ruCopy" />Copy<ru-kbd keys="mod+c" /></button>
 *     <hr />
 *     <button ruMenuItem [ruSubmenuTrigger]="more">More<ru-icon [icon]="ruChevronRight" /></button>
 *   </ru-menu>
 */
@Component({
  selector: 'ru-menu',
  imports: [RuShape, RuLayer, RuIndicator],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpMenu],
  host: { class: 'ru-menu ru-float', '[attr.data-variant]': 'variant()' },
  template: PANEL_TEMPLATE,
  styleUrl: './menu.scss',
})
export class RuMenu extends RuMenuPanel {
  constructor() {
    super();
    this.setup(true);
  }
}

/** The panel of a context menu. It grows from the pointer; items and looks are the same as `ru-menu`. */
@Component({
  selector: 'ru-context-menu',
  imports: [RuShape, RuLayer, RuIndicator],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpContextMenu],
  host: { class: 'ru-menu ru-float', '[attr.data-variant]': 'variant()' },
  template: PANEL_TEMPLATE,
  styleUrl: './menu.scss',
})
export class RuContextMenu extends RuMenuPanel {
  constructor() {
    super();
    this.setup(false);
  }
}

/** A menu row. Put an `ru-icon` first and an `ru-kbd` last; they line up. */
@Directive({
  selector: '[ruMenuItem]',
  hostDirectives: [
    { directive: NgpMenuItem, inputs: ['ngpMenuItemDisabled: disabled', 'ngpMenuItemCloseOnSelect: closeOnSelect'] },
  ],
  host: { class: 'ru-menu-item' },
})
export class RuMenuItem {}

/** A menu row that toggles. `[(checked)]`; the menu stays open. */
@Component({
  selector: '[ruMenuItemCheckbox]',
  imports: [RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: NgpMenuItemCheckbox,
      inputs: ['ngpMenuItemCheckboxChecked: checked', 'ngpMenuItemCheckboxDisabled: disabled'],
      outputs: ['ngpMenuItemCheckboxCheckedChange: checkedChange'],
    },
  ],
  host: { class: 'ru-menu-item ru-menu-checkable' },
  template: `<span class="ru-menu-check"><ru-icon [icon]="check" /></span><ng-content />`,
})
export class RuMenuItemCheckbox {
  protected readonly check = ruCheck;
}

/** A group of radio rows. `[(value)]`. */
@Directive({
  selector: '[ruMenuItemRadioGroup]',
  hostDirectives: [
    {
      directive: NgpMenuItemRadioGroup,
      inputs: ['ngpMenuItemRadioGroupValue: value'],
      outputs: ['ngpMenuItemRadioGroupValueChange: valueChange'],
    },
  ],
})
export class RuMenuItemRadioGroup {}

/** One choice in a `ruMenuItemRadioGroup`. */
@Component({
  selector: '[ruMenuItemRadio]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: NgpMenuItemRadio, inputs: ['ngpMenuItemRadioValue: value', 'ngpMenuItemRadioDisabled: disabled'] }],
  host: { class: 'ru-menu-item ru-menu-checkable' },
  template: `<span class="ru-menu-check ru-menu-dot"></span><ng-content />`,
})
export class RuMenuItemRadio {}

export const RU_MENU = [
  RuMenuTrigger,
  RuSubmenuTrigger,
  RuContextMenuTrigger,
  RuMenu,
  RuContextMenu,
  RuMenuItem,
  RuMenuItemCheckbox,
  RuMenuItemRadioGroup,
  RuMenuItemRadio,
] as const;
