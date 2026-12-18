import { uniqueId } from 'ng-primitives/utils';
import { FocusMonitor } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  contentChild,
  afterRenderEffect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgpContextMenu, NgpContextMenuTrigger, injectContextMenuTriggerState, provideContextMenuConfig } from 'ng-primitives/context-menu';
import {
  NgpMenu,
  ngpMenuItem,
  provideMenuItemState,
  NgpMenuItemCheckbox,
  NgpMenuItemRadio,
  NgpMenuItemRadioGroup,
  NgpMenuTrigger,
  NgpMenuTriggerGroup,
  NgpSubmenuTrigger,
  injectSubmenuTriggerState,
  injectMenuTriggerState,
  provideMenuConfig,
} from 'ng-primitives/menu';
import { ngpRovingFocusItem, provideRovingFocusItemState } from 'ng-primitives/roving-focus';
import { NgpPlacement, injectOverlay } from 'ng-primitives/portal';
import { RubyIndicator } from '../foundations/indicator';
import { hoverZone } from '../foundations/interactions';
import { RUBY_DURATION, RUBY_EASE, RubyMotion, RubySpring } from '../foundations/motion/motion';
import { RubyLayer, RubyShape, RubyShapeAnimator, ShapeKind } from '../foundations/shape';
import { RubyBreakpoints } from '../services/breakpoints';
import { RubyIcon } from '../icons/icon';
import { rubyCheck } from '../icons/icons';
import { RubyDialogTrigger } from './dialog';
import { floatConfig, floatMotion, reopenOnClick, watchFloatOpen } from './float';
import { RubyFloatGlide } from './float-glide';
import { FusedPart, fusedPart, fusedShape } from './menu-fuse';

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
      if (!trigger.disabled() && trigger.triggers().includes('click')) this.show();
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
 * The submenu sits flush against the menu with its first row level with this one, so the two
 * surfaces fuse into one (see `ruby-menu`). On phones (below the `mobile` breakpoint) it opens under
 * its row instead, inside the menu, which makes room for it.
 */
@Directive({
  selector: '[rubySubmenuTrigger]',
  hostDirectives: [{ directive: NgpSubmenuTrigger, inputs: ['ngpSubmenuTrigger: rubySubmenuTrigger'] }],
  host: { class: 'ruby-menu-sub' },
})
export class RubySubmenuTrigger {
  /** The side the submenu opens on, from a desktop width up. */
  readonly placement = input<NgpPlacement>('right-start', { alias: 'rubySubmenuTriggerPlacement' });

  constructor() {
    const state = injectSubmenuTriggerState();
    const row: HTMLElement = inject(ElementRef).nativeElement;
    const inline = inject(RubyBreakpoints).isMobile;
    afterRenderEffect(() => {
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
      if (!surface) return;
      const pad = getComputedStyle(surface);
      state().setPlacement(this.placement());
      state().setOffset({ mainAxis: parseFloat(pad.paddingRight) || 0, alignmentAxis: -(parseFloat(pad.paddingTop) || 0) });
      state().setFlip(true);
    });
  }
}

