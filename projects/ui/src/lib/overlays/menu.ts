import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  output,
  untracked,
  ViewEncapsulation,
} from '@angular/core';
import { injectButtonState, provideButtonState } from 'ng-primitives/button';
import {
  injectContextMenuTriggerState,
  NgpContextMenu,
  NgpContextMenuTrigger,
  provideContextMenuConfig,
} from 'ng-primitives/context-menu';
import {
  injectMenuTriggerState,
  injectSubmenuTriggerState,
  NgpMenu,
  ngpMenuItem,
  NgpMenuItemCheckbox,
  NgpMenuItemRadio,
  NgpMenuItemRadioGroup,
  NgpMenuTrigger,
  NgpMenuTriggerGroup,
  NgpSubmenuTrigger,
  provideMenuConfig,
  provideMenuItemState,
} from 'ng-primitives/menu';
import { type NgpPlacement } from 'ng-primitives/portal';
import { ngpRovingFocusItem, provideRovingFocusItemState } from 'ng-primitives/roving-focus';
import { uniqueId } from 'ng-primitives/utils';

import { RubyDialogTrigger } from './dialog';
import { floatConfig, reopenOnClick, watchFloatOpen } from './float';
import { RubyMenuPanel } from './menu-panel';
import { RubyIndicator } from '../foundations/indicator/indicator';
import { isNonZero, nonZeroOr } from '../foundations/numeric';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { requireElement } from '../foundations/targets';
import { RubyIcon } from '../icons/icon';
import { rubyCheck } from '../icons/icons';
import { RubyBreakpoints } from '../services/breakpoints';

/** Where a menu floats from its trigger; triggers that open on other events spread it into theirs. */
export const RUBY_MENU_FLOAT = { offset: 6, shift: { crossAxis: true } };

/**
 * Opens a menu from this element (click, Enter, Space, ArrowDown).
 *
 *   <button [rubyMenuTrigger]="menu">Options</button>
 *   <ng-template #menu><ruby-menu>…items…</ruby-menu></ng-template>
 */
@Directive({
  selector: '[rubyMenuTrigger]',
  exportAs: 'rubyMenuTrigger',
  providers: [floatConfig(provideMenuConfig, RUBY_MENU_FLOAT)],
  hostDirectives: [
    {
      directive: NgpMenuTrigger,
      inputs: [
        'ngpMenuTrigger: rubyMenuTrigger',
        'ngpMenuTriggerPlacement: rubyMenuTriggerPlacement',
        'ngpMenuTriggerOffset: rubyMenuTriggerOffset',
        'ngpMenuTriggerDisabled: rubyMenuTriggerDisabled',
        'ngpMenuTriggerContext: rubyMenuTriggerContext',
        'ngpMenuTriggerAnchor: rubyMenuTriggerAnchor',
        'ngpMenuTriggerContainer: rubyMenuTriggerContainer',
        'ngpMenuTriggerFlip: rubyMenuTriggerFlip',
        'ngpMenuTriggerShift: rubyMenuTriggerShift',
        'ngpMenuTriggerModal: rubyMenuTriggerModal',
        'ngpMenuTriggerScrollBehavior: rubyMenuTriggerScrollBehavior',
        'ngpMenuTriggerCooldown: rubyMenuTriggerCooldown',
        'ngpMenuTriggerOpenTriggers: rubyMenuTriggerOpenTriggers',
        'ngpMenuTriggerShowDelay: rubyMenuTriggerShowDelay',
        'ngpMenuTriggerHideDelay: rubyMenuTriggerHideDelay',
      ],
    },
  ],
})
export class RubyMenuTrigger {
  readonly openChange = output<boolean>({ alias: 'rubyMenuTriggerOpenChange' });
  private readonly state = injectMenuTriggerState();

  constructor() {
    const trigger = inject(NgpMenuTrigger);
    reopenOnClick(() => {
      if (!trigger.disabled() && trigger.triggers().includes('click')) {
        this.show();
      }
    });
    watchFloatOpen(() => this.state().open(), this.openChange);
  }

  show(): void {
    this.state().show();
  }

  hide(): void {
    this.state().hide();
  }
}

