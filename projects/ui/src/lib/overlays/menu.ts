import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  inject,
  signal,
  viewChild,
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
  injectSubmenuTriggerState,
  provideMenuConfig,
} from 'ng-primitives/menu';
import { injectOverlay } from 'ng-primitives/portal';
import { RuIndicator } from '../foundations/indicator';
import { hoverZone } from '../foundations/interactions';
import { RU_BOUNCE, RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { RuLayer, RuShape, ShapeKind } from '../foundations/shape';
import { RuIcon } from '../icons/icon';
import { ruCheck } from '../icons/icons';
import { floatMotion } from './float';
import { FusedPart, fusedPart, fusedShape } from './menu-fuse';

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

/**
 * Opens a submenu from a menu item on hover intent, ArrowRight or Enter. Put it next to `ruMenuItem`.
 * The submenu sits flush against the menu with its first row level with this one, so the two
 * surfaces fuse into one (see `ru-menu`).
 */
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
export class RuSubmenuTrigger {
  constructor() {
    const state = injectSubmenuTriggerState();
    const row: HTMLElement = inject(ElementRef).nativeElement;
    // The row is inset by the menu's padding; step out by as much so the panels touch, and along by
    // as much so the submenu's first row (or last, when floating-ui aligns it to the end) lines up
    // with this one.
    afterNextRender(() => {
      const surface = row.closest('.ru-float-surface');
      if (!surface) return;
      const pad = getComputedStyle(surface);
      state().setOffset({ mainAxis: parseFloat(pad.paddingRight) || 0, alignmentAxis: -(parseFloat(pad.paddingTop) || 0) });
    });
  }
}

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
 * (nearest item, so gaps are never dead) and keyboard focus, and springs between items; and the
 * fused surface, where every open submenu grows out of the root menu's shape instead of floating
 * as a second card.
 */
@Directive()
abstract class RuMenuPanel {
  /** The highlighted item. */
  protected readonly active = signal<HTMLElement | null>(null);
  /** The surface's outline: this panel, plus the submenus fused into it when this is the root. */
  protected readonly surfaceShape: ShapeKind = (ctx) => fusedShape(ctx, this.surfaceEl().nativeElement, this.parts);

  private readonly surface = viewChild.required('surface', { read: RuShape });
  private readonly surfaceEl = viewChild.required<ElementRef<HTMLElement>>('surface');
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private readonly overlay = injectOverlay();
  private readonly motion = inject(RuMotion);
  private readonly parent = inject(RuMenuPanel, { optional: true, skipSelf: true });
  /** The menu whose surface draws the whole chain of open submenus. */
  private readonly root: RuMenuPanel = this.parent?.root ?? this;
  /** Submenus fused into this (root) panel, open or folding away. */
  private readonly parts: FusedPart[] = [];

  /** Call from the subclass constructor. */
  protected setup(fromTrigger: boolean): void {
    const host = this.host;
    let part: FusedPart | null = null;
    floatMotion({
      fromTrigger,
      enter: () => {
        part = this.fuse();
        return !!part;
      },
    });
    afterRenderEffect(() => {
      this.overlay.position();
      if (part) this.root.surface().redraw();
    });
    afterRenderEffect(() => {
      if (part && this.overlay.isClosing()) this.root.unfuse(part);
    });
    // At Instant the exit takes no time, so the submenu can be gone before the effect above sees it close.
    this.destroyRef.onDestroy(() => part && this.root.unfuse(part));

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

  /**
   * Hands this submenu's surface to the root menu, which grows it out of the row that opened it.
   * A submenu that had to overlap the chain (no room on either side) keeps its own card.
   */
  private fuse(): FusedPart | null {
    const row = this.overlay.triggerInjector.get(ElementRef, null)?.nativeElement;
    if (!this.parent || !(row instanceof HTMLElement)) return null;
    const panel = this.surfaceEl().nativeElement;
    const own = panel.getBoundingClientRect();
    const chain = [this.root.surfaceEl().nativeElement, ...this.root.parts.map((p) => p.panel)]
      .filter((el) => el.isConnected)
      .map((el) => el.getBoundingClientRect());
    if (chain.some((r) => Math.min(r.right, own.right) - Math.max(r.left, own.left) > 1)) return null;

    this.host.setAttribute('data-fused', '');
    const part = this.root.grow(row, panel);
    if (!this.motion.instant()) {
      // Each row arrives once the surface has grown under it: the row level with the trigger first,
      // the others by their distance from it, travelling the way the surface grew.
      const from = row.getBoundingClientRect();
      const side = Math.sign(own.left - from.left) || 1;
      const duration = this.motion.ms(RU_DURATION.enter);
      [...panel.children]
        .filter((el) => !(el instanceof SVGElement))
        .forEach((el) => {
          const r = el.getBoundingClientRect();
          const rows = Math.abs(r.top + r.height / 2 - (from.top + from.height / 2)) / from.height;
          el.animate([{ opacity: 0, transform: `translateX(${-6 * side}px)` }, { opacity: 1, transform: 'none' }], {
            duration: duration * 0.6,
            delay: duration * Math.min(0.6, 0.25 + 0.12 * rows),
            easing: RU_EASE.out,
            fill: 'backwards',
          });
        });
    }
    return part;
  }

  /** Root only: adds a submenu to the surface and grows it out of its row. */
  private grow(row: HTMLElement, panel: HTMLElement): FusedPart {
    const part = fusedPart(row, panel);
    this.parts.push(part);
    const shape = this.surface();
    shape.setVars({ [part.progress]: 0 });
    shape.animateTo({ [part.progress]: 1 }, { duration: RU_DURATION.enter, bounce: RU_BOUNCE.calm });
    // Draw the first frame now: the submenu's own paint is already off.
    shape.redraw();
    return part;
  }

  /** Root only: folds a closing submenu back into its row, then forgets it. */
  private unfuse(part: FusedPart): void {
    // When the whole menu closes, the surface leaves as one piece.
    if (this.overlay.isClosing()) return;
    const shape = this.surface();
    shape.animateTo({ [part.progress]: 0 }, { duration: RU_DURATION.move, bounce: 0 }).then(() => {
      const at = this.parts.indexOf(part);
      if (at < 0) return;
      this.parts.splice(at, 1);
      shape.setVars({ [part.progress]: null });
    });
  }
}

const PANEL_TEMPLATE = `
  <div #surface class="ru-float-surface ru-menu-surface" [ruShape]="surfaceShape" ruLayer="2">
    @if (active(); as item) {
      <span class="ru-menu-highlight" [ruIndicator]="item" ruShape></span>
    }
    <ng-content />
  </div>
`;

/**
 * A dropdown menu on layer +2: icons, shortcuts, submenus, checkable items and one sliding
 * highlight pill instead of a fill per item.
 *
 * An open submenu is part of the same surface: it grows out of the row that opened it, and the two
 * panels share one outline with concave joins where their edges step, one fill and one shadow.
 * It works on either side and wherever floating-ui shifts the submenu; a submenu that has to
 * overlap the menu (no room on either side) floats as its own card.
 *
 *   <ru-menu>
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
  providers: [{ provide: RuMenuPanel, useExisting: RuMenu }],
  host: { class: 'ru-menu ru-float' },
  template: PANEL_TEMPLATE,
  styleUrl: './menu.scss',
})
export class RuMenu extends RuMenuPanel {
  constructor() {
    super();
    this.setup(true);
  }
}

/** The panel of a context menu. It grows from the pointer; items, submenus and looks are the same as `ru-menu`. */
@Component({
  selector: 'ru-context-menu',
  imports: [RuShape, RuLayer, RuIndicator],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpContextMenu],
  providers: [{ provide: RuMenuPanel, useExisting: RuContextMenu }],
  host: { class: 'ru-menu ru-float' },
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
