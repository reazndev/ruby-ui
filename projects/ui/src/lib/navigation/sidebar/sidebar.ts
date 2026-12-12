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
import { RubyShape } from '../../foundations/shape/shape';
import { RubyIndicator } from '../../foundations/indicator/indicator';
import { hoverZone } from '../../foundations/interactions/hover-zone';
import { RubyIcon } from '../../icons/icon';
import { RubyIconData } from '../../icons/format';
import { rubyChevronDown, rubyPanelLeft, rubyX } from '../../icons/icons';
import { RubyIconButton } from '../../actions/button';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';
import { motionBlur } from '../../foundations/motion/effects';
import { RubyBreakpoints } from '../../services/breakpoints';
import { RubyScrollLock } from '../../services/scroll-lock';
import { RubyScrollFade } from '../../layout/scroll-fade';

/** A titled group of items that folds away (ng-primitives collapsible). */
@Component({
  selector: 'ruby-sidebar-section',
  imports: [NgpCollapsibleTrigger, NgpCollapsibleContent, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideCollapsibleState()],
  template: `
    @if (label()) {
      <button class="ruby-side-heading" ngpCollapsibleTrigger>
        <span>{{ label() }}</span><ruby-icon [icon]="chevron" />
      </button>
    }
    <div class="ruby-side-body" ngpCollapsibleContent><ng-content /></div>
  `,
  host: { class: 'ruby-side-section' },
})
export class RubySidebarSection {
  readonly label = input<string>();
  /** Open by default; two-way bindable. */
  readonly open = model(true);
  protected readonly chevron = rubyChevronDown;

  constructor() {
    ngpCollapsible({ open: this.open, onOpenChange: (open) => this.open.set(open) });
  }
}

/** A sidebar destination: icon, label and an optional count. Works on `a` and `button`. */
@Component({
  selector: 'a[rubySidebarItem], button[rubySidebarItem]',
  imports: [RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideRovingFocusItemState(),
    { provide: NgpRovingFocusGroupStateToken, useFactory: () => inject(RubySidebar).focusGroup },
  ],
  template: `
    @if (icon(); as icon) {
      <ruby-icon [icon]="icon" />
    }
    <span class="ruby-side-label">{{ label() }}</span>
    @if (badge()) {
      <span class="ruby-side-badge">{{ badge() }}</span>
    }
  `,
  host: {
    class: 'ruby-side-item',
    '[attr.aria-current]': 'active() ? "page" : null',
    '[attr.data-active]': 'active() ? "" : null',
    '[attr.title]': 'label()',
  },
})
export class RubySidebarItem {
  readonly label = input.required<string>();
  readonly icon = input<RubyIconData>();
  readonly badge = input<string | number>();
  readonly active = input(false, { transform: booleanAttribute });
  readonly el: HTMLElement = inject(ElementRef).nativeElement;
  readonly section = inject(RubySidebarSection, { optional: true });
  /** @internal */
  readonly focusItem: ReturnType<typeof ngpRovingFocusItem> = ngpRovingFocusItem({
    disabled: computed(() => this.section?.open() === false),
  });
}

/** Bubbles from a `rubySidebarTrigger` up to its sidebar. */
const OPEN_EVENT = 'ruby-sidebar-open';

/**
 * Opens the sidebar's drawer on phones. Put it anywhere in the main content, usually in a top bar;
 * it hides itself whenever the sidebar is not in drawer mode.
 *
 *   <button rubyIconButton rubySidebarTrigger [icon]="rubyMenu" aria-label="Open navigation"></button>
 */
@Directive({
  selector: '[rubySidebarTrigger]',
  host: { class: 'ruby-side-trigger', 'aria-haspopup': 'dialog', '(click)': 'open($event)' },
})
export class RubySidebarTrigger {
  private readonly el: HTMLElement = inject(ElementRef).nativeElement;

  // An event, not DI: the trigger is usually projected through other components, so the sidebar
  // is not among its injectors. A click from Enter or Space has detail 0.
  protected open(click: MouseEvent): void {
    this.el.dispatchEvent(new CustomEvent<RubySidebarOpen>(OPEN_EVENT, { bubbles: true, detail: { keyboard: click.detail === 0 } }));
  }
}

interface RubySidebarOpen {
  readonly keyboard: boolean;
}

/**
 * Below the shell breakpoint (760px):
 * - `drawer`: the sidebar leaves the screen and opens as a drawer from the left (`rubySidebarTrigger`).
 * - `rail`: the sidebar stays as its icon rail.
 */
export type RubySidebarMobile = 'drawer' | 'rail';