/**
 * Opens a submenu from a menu item on hover intent, ArrowRight or Enter. Put it next to `rubyMenuItem`.
 * While that row is disabled, soft or not, the submenu stays shut.
 * The submenu sits flush against the menu with its first row level with this one, so the two
 * surfaces fuse into one (see `ruby-menu`). On phones (below the `mobile` breakpoint) it opens under
 * its row instead, inside the menu, which makes room for it.
 */
@Directive({
  selector: '[rubySubmenuTrigger]',
  hostDirectives: [
    { directive: NgpSubmenuTrigger, inputs: ['ngpSubmenuTrigger: rubySubmenuTrigger'] },
  ],
  host: { class: 'ruby-menu-sub' },
})
export class RubySubmenuTrigger {
  /** The side the submenu opens on, from a desktop width up. */
  readonly placement = input<NgpPlacement>('right-start', { alias: 'rubySubmenuTriggerPlacement' });

  constructor() {
    const state = injectSubmenuTriggerState();
    const row: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const inline = inject(RubyBreakpoints).isMobile;
    // A soft-disabled row stays enabled for the menu primitive, so the submenu needs its own lock
    // against hover, ArrowRight and Enter. Close it first: a disabled trigger ignores hide().
    const item = inject(RubyMenuItem, { self: true, optional: true });
    effect(() => {
      const locked = item !== null && item.disabled() !== false;
      untracked(() => {
        if (locked) {
          state().hide();
        }
        state().setDisabled(locked);
      });
    });
    // The submenu copies these when it first opens, and a pointer resting where the menu appears opens
    // it at once. So set them while the row renders, not after.
    effect(() => {
      if (inline()) {
        state().setPlacement('bottom-start');
        state().setOffset(0);
        state().setFlip(false);
        return;
      }
      // The row is inset by the menu's padding; step out by as much so the panels touch, and along
      // by as much so the submenu's first row (or last, when floating-ui aligns it to the end) lines
      // up with this one.
      const surface = row.closest('.ruby-float-surface');
      if (!surface) {
        return;
      }
      const pad = getComputedStyle(surface);
      state().setPlacement(this.placement());
      state().setOffset({
        mainAxis: nonZeroOr(parseFloat(pad.paddingRight), 0),
        alignmentAxis: -nonZeroOr(parseFloat(pad.paddingTop), 0),
      });
      state().setFlip(true);
    });
  }
}

/** Opens a context menu on right-click or long press, at the pointer. */
@Directive({
  selector: '[rubyContextMenuTrigger]',
  host: { '(contextmenu)': 'onRequest()', '(pointerup)': 'onRelease($event)' },
  exportAs: 'rubyContextMenuTrigger',
  providers: [floatConfig(provideContextMenuConfig, { offset: 2, shift: { crossAxis: true } })],
  hostDirectives: [
    {
      directive: NgpContextMenuTrigger,
      inputs: [
        'ngpContextMenuTrigger: rubyContextMenuTrigger',
        'ngpContextMenuTriggerDisabled: rubyContextMenuTriggerDisabled',
        'ngpContextMenuTriggerContext: rubyContextMenuTriggerContext',
        'ngpContextMenuTriggerContainer: rubyContextMenuTriggerContainer',
        'ngpContextMenuTriggerOffset: rubyContextMenuTriggerOffset',
        'ngpContextMenuTriggerFlip: rubyContextMenuTriggerFlip',
        'ngpContextMenuTriggerShift: rubyContextMenuTriggerShift',
        'ngpContextMenuTriggerScrollBehavior: rubyContextMenuTriggerScrollBehavior',
      ],
    },
  ],
})
export class RubyContextMenuTrigger {
  readonly openChange = output<boolean>({ alias: 'rubyContextMenuTriggerOpenChange' });
  private readonly state = injectContextMenuTriggerState();
  private readonly trigger = inject(NgpContextMenuTrigger);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    watchFloatOpen(() => this.state().open(), this.openChange);
  }

  /** The primitive only moves a menu that is still open. One on its way out has to come back too. */
  protected onRequest(): void {
    if (this.state().open() && !this.trigger.disabled()) {
      this.state().show(this.state().openOrigin());
    }
  }

  protected onRelease(event: PointerEvent): void {
    const win = requireElement(event.currentTarget, Element).ownerDocument.defaultView;
    if (!win || event.pointerType !== 'touch' || !this.state().open()) {
      return;
    }

    // A long press opens before release. Its synthetic click would dismiss the new menu.
    const controller = new AbortController();
    const options = { capture: true, once: true, signal: controller.signal };
    const unregister = this.destroyRef.onDestroy(cleanup);
    const timer = win.setTimeout(cleanup, 500);
    function cleanup(): void {
      win?.clearTimeout(timer);
      controller.abort();
      unregister();
    }
    win.addEventListener('pointerdown', cleanup, options);
    win.addEventListener(
      'click',
      (click) => {
        cleanup();
        if (!isNonZero(click.detail) || click.target !== event.target) {
          return;
        }
        click.preventDefault();
        click.stopImmediatePropagation();
      },
      options,
    );
  }

  show(): void {
    this.state().show();
  }

  hide(): void {
    this.state().hide();
  }
}

