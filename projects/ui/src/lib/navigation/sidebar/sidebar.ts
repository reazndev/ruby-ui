import { FocusTrapFactory } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NgpCollapsibleContent, NgpCollapsibleTrigger, ngpCollapsible, provideCollapsibleState } from 'ng-primitives/collapsible';
import { NgpRovingFocusItem, ngpRovingFocusGroup, provideRovingFocusGroupState } from 'ng-primitives/roving-focus';
import { RuShape } from '../../foundations/shape/shape';
import { ShapeKind } from '../../foundations/shape/kinds';
import { RuIndicator } from '../../foundations/indicator/indicator';
import { hoverZone } from '../../foundations/interactions/hover-zone';
import { RuIcon } from '../../icons/icon';
import { RuIconData } from '../../icons/format';
import { ruChevronDown, ruPanelLeft, ruX } from '../../icons/icons';
import { RU_DURATION, RuMotion } from '../../foundations/motion/motion';
import { motionBlur } from '../../foundations/motion/effects';
import { RuBreakpoints } from '../../services/breakpoints';
import { RuScrollLock } from '../../services/scroll-lock';
import { shapeFollower } from '../shared/follow';
import { sideTabsShape } from '../shared/shapes';

/**
 * - `raised`: the active item is a +1 pill that slides between items.
 * - `joined`: the active item melts into the content panel with two concave corners.
 * - `marker`: no fill; a ruby marker slides along the left edge and the label turns ruby.
 */
export type RuSidebarVariant = 'raised' | 'joined' | 'marker';

/** A titled group of items that folds away (ng-primitives collapsible). */
@Component({
  selector: 'ru-sidebar-section',
  imports: [NgpCollapsibleTrigger, NgpCollapsibleContent, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideCollapsibleState()],
  template: `
    @if (label()) {
      <button class="ru-side-heading" ngpCollapsibleTrigger>
        <span>{{ label() }}</span><ru-icon [icon]="chevron" />
      </button>
    }
    <div class="ru-side-body" ngpCollapsibleContent><ng-content /></div>
  `,
  host: { class: 'ru-side-section' },
})
export class RuSidebarSection {
  readonly label = input<string>();
  /** Open by default; two-way bindable. */
  readonly open = model(true);
  protected readonly chevron = ruChevronDown;

  constructor() {
    ngpCollapsible({ open: this.open, onOpenChange: (open) => this.open.set(open) });
  }
}