/** Opens a context menu on right-click or long press, at the pointer. */
@Directive({
  selector: '[rubyContextMenuTrigger]',
  host: { '(pointerup)': 'onRelease($event)' },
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
  private readonly destroyRef = inject(DestroyRef);

  protected onRelease(event: PointerEvent): void {
    const win = (event.currentTarget as HTMLElement).ownerDocument.defaultView;
    if (!win || event.pointerType !== 'touch' || !this.state().open()) return;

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
    win.addEventListener('click', (click) => {
      cleanup();
      if (!click.detail || click.target !== event.target) return;
      click.preventDefault();
      click.stopImmediatePropagation();
    }, options);
  }

  constructor() {
    watchFloatOpen(() => this.state().open(), this.openChange);
  }

  show(): void {
    this.state().show();
  }

  hide(): void {
    this.state().hide();
  }
}

const ITEMS = '.ruby-menu-item';

/**
 * Menus whose triggers set a cooldown (breadcrumbs listing their siblings) are one box that glides
 * between those triggers. Without a cooldown a menu never replaces another at once, so it never glides.
 */
const glide = new RubyFloatGlide();

/** A submenu opened inside its parent's surface, in the gap its row makes under itself. */
interface InlineRoom {
  readonly row: HTMLElement;
  /** The submenu's own height. */
  readonly height: number;
  /** The gaps its own open submenus add to it. */
  nested: number;
  /** 0 closed … 1 open. */
  readonly spring: RubySpring;
  stop: () => void;
}

/**
 * The panel logic shared by `ruby-menu` and `ruby-context-menu`: one highlight that follows the pointer
 * (nearest item, so gaps are never dead) and keyboard focus, and springs between items; and the
 * fused surface, where every open submenu grows out of the root menu's shape instead of floating
 * as a second card.
 */
@Directive()
abstract class RubyMenuPanel {
  /** The highlighted item. */
  protected readonly active = signal<HTMLElement | null>(null);
  /** The surface's outline: this panel, plus the submenus fused into it when this is the root. */
  protected readonly surfaceShape: ShapeKind = (ctx) => fusedShape(ctx, this.surfaceEl().nativeElement, this.parts);

  private readonly rows = viewChild.required<ElementRef<HTMLElement>>('rows');
  private readonly clip = viewChild.required<ElementRef<HTMLElement>>('clip');
  private readonly surface = viewChild.required('surface', { read: RubyShape });
  private readonly surfaceEl = viewChild.required<ElementRef<HTMLElement>>('surface');
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private readonly overlay = injectOverlay();
  private readonly motion = inject(RubyMotion);
  private readonly animator = inject(RubyShapeAnimator);
  private readonly focusMonitor = inject(FocusMonitor);
  private readonly inline = inject(RubyBreakpoints).isMobile;
  private readonly parent = inject(RubyMenuPanel, { optional: true, skipSelf: true });
  /** Phones: the gap this submenu fills under its row in the parent (see `openInline`). */
  private room: InlineRoom | null = null;
  /** Replays the rows' arrival when a submenu grows back after a cancelled close. */
  private arrival: (() => void) | null = null;
  /** The menu whose surface draws the whole chain of open submenus. */
  private readonly root: RubyMenuPanel = this.parent?.root ?? this;
  /** Submenus fused into this (root) panel, open or folding away. */
  private readonly parts: FusedPart[] = [];

  /** Call from the subclass constructor. */
  protected setup(fromTrigger: boolean): void {
    const host = this.host;
    let part: FusedPart | null = null;
    const glideIn = glide.track({
      surface: () => this.surfaceEl().nativeElement,
      clip: () => this.clip().nativeElement,
      body: () => this.rows().nativeElement,
    });
    floatMotion({
      fromTrigger,
      enter: (h) => {
        if (this.parent && this.inline()) return this.openInline();
        part = this.fuse();
        return !!part || glideIn(h);
      },
    });
    afterRenderEffect(() => {
      this.overlay.position();
      if (part) this.root.surface().redraw();
    });
    // A submenu reopened during its exit is the same instance again, so it grows back.
    let closing = false;
    let focusWasInside = false;
    afterRenderEffect(() => {
      if (this.overlay.isClosing() === closing) return;
      closing = !closing;
      focusWasInside = closing && !!host.ownerDocument.activeElement?.closest('.ruby-menu');
      if (part) this.root.fold(part, closing);
      if (closing) return this.closeInline();
      if (this.room) this.slideRoom(1, RUBY_DURATION.enter);
    });
    // The exit's fade ends the moment ng-primitives drops data-exit, so the rows arrive again as
    // the surface grows back; observed rather than an effect, which would show them for a frame.
    const exit = new MutationObserver(() => !host.hasAttribute('data-exit') && this.arrival?.());
    exit.observe(host, { attributes: true, attributeFilter: ['data-exit'] });
    // At Instant the exit takes no time, so the submenu can be gone before the effect above sees it close.
    this.destroyRef.onDestroy(() => {
      if (part) this.root.fold(part, true);
      this.closeInline();
      if (!this.parent && focusWasInside) this.returnFocus();
      exit.disconnect();
    });

    // Keep the highlight on a submenu's trigger while the pointer is inside that submenu.
    const settle = () => this.active.set(host.querySelector<HTMLElement>(`${ITEMS}[aria-expanded="true"]`));
    const onFocus = (e: FocusEvent) => {
      // Only keyboard focus moves the highlight; ng-primitives also focuses a submenu's first row
      // when the pointer opens it, which would light up a row the pointer isn't on.
      const item = (e.target as HTMLElement).closest<HTMLElement>(ITEMS);
      if (item && host.contains(item) && item.matches(':focus-visible')) {
        this.active.set(item);
        const rows = this.rows().nativeElement;
        if (rows.scrollHeight > rows.clientHeight) item.scrollIntoView({ block: 'nearest' });
      }
    };
    host.addEventListener('focusin', onFocus);
    let zone: ReturnType<typeof hoverZone> | null = null;
    afterNextRender(() => {
      zone = hoverZone(host, ITEMS, (item) => {
        if (!item) return settle();
        this.active.set(item);
        if (document.activeElement !== item) item.focus({ preventScroll: true });
      });
      // A radio group opens with the highlight on its picked row, like the select's list.
      const picked = host.querySelector<HTMLElement>('[rubyMenuItemRadio][data-checked]');
      if (picked && !this.active()) this.active.set(picked);
    });
    this.destroyRef.onDestroy(() => {
      zone?.destroy();
      host.removeEventListener('focusin', onFocus);
    });
  }

  /**
   * Root only: ng-primitives returns focus to the trigger unless focus has left the menu, and once a
   * submenu is torn down first its focused row no longer counts as inside, so an Escape from a
   * hovered submenu dropped focus on the page. Catch that case once the rows are gone.
   */
  private returnFocus(): void {
    const trigger = this.overlay.triggerInjector.get(ElementRef, null)?.nativeElement;
    const origin = this.overlay.closeOrigin();
    setTimeout(() => {
      const active = document.activeElement;
      if (active && active !== document.body) return;
      if (trigger instanceof HTMLElement && trigger.isConnected) this.focusMonitor.focusVia(trigger, origin, { preventScroll: true });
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
    const from = row.getBoundingClientRect();
    const offset = `translateX(${-6 * (Math.sign(own.left - from.left) || 1)}px)`;
    this.arrival = () => this.arrive(row, offset);
    this.arrival();
    return part;
  }

  /**
   * Phones: opens this submenu inside its parent's surface. The parent's row makes room under
   * itself and the submenu unrolls into the gap, so the menu just gets taller.
   */
  private openInline(): boolean {
    const row = this.overlay.triggerInjector.get(ElementRef, null)?.nativeElement;
    if (!this.parent || !(row instanceof HTMLElement)) return false;
    const host = this.host;
    host.setAttribute('data-fused', '');
    host.setAttribute('data-inline', '');
    host.style.setProperty('--menu-inline-width', `${row.offsetWidth}px`);
    this.room = { row, height: host.offsetHeight, nested: 0, spring: new RubySpring(0), stop: () => {} };
    this.slideRoom(1, RUBY_DURATION.enter);
    this.arrival = () => this.arrive(row, 'translateY(-6px)');
    this.arrival();
    return true;
  }

  /** Phones: folds the gap under the row away again, unless the whole menu is leaving as one piece. */
  private closeInline(): void {
    const room = this.room;
    if (!room || room.spring.target === 0 || this.root.overlay.isClosing()) return;
    this.slideRoom(0, RUBY_DURATION.move, () => room.row.style.removeProperty('margin-bottom'));
  }

  private slideRoom(target: number, base: number, done?: () => void): void {
    const room = this.room!;
    room.stop();
    room.spring.to(target, this.motion.ms(base), performance.now());
    room.stop = this.animator.drive(
      (now) => {
        this.layoutRoom(now);
        if (!room.spring.settled(now)) return true;
        done?.();
        return false;
      },
      () => [this.root.surface()],
    );
  }

  /**
   * Writes the gap under the row and the part of this submenu that shows in it, then passes the
   * gap up: the parent is that much taller, so a parent that is itself inline grows its own gap.
   */
  private layoutRoom(now: number): void {
    const room = this.room!;
    const p = room.spring.at(now);
    const gap = p * (room.height + room.nested);
    room.row.style.marginBottom = `${gap}px`;
    this.host.style.clipPath = p < 1 ? `inset(0 0 ${room.height + room.nested - gap}px 0)` : '';
    const up = this.parent?.room;
    if (!up) return;
    up.nested = gap;
    this.parent!.layoutRoom(now);
  }

  /**
   * Each row of a submenu arrives once the surface has grown under it: the row level with the
   * trigger first, the others by their distance from it, travelling the way the surface grew.
   */
  private arrive(trigger: HTMLElement, offset: string): void {
    if (this.motion.instant()) return;
    const from = trigger.getBoundingClientRect();
    const duration = this.motion.ms(RUBY_DURATION.enter);
    [...this.rows().nativeElement.children]
      .filter((el) => !(el instanceof SVGElement))
      .forEach((el) => {
        const r = el.getBoundingClientRect();
        const rows = Math.abs(r.top + r.height / 2 - (from.top + from.height / 2)) / from.height;
        el.animate([{ opacity: 0, transform: offset }, { opacity: 1, transform: 'none' }], {
          duration: duration * 0.6,
          delay: duration * Math.min(0.6, 0.25 + 0.12 * rows),
          easing: RUBY_EASE.out,
          fill: 'backwards',
        });
      });
  }

  /** Root only: adds a submenu to the surface and grows it out of its row. */
  private grow(row: HTMLElement, panel: HTMLElement): FusedPart {
    const part = fusedPart(row, panel);
    this.parts.push(part);
    const shape = this.surface();
    shape.setVars({ [part.progress]: 0 });
    shape.animateTo({ [part.progress]: 1 }, { duration: RUBY_DURATION.enter });
    // Draw the first frame now: the submenu's own paint is already off.
    shape.redraw();
    return part;
  }

  /**
   * Root only: folds a closing submenu back into its row, then forgets it; or grows it out again
   * when its close is cancelled.
   */
  private fold(part: FusedPart, away: boolean): void {
    // When the whole menu closes, the surface leaves as one piece.
    if (this.overlay.isClosing() || part.folding === away) return;
    part.folding = away;
    const shape = this.surface();
    if (!away) {
      shape.animateTo({ [part.progress]: 1 }, { duration: RUBY_DURATION.enter });
      return;
    }
    const forget = () => {
      const at = this.parts.indexOf(part);
      if (!part.folding || at < 0) return;
      this.parts.splice(at, 1);
      shape.setVars({ [part.progress]: null });
    };
    // At Instant the submenu is already gone; a fold settling next frame would show its empty outline once.
    if (this.motion.instant()) {
      forget();
      shape.redraw();
      return;
    }
    shape.animateTo({ [part.progress]: 0 }, { duration: RUBY_DURATION.move, bounce: 0 }).then(forget);
  }
}

const PANEL_TEMPLATE = `
  <div #surface class="ruby-float-surface ruby-menu-surface" [rubyShape]="surfaceShape" rubyLayer="1">
    <div #clip class="ruby-menu-clip">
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

/** A menu row. Put an `ruby-icon` first and an `ruby-kbd` last; they line up. */
@Directive({
  selector: '[rubyMenuItem]',
  providers: [provideMenuItemState({ inherit: false }), provideRovingFocusItemState()],
  host: { class: 'ruby-menu-item', '[attr.danger]': 'danger() ? "" : null' },
})
export class RubyMenuItem {
  readonly danger = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  // A dialog needs its trigger to stay mounted for focus return.
  readonly closeOnSelect = input(!inject(RubyDialogTrigger, { self: true, optional: true }), { transform: booleanAttribute });

  constructor() {
    ngpMenuItem({ disabled: this.disabled, closeOnSelect: this.closeOnSelect });
    ngpRovingFocusItem({ disabled: this.disabled });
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
  hostDirectives: [{ directive: NgpMenuItemRadio, inputs: ['ngpMenuItemRadioValue: value', 'ngpMenuItemRadioDisabled: disabled'] }],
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
    { directive: NgpMenuTriggerGroup, inputs: ['ngpMenuTriggerGroupSiblingTracking: siblingTracking'] },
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