const PANEL_TEMPLATE = `
  <div #surface class="ruby-float-surface ruby-menu-surface" [rubyShape]="surfaceShape" rubyLayer="1">
    <div #clip class="ruby-float-clip ruby-menu-clip">
      <div #rows class="ruby-menu-rows">
        @if (active(); as item) {
          <span class="ruby-menu-highlight" [rubyIndicator]="item" rubyShape></span>
        }
        <ng-content />
      </div>
    </div>
  </div>
`;

/**
 * A dropdown menu on layer +1: icons, shortcuts, submenus, checkable items and one sliding
 * highlight pill instead of a fill per item.
 *
 * An open submenu is part of the same surface: it grows out of the row that opened it, and the two
 * panels share one outline with concave joins where their edges step, one fill and one shadow.
 * It works on either side and wherever floating-ui shifts the submenu; a submenu that has to
 * overlap the menu (no room on either side) floats as its own card.
 *
 *   <ruby-menu>
 *     <button rubyMenuItem><ruby-icon [icon]="rubyCopy" />Copy<ruby-kbd keys="mod+c" /></button>
 *     <hr />
 *     <button rubyMenuItem [rubySubmenuTrigger]="more">More<ruby-icon [icon]="rubyChevronRight" /></button>
 *   </ruby-menu>
 */
@Component({
  selector: 'ruby-menu',
  imports: [RubyShape, RubyLayer, RubyIndicator],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpMenu],
  providers: [{ provide: RubyMenuPanel, useExisting: RubyMenu }],
  host: { class: 'ruby-menu ruby-float' },
  template: PANEL_TEMPLATE,
  styleUrl: './menu.scss',
})
export class RubyMenu extends RubyMenuPanel {
  constructor() {
    super();
    this.setup(true);
  }
}

/** The panel of a context menu. It grows from the pointer; items, submenus and looks are the same as `ruby-menu`. */
@Component({
  selector: 'ruby-context-menu',
  imports: [RubyShape, RubyLayer, RubyIndicator],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpContextMenu],
  providers: [{ provide: RubyMenuPanel, useExisting: RubyContextMenu }],
  host: { class: 'ruby-menu ruby-float' },
  template: PANEL_TEMPLATE,
  styleUrl: './menu.scss',
})
export class RubyContextMenu extends RubyMenuPanel {
  constructor() {
    super();
    this.setup(false);
  }
}

/**
 * A menu row. Put an `ruby-icon` first and an `ruby-kbd` last; they line up.
 *
 * `disabled="soft"` keeps the row focusable so the arrow keys and screen readers still reach it,
 * as with a soft-disabled button. It is `aria-disabled`, and a click or Enter does nothing: the
 * row's own `(click)` does not run and the menu stays open.
 */