/** A sidebar destination: icon, label and an optional count. Works on `a` and `button`. */
@Component({
  selector: 'a[ruSidebarItem], button[ruSidebarItem]',
  imports: [RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [NgpRovingFocusItem],
  template: `
    @if (icon(); as icon) {
      <ru-icon [icon]="icon" />
    }
    <span class="ru-side-label">{{ label() }}</span>
    @if (badge()) {
      <span class="ru-side-badge">{{ badge() }}</span>
    }
  `,
  host: {
    class: 'ru-side-item',
    '[attr.aria-current]': 'active() ? "page" : null',
    '[attr.data-active]': 'active() ? "" : null',
    '[attr.title]': 'label()',
  },
})
export class RuSidebarItem {
  readonly label = input.required<string>();
  readonly icon = input<RuIconData>();
  readonly badge = input<string | number>();
  readonly active = input(false, { transform: booleanAttribute });
  readonly el: HTMLElement = inject(ElementRef).nativeElement;
  readonly section = inject(RuSidebarSection, { optional: true });
}

/** Bubbles from a `ruSidebarTrigger` up to its sidebar. */
const OPEN_EVENT = 'ru-sidebar-open';

/**
 * Opens the sidebar's drawer on phones. Put it anywhere in the main content, usually in a top bar;
 * it hides itself whenever the sidebar is not in drawer mode.
 *
 *   <button ruIconButton ruSidebarTrigger [icon]="ruMenu" aria-label="Open navigation"></button>
 */
@Directive({
  selector: '[ruSidebarTrigger]',
  host: { class: 'ru-side-trigger', 'aria-haspopup': 'dialog', '(click)': 'open($event)' },
})
export class RuSidebarTrigger {
  private readonly el: HTMLElement = inject(ElementRef).nativeElement;

  // An event, not DI: the trigger is usually projected through other components, so the sidebar
  // is not among its injectors. A click from Enter or Space has detail 0.
  protected open(click: MouseEvent): void {
    this.el.dispatchEvent(new CustomEvent<RuSidebarOpen>(OPEN_EVENT, { bubbles: true, detail: { keyboard: click.detail === 0 } }));
  }
}

interface RuSidebarOpen {
  readonly keyboard: boolean;
}

/**
 * Below the shell breakpoint (760px):
 * - `drawer`: the sidebar leaves the screen and opens as a drawer from the left (`ruSidebarTrigger`).
 * - `rail`: the sidebar stays as its icon rail.
 */
export type RuSidebarMobile = 'drawer' | 'rail';

/**
 * An app sidebar with sections, a sliding active item and a collapse toggle, next to the main
 * content. Arrow keys, Home and End move between items (ng-primitives roving focus).
 *
 * The app chrome behind the sidebar is one step down (field tone) and the main panel is ground,
 * so +1 cards inside it stay one step up. On phones the sidebar becomes a drawer: focus stays
 * inside while it is open, and Escape, the scrim or picking an item closes it.
 *
 *   <ru-sidebar variant="joined" [(collapsed)]="collapsed">
 *     <span ruSidebarHeader>Acme</span>
 *     <ru-sidebar-section label="Workspace">
 *       <a ruSidebarItem label="Inbox" [icon]="ruInbox" badge="4" active></a>
 *     </ru-sidebar-section>
 *     <div ruSidebarMain>
 *       <button ruIconButton ruSidebarTrigger [icon]="ruMenu" aria-label="Open navigation"></button>
 *       …
 *     </div>
 *   </ru-sidebar>
 */
@Component({
  selector: 'ru-sidebar',
  imports: [RuIndicator, RuShape, RuIcon],
  providers: [provideRovingFocusGroupState()],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './sidebar.scss',
  hostDirectives: [RuShape],
  template: `
    <div class="ru-side-frame" [ruShape]="kind()" [ruShapeTarget]="joinedPanel() ? thumb : null">
      @if (drawer()) {
        <div class="ru-side-scrim" aria-hidden="true" (click)="setOpen(false)"></div>
      }
      <aside
        #aside
        class="ru-side"
        ruShape
        [attr.role]="drawerOpen() ? 'dialog' : null"
        [attr.aria-modal]="drawerOpen() ? 'true' : null"
        [attr.aria-label]="drawerOpen() ? label() : null"
        (keydown.escape)="drawerOpen() && setOpen(false)"
      >
        <div class="ru-side-top">
          <ng-content select="[ruSidebarHeader]" />
          @if (drawer()) {
            <button class="ru-side-toggle" type="button" aria-label="Close navigation" (click)="setOpen(false)">
              <ru-icon [icon]="close" />
            </button>
          } @else if (!forcedRail()) {
            <button class="ru-side-toggle" type="button" [attr.aria-label]="collapsed() ? 'Expand sidebar' : 'Collapse sidebar'" [attr.aria-expanded]="!collapsed()" (click)="collapsed.set(!collapsed())">
              <ru-icon [icon]="panel" />
            </button>
          }
        </div>
        <nav #nav class="ru-side-nav" [attr.aria-label]="label()" (click)="picked($event)">
          <span #thumb class="ru-side-thumb" ruShape [ruIndicator]="activeEl()"></span>
          <ng-content />
        </nav>
      </aside>
      <div class="ru-side-main" ruShape><ng-content select="[ruSidebarMain]" /></div>
    </div>
  `,
  host: {
    class: 'ru-sidebar',
    '[attr.data-variant]': 'variant()',
    '[attr.data-collapsed]': 'rail() ? "" : null',
    '[attr.data-mobile]': 'narrow() ? mobile() : null',
    '[attr.data-open]': 'drawerOpen() ? "" : null',
    '(ru-sidebar-open)': 'openFrom($event)',
  },
})
export class RuSidebar {
  readonly variant = input<RuSidebarVariant>('raised');
  readonly collapsed = model(false);
  readonly label = input('Sidebar');
  readonly mobile = input<RuSidebarMobile>('drawer');
  /** Whether the phone drawer is open. */
  readonly open = model(false);

  protected readonly panel = ruPanelLeft;
  protected readonly close = ruX;
  private readonly motion = inject(RuMotion);
  private readonly scrollLock = inject(RuScrollLock);
  private readonly traps = inject(FocusTrapFactory);
  private readonly injector = inject(Injector);
  protected readonly narrow = inject(RuBreakpoints).isNarrowShell;
  private readonly items = contentChildren(RuSidebarItem, { descendants: true });
  private readonly frame = viewChild.required(RuShape);
  private readonly aside = viewChild.required<ElementRef<HTMLElement>>('aside');
  private readonly thumb = viewChild.required<ElementRef<HTMLElement>>('thumb');
  private readonly nav = viewChild.required<ElementRef<HTMLElement>>('nav');
  private readonly follow = shapeFollower(this.frame, () => [this.thumb().nativeElement, this.aside().nativeElement]);
  protected readonly drawer = computed(() => this.narrow() && this.mobile() === 'drawer');
  protected readonly drawerOpen = computed(() => this.drawer() && this.open());
  protected readonly forcedRail = computed(() => this.narrow() && this.mobile() === 'rail');
  /** Shown as the icon rail: collapsed by the user on wide screens, or the phone rail. */
  protected readonly rail = computed(() => this.forcedRail() || (!this.drawer() && this.collapsed()));
  /** The joined panel needs the sidebar beside it; the drawer leaves the panel on its own. */
  protected readonly joinedPanel = computed(() => this.variant() === 'joined' && !this.drawer());
  protected readonly kind = computed<ShapeKind>(() => (this.joinedPanel() ? sideTabsShape : () => null));
  /** The active item, unless its section is folded away. */
  protected readonly activeEl = computed(
    () => this.items().find((i) => i.active() && i.section?.open() !== false)?.el ?? null,
  );
  /** Where focus goes back to when the drawer closes. */
  private opener: HTMLElement | null = null;
  private openedByKeyboard = true;

  constructor() {
    // On the host, so the projected items (declared in the parent template) find the group.
    ngpRovingFocusGroup({ orientation: signal('vertical') });
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const zone = hoverZone(this.nav().nativeElement, '.ru-side-item');
      destroyRef.onDestroy(() => zone.destroy());
    });
    afterRenderEffect(() => {
      this.activeEl();
      this.rail();
      this.variant();
      this.drawer();
      untracked(this.follow);
    });
    // Leaving the phone layout closes the drawer, so it doesn't pop open when the window narrows again.
    effect(() => {
      if (!this.drawer()) untracked(() => this.open.set(false));
    });
    effect((onCleanup) => {
      if (!this.drawerOpen()) return;
      const aside = untracked(this.aside).nativeElement;
      // lock() reads its own counter; tracked, this effect would re-run on every lock.
      const release = untracked(() => this.scrollLock.lock());
      const trap = this.traps.create(aside);
      // Opened with the pointer, focus moves in quietly; from the keyboard, the ring shows where it went.
      const focusVisible = this.openedByKeyboard;
      afterNextRender(
        () => (untracked(this.activeEl) ?? aside.querySelector<HTMLElement>('.ru-side-item'))?.focus({ focusVisible } as FocusOptions),
        { injector: this.injector },
      );
      onCleanup(() => {
        release();
        trap.destroy();
        if (this.opener?.isConnected) this.opener.focus();
        this.opener = null;
      });
    });
  }

  /** Opens or closes the drawer with a sideways motion blur. */
  setOpen(open: boolean): void {
    if (open === this.open()) return;
    motionBlur(this.aside().nativeElement, this.motion.ms(RU_DURATION.enter), 4, 'x');
    this.open.set(open);
  }

  protected openFrom(event: Event): void {
    if (!this.drawer()) return;
    this.opener = event.target as HTMLElement;
    this.openedByKeyboard = (event as CustomEvent<RuSidebarOpen>).detail.keyboard;
    this.setOpen(true);
  }

  /** Picking a destination in the drawer closes it. */
  protected picked(event: Event): void {
    if (this.drawerOpen() && (event.target as Element).closest('.ru-side-item')) this.setOpen(false);
  }
}

export const RU_SIDEBAR = [RuSidebar, RuSidebarSection, RuSidebarItem, RuSidebarTrigger] as const;