/**
 * An app sidebar with sections, a sunken active item that slides between items and a collapse toggle, next to the main
 * content. Arrow keys, Home and End move between items (ng-primitives roving focus).
 *
 * The app chrome behind the sidebar is one step down (field tone) and the main panel is ground,
 * so −1 cards inside it sink one step again. On phones the sidebar becomes a drawer: focus stays
 * inside while it is open, and Escape, the scrim or picking an item closes it.
 *
 *   <ruby-sidebar [(collapsed)]="collapsed">
 *     <span rubySidebarHeader>Ruby Labs</span>
 *     <ruby-field rubySidebarTop>…</ruby-field>
 *     <ruby-sidebar-section label="Workspace">
 *       <a rubySidebarItem label="Inbox" [icon]="rubyInbox" badge="4" active></a>
 *     </ruby-sidebar-section>
 *     <div rubySidebarFooter>…</div>
 *     <div rubySidebarMain>
 *       <button rubyIconButton rubySidebarTrigger [icon]="rubyMenu" aria-label="Open navigation"></button>
 *       …
 *     </div>
 *   </ruby-sidebar>
 */
@Component({
  selector: 'ruby-sidebar',
  imports: [RubyIndicator, RubyShape, RubyIconButton, RubyScrollFade],
  // Only sidebar items join this group. Projected controls in the main panel keep their own.
  viewProviders: [provideRovingFocusGroupState({ inherit: false })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './sidebar.scss',
  hostDirectives: [RubyShape],
  template: `
    <div class="ruby-side-frame">
      @if (drawer()) {
        <div class="ruby-side-scrim" aria-hidden="true" (click)="setOpen(false)"></div>
      }
      <aside
        #aside
        class="ruby-side"
        rubyShape
        [attr.role]="drawerOpen() ? 'dialog' : null"
        [attr.aria-modal]="drawerOpen() ? 'true' : null"
        [attr.aria-label]="drawerOpen() ? label() : null"
        (keydown.escape)="drawerOpen() && setOpen(false)"
      >
        <div class="ruby-side-top">
          <ng-content select="[rubySidebarHeader]" />
          @if (drawer()) {
            <button rubyIconButton round size="lg" class="ruby-side-toggle" [icon]="close" aria-label="Close navigation" (click)="setOpen(false)"></button>
          } @else if (collapsible() && !forcedRail()) {
            <button rubyIconButton round size="sm" class="ruby-side-toggle" [icon]="panel" [aria-label]="collapsed() ? 'Expand sidebar' : 'Collapse sidebar'" [attr.aria-expanded]="!collapsed()" (click)="collapsed.set(!collapsed())"></button>
          }
        </div>
        <ng-content select="[rubySidebarTop]" />
        <nav #nav class="ruby-side-nav" rubyScrollFade="y" [attr.aria-label]="label()" (click)="picked($event)">
          <div class="ruby-side-track">
            @if (activeEl(); as active) {
              <span class="ruby-side-thumb" rubyShape [rubyIndicator]="active"></span>
            }
            <ng-content />
          </div>
        </nav>
        <ng-content select="[rubySidebarFooter]" />
      </aside>
      <div class="ruby-side-main" rubyShape><ng-content select="[rubySidebarMain]" /></div>
    </div>
  `,
  host: {
    class: 'ruby-sidebar',
    '[attr.data-collapsed]': 'rail() ? "" : null',
    '[attr.data-mobile]': 'narrow() ? mobile() : null',
    '[attr.data-open]': 'drawerOpen() ? "" : null',
    '(ruby-sidebar-open)': 'openFrom($event)',
  },
})
export class RubySidebar {
  /** @internal */
  readonly focusGroup: ReturnType<typeof injectRovingFocusGroupState> = injectRovingFocusGroupState();
  readonly collapsed = model(false);
  /** Shows the collapse toggle on wide screens. Turn it off when the items have no icons, so the rail would be empty. */
  readonly collapsible = input(true, { transform: booleanAttribute });
  readonly label = input('Sidebar');
  readonly mobile = input<RubySidebarMobile>('drawer');
  /** Whether the phone drawer is open. */
  readonly open = model(false);

  protected readonly panel = rubyPanelLeft;
  protected readonly close = rubyX;
  private readonly motion = inject(RubyMotion);
  private readonly scrollLock = inject(RubyScrollLock);
  private readonly traps = inject(FocusTrapFactory);
  private readonly injector = inject(Injector);
  protected readonly narrow = inject(RubyBreakpoints).isNarrowShell;
  private readonly items = contentChildren(RubySidebarItem, { descendants: true });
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
      const zone = hoverZone(this.nav().nativeElement, '.ruby-side-heading, .ruby-side-item:not(.ruby-side-body[data-closed] *)');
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
    motionBlur(this.aside().nativeElement, this.motion.ms(RUBY_DURATION.enter), 4, 'x');
    this.open.set(open);
  }

  protected openFrom(event: Event): void {
    if (!this.drawer()) return;
    // A sidebar nested in another one's main panel opens alone.
    event.stopPropagation();
    this.opener = event.target as HTMLElement;
    this.openedByKeyboard = (event as CustomEvent<RubySidebarOpen>).detail.keyboard;
    this.setOpen(true);
  }

  /** Picking a destination in the drawer closes it. */
  protected picked(event: Event): void {
    if (this.drawerOpen() && (event.target as Element).closest('.ruby-side-item')) this.setOpen(false);
  }
}

export const RubySidebarImports = [RubySidebar, RubySidebarSection, RubySidebarItem, RubySidebarTrigger] as const;