@Directive({
  selector: '[rubyMenuItem]',
  providers: [
    provideMenuItemState({ inherit: false }),
    provideRovingFocusItemState(),
    provideButtonState({ inherit: false }),
  ],
  host: { class: 'ruby-menu-item', '[attr.danger]': 'danger() ? "" : null' },
})
export class RubyMenuItem {
  readonly danger = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, {
    transform: (value: unknown): boolean | 'soft' =>
      value === 'soft' ? 'soft' : booleanAttribute(value),
  });
  // A dialog needs its trigger to stay mounted for focus return.
  readonly closeOnSelect = input(!inject(RubyDialogTrigger, { self: true, optional: true }), {
    transform: booleanAttribute,
  });

  constructor() {
    // The menu primitive treats any disabled row as inert, so a soft one goes in as enabled. Its
    // button state still learns 'soft' for aria-disabled, and this directive blocks the click.
    const hard = computed(() => this.disabled() === true);
    ngpMenuItem({ disabled: hard, closeOnSelect: this.closeOnSelect });
    ngpRovingFocusItem({ disabled: hard });
    const button = injectButtonState();
    effect(() => button().setDisabled(this.disabled()));
    // A capture listener on the row runs before its own `(click)` and the primitive's.
    const row: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const block = (event: Event) => {
      if (this.disabled() === 'soft') {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };
    row.addEventListener('click', block, { capture: true });
    inject(DestroyRef).onDestroy(() => row.removeEventListener('click', block, { capture: true }));
  }
}

/** A menu row that toggles. `[(checked)]`; the menu stays open. */
@Component({
  selector: '[rubyMenuItemCheckbox]',
  imports: [RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: NgpMenuItemCheckbox,
      inputs: ['ngpMenuItemCheckboxChecked: checked', 'ngpMenuItemCheckboxDisabled: disabled'],
      outputs: ['ngpMenuItemCheckboxCheckedChange: checkedChange'],
    },
  ],
  host: { class: 'ruby-menu-item ruby-menu-checkable' },
  template: `<span class="ruby-menu-check"><ruby-icon [icon]="check" /></span><ng-content />`,
})
export class RubyMenuItemCheckbox {
  protected readonly check = rubyCheck;
}

/** A group of radio rows. `[(value)]`. */
@Directive({
  selector: '[rubyMenuItemRadioGroup]',
  hostDirectives: [
    {
      directive: NgpMenuItemRadioGroup,
      inputs: ['ngpMenuItemRadioGroupValue: value'],
      outputs: ['ngpMenuItemRadioGroupValueChange: valueChange'],
    },
  ],
})
export class RubyMenuItemRadioGroup {}

/** One choice in a `rubyMenuItemRadioGroup`. The picked row shows its label in bold, and the highlight starts on it. */
@Component({
  selector: '[rubyMenuItemRadio]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: NgpMenuItemRadio,
      inputs: ['ngpMenuItemRadioValue: value', 'ngpMenuItemRadioDisabled: disabled'],
    },
  ],
  host: { class: 'ruby-menu-item ruby-menu-checkable' },
  template: `<ng-content />`,
})
export class RubyMenuItemRadio {}

@Directive({
  selector: '[rubyMenuLabel]',
  host: { '[attr.id]': 'id()' },
})
export class RubyMenuLabel {
  readonly id = input(uniqueId('ruby-menu-label'));
}

@Directive({
  selector: '[rubyMenuGroup]',
  host: { role: 'group', '[attr.aria-labelledby]': 'label()?.id() ?? null' },
})
export class RubyMenuGroup {
  protected readonly label = contentChild(RubyMenuLabel);
}

/** Groups sibling menu triggers so crossing between them transfers the open menu. */
@Component({
  selector: 'ruby-menubar',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: ':host { display: inline-flex; align-items: center; }',
  hostDirectives: [
    {
      directive: NgpMenuTriggerGroup,
      inputs: ['ngpMenuTriggerGroupSiblingTracking: siblingTracking'],
    },
  ],
  host: { role: 'group' },
})
export class RubyMenubar {}

export const RubyMenuImports = [
  RubyMenubar,
  RubyMenuLabel,
  RubyMenuGroup,
  RubyMenuTrigger,
  RubySubmenuTrigger,
  RubyContextMenuTrigger,
  RubyMenu,
  RubyContextMenu,
  RubyMenuItem,
  RubyMenuItemCheckbox,
  RubyMenuItemRadioGroup,
  RubyMenuItemRadio,
] as const;
