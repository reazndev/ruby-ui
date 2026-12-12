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
import {
  NgpRovingFocusGroupStateToken,
  injectRovingFocusGroupState,
  ngpRovingFocusGroup,
  ngpRovingFocusItem,
  provideRovingFocusGroupState,
  provideRovingFocusItemState,
} from 'ng-primitives/roving-focus';
import { RuShape } from '../../foundations/shape/shape';
import { RuIndicator } from '../../foundations/indicator/indicator';
import { hoverZone } from '../../foundations/interactions/hover-zone';
import { RuIcon } from '../../icons/icon';
import { RuIconData } from '../../icons/format';
import { ruChevronDown, ruPanelLeft, ruX } from '../../icons/icons';
import { RuIconButton } from '../../actions/button';
import { RU_DURATION, RuMotion } from '../../foundations/motion/motion';
import { motionBlur } from '../../foundations/motion/effects';
import { RuBreakpoints } from '../../services/breakpoints';
import { RuScrollLock } from '../../services/scroll-lock';
import { RuScrollFade } from '../../layout/scroll-fade';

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
  providers: [
    provideRovingFocusItemState(),
    { provide: NgpRovingFocusGroupStateToken, useFactory: () => inject(RuSidebar).focusGroup },
  ],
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
  /** @internal */
  readonly focusItem: ReturnType<typeof ngpRovingFocusItem> = ngpRovingFocusItem({
    disabled: computed(() => this.section?.open() === false),
  });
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
 * An app sidebar with sections, a sunken active item that slides between items and a collapse toggle, next to the main
 * content. Arrow keys, Home and End move between items (ng-primitives roving focus).
 *
 * The app chrome behind the sidebar is one step down (field tone) and the main panel is ground,
 * so −1 cards inside it sink one step again. On phones the sidebar becomes a drawer: focus stays
 * inside while it is open, and Escape, the scrim or picking an item closes it.
 *
 *   <ru-sidebar [(collapsed)]="collapsed">
 *     <span ruSidebarHeader>Ruby Labs</span>
 *     <ru-field ruSidebarTop>…</ru-field>
 *     <ru-sidebar-section label="Workspace">
 *       <a ruSidebarItem label="Inbox" [icon]="ruInbox" badge="4" active></a>
 *     </ru-sidebar-section>
 *     <div ruSidebarFooter>…</div>
 *     <div ruSidebarMain>
 *       <button ruIconButton ruSidebarTrigger [icon]="ruMenu" aria-label="Open navigation"></button>
 *       …
 *     </div>
 *   </ru-sidebar>
 */
@Component({
  selector: 'ru-sidebar',
  imports: [RuIndicator, RuShape, RuIconButton, RuScrollFade],
  // Only sidebar items join this group. Projected controls in the main panel keep their own.
  viewProviders: [provideRovingFocusGroupState({ inherit: false })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './sidebar.scss',
  hostDirectives: [RuShape],
  template: `
    <div class="ru-side-frame">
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
            <button ruIconButton round size="lg" class="ru-side-toggle" [icon]="close" aria-label="Close navigation" (click)="setOpen(false)"></button>
          } @else if (collapsible() && !forcedRail()) {
            <button ruIconButton round size="sm" class="ru-side-toggle" [icon]="panel" [aria-label]="collapsed() ? 'Expand sidebar' : 'Collapse sidebar'" [attr.aria-expanded]="!collapsed()" (click)="collapsed.set(!collapsed())"></button>
          }
        </div>
        <ng-content select="[ruSidebarTop]" />
        <nav #nav class="ru-side-nav" ruScrollFade="y" [attr.aria-label]="label()" (click)="picked($event)">
          <div class="ru-side-track">
            @if (activeEl(); as active) {
              <span class="ru-side-thumb" ruShape [ruIndicator]="active"></span>
            }
            <ng-content />
          </div>
        </nav>
        <ng-content select="[ruSidebarFooter]" />
      </aside>
      <div class="ru-side-main" ruShape><ng-content select="[ruSidebarMain]" /></div>
    </div>
  `,
  host: {
    class: 'ru-sidebar',
    '[attr.data-collapsed]': 'rail() ? "" : null',
    '[attr.data-mobile]': 'narrow() ? mobile() : null',
    '[attr.data-open]': 'drawerOpen() ? "" : null',
    '(ru-sidebar-open)': 'openFrom($event)',
  },
})
export class RuSidebar {
  /** @internal */
  readonly focusGroup: ReturnType<typeof injectRovingFocusGroupState> = injectRovingFocusGroupState();
  readonly collapsed = model(false);
  /** Shows the collapse toggle on wide screens. Turn it off when the items have no icons, so the rail would be empty. */
  readonly collapsible = input(true, { transform: booleanAttribute });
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
  private readonly aside = viewChild.required<ElementRef<HTMLElement>>('aside');
  private readonly nav = viewChild.required<ElementRef<HTMLElement>>('nav');
  protected readonly drawer = computed(() => this.narrow() && this.mobile() === 'drawer');
  protected readonly drawerOpen = computed(() => this.drawer() && this.open());
  protected readonly forcedRail = computed(() => this.narrow() && this.mobile() === 'rail');
  /** Shown as the icon rail: collapsed by the user on wide screens, or the phone rail. */
  protected readonly rail = computed(() => this.forcedRail() || (!this.drawer() && this.collapsible() && this.collapsed()));
  private readonly visibleItems = computed(() => this.items().filter((item) => !item.focusItem.disabled()));
  protected readonly activeEl = computed(() => this.visibleItems().find((item) => item.active())?.el ?? null);
  /** Where focus goes back to when the drawer closes. */
  private opener: HTMLElement | null = null;
  private openedByKeyboard = true;

  constructor() {
    const group = ngpRovingFocusGroup({ orientation: signal('vertical'), inherit: false });
    // Folding the current tab stop must leave a visible link reachable without stealing focus.
    effect(() => {
      const items = this.visibleItems();
      const current = group.activeItem();
      if (items.length && !items.some((item) => item.focusItem.id() === current)) {
        group.setTabStop(items[0].focusItem.id());
      }
    });
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const zone = hoverZone(this.nav().nativeElement, '.ru-side-heading, .ru-side-item:not(.ru-side-body[data-closed] *)');
      destroyRef.onDestroy(() => zone.destroy());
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
        () => (untracked(this.activeEl) ?? untracked(this.visibleItems)[0]?.el)?.focus({ focusVisible } as FocusOptions),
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
    // A sidebar nested in another one's main panel opens alone.
    event.stopPropagation();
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
