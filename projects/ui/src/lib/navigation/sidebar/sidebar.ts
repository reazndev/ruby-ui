import { FocusTrapFactory } from '@angular/cdk/a11y';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  model,
  signal,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import {
  ngpCollapsible,
  NgpCollapsibleTrigger,
  provideCollapsibleState,
} from 'ng-primitives/collapsible';
import {
  injectRovingFocusGroupState,
  ngpRovingFocusGroup,
  NgpRovingFocusGroupStateToken,
  ngpRovingFocusItem,
  provideRovingFocusGroupState,
  provideRovingFocusItemState,
} from 'ng-primitives/roving-focus';
import { injectTooltipTriggerState } from 'ng-primitives/tooltip';

import { persistFlag } from './sidebar-persistence';
import { sidebarSearch } from './sidebar-search';
import { RubyIconButton } from '../../actions/button';
import { RubyCollapsibleContent } from '../../display/collapsible';
import { RubyIndicator } from '../../foundations/indicator/indicator';
import { RubyHoverZone } from '../../foundations/interactions/hover-zone';
import { RubyInteractive } from '../../foundations/interactions/interactive';
import { dragVelocity, NO_DRAG, rubberBand } from '../../foundations/motion/drag';
import { motionBlur } from '../../foundations/motion/effects';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';
import { nonZeroOr } from '../../foundations/numeric';
import { RubyShape } from '../../foundations/shape/shape';
import { requireElement } from '../../foundations/targets';
import { type RubyIconData } from '../../icons/format';
import { RubyIcon } from '../../icons/icon';
import { rubyChevronDown, rubyPanelLeft, rubyX } from '../../icons/icons';
import { RubyScrollFade } from '../../layout/scroll-fade';
import { RubyHotkeys } from '../../overlays/hotkeys';
import { RubyTooltipTrigger } from '../../overlays/tooltip';
import { RubyBreakpoints } from '../../services/breakpoints';
import { injectLabelOr, injectRubyLabels } from '../../services/labels';
import { RubyScrollLock } from '../../services/scroll-lock';
import { RubyScrollRoot } from '../../services/scroll-root';

/** A titled group of items that folds away (ng-primitives collapsible). */
@Component({
  selector: 'ruby-sidebar-section',
  imports: [NgpCollapsibleTrigger, RubyCollapsibleContent, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideCollapsibleState({ inherit: false })],
  templateUrl: './sidebar-section.html',
  host: {
    class: 'ruby-side-section',
    '[attr.data-nested]': 'parent ? "" : null',
    '[attr.data-filtered]': 'filtered() ? "" : null',
  },
})
export class RubySidebarSection {
  readonly label = input<string>();
  /** Open by default; two-way bindable. */
  readonly open = model(true);
  /** Local storage key for whether the section is open. Empty disables persistence. */
  readonly persist = input('');
  protected readonly chevron = rubyChevronDown;
  protected readonly parent = inject(RubySidebarSection, { skipSelf: true, optional: true });
  private readonly sidebar = inject(RubySidebar);
  private readonly items = contentChildren(RubySidebarItem, { descendants: true });
  protected readonly filtered = computed(
    () => !!this.sidebar.search() && !this.items().some((item) => !item.filtered()),
  );
  // Folding results lasts for this query only. Clearing the search restores the original sections.
  private readonly searchOpen = linkedSignal({
    source: this.sidebar.search,
    computation: () => true,
  });
  /** @internal */
  readonly expanded = computed(() => (this.sidebar.search() ? this.searchOpen() : this.open()));

  constructor() {
    ngpCollapsible({
      open: this.expanded,
      onOpenChange: (open) => (this.sidebar.search() ? this.searchOpen : this.open).set(open),
    });
    persistFlag(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement, this.persist, this.open);
  }

  /** @internal A collapsed ancestor also takes its descendants out of keyboard navigation. */
  visible(): boolean {
    return this.expanded() && (this.parent?.visible() ?? true);
  }
}

/**
 * One level of nesting: the first item is the parent and the items after it are its children,
 * indented beside a guide line. A parent link is a destination of its own, and the chevron at the
 * end of its row folds the children away. A parent button is a category: the whole row folds
 * them. While the active child is hidden, folded or in the icon rail, the parent carries the
 * active marker for it.
 *
 *   <ruby-sidebar-group>
 *     <button rubySidebarItem label="Design system" [icon]="rubyLayers"></button>
 *     <a rubySidebarItem label="Tokens"></a>
 *   </ruby-sidebar-group>
 */
@Component({
  selector: 'ruby-sidebar-group',
  imports: [NgpCollapsibleTrigger, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Without inherit: false the group would share its section's state and fold the whole section.
  providers: [provideCollapsibleState({ inherit: false })],
  // The chevron is a sibling of the parent link, not inside it: a button can't nest in a link.
  templateUrl: './sidebar-group.html',
  host: {
    class: 'ruby-side-group',
    role: 'group',
    '[attr.aria-label]': 'parent()?.label()',
    '[attr.data-closed]': 'expanded() ? null : ""',
  },
})
export class RubySidebarGroup {
  /** Open by default; two-way bindable. */
  readonly open = model(true);
  /** Local storage key for whether the children show. Empty disables persistence. */
  readonly persist = input('');
  protected readonly chevron = rubyChevronDown;
  protected readonly labels = injectRubyLabels();
  protected readonly sidebar = inject(RubySidebar);
  private readonly items = contentChildren(RubySidebarItem);
  /** @internal */
  readonly parent = computed<RubySidebarItem | undefined>(() => this.items()[0]);
  /** @internal */
  readonly children = computed(() => this.items().slice(1));
  // As in sections: folding during a search lasts for that query, and every result starts shown.
  private readonly searchOpen = linkedSignal({
    source: this.sidebar.search,
    computation: () => true,
  });
  /** @internal */
  readonly expanded = computed(() => (this.sidebar.search() ? this.searchOpen() : this.open()));

  constructor() {
    ngpCollapsible({ open: this.expanded, onOpenChange: (open) => this.setExpanded(open) });
    persistFlag(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement, this.persist, this.open);
  }

  /** @internal */
  setExpanded(open: boolean): void {
    (this.sidebar.search() ? this.searchOpen : this.open).set(open);
  }
}

/**
 * A sidebar destination: icon, label and an optional count. Works on `a` and `button`. In the icon
 * rail its label shows in a tooltip beside it, which glides from item to item.
 *
 * Content with the `rubySidebarItemTrailing` attribute sits at the end of the row, after the
 * count, and hides in the rail like it. A `disabled` item stays focusable and announced but does
 * not navigate; an `unread` one shows its label in bold.
 */
@Component({
  selector: 'a[rubySidebarItem], button[rubySidebarItem]',
  imports: [RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    RubyInteractive,
    { directive: RubyTooltipTrigger, inputs: ['rubyTooltip: label'] },
  ],
  providers: [
    provideRovingFocusItemState(),
    { provide: NgpRovingFocusGroupStateToken, useFactory: () => inject(RubySidebar).focusGroup },
  ],
  templateUrl: './sidebar-item.html',
  host: {
    class: 'ruby-side-item',
    '[attr.aria-current]': 'active() ? "page" : null',
    '[attr.data-active]': 'marked() ? "" : null',
    '[attr.data-nested]': 'nested() ? "" : null',
    '[attr.data-parent]': 'isParent() ? "" : null',
    '[attr.aria-expanded]': 'folds() ? group!.expanded() : null',
    '(click)': 'fold()',
    '[attr.data-filtered]': 'filtered() ? "" : null',
    '[attr.data-unread]': 'unread() ? "" : null',
    '[attr.aria-description]': 'unread() ? labels.sidebarUnread : null',
    '[attr.aria-disabled]': 'disabled() ? "true" : null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
  },
})
export class RubySidebarItem {
  readonly label = input.required<string>();
  /** Additional names or phrases that find this destination. */
  readonly keywords = input<readonly string[]>([]);
  readonly icon = input<RubyIconData>();
  readonly badge = input<string | number>();
  readonly active = input(false, { transform: booleanAttribute });
  /** Focusable and announced as unavailable, but a click or Enter does nothing. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Bold label for new activity, as Slack marks unread channels; announced as a description. */
  readonly unread = input(false, { transform: booleanAttribute });
  /**
   * On a group's parent button: the whole row folds the children. Set false for a parent button
   * that runs its own action, such as router navigation; it then gets a separate fold button.
   */
  readonly category = input(true, { transform: booleanAttribute });
  protected readonly labels = injectRubyLabels();
  protected readonly chevron = rubyChevronDown;
  readonly el: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly section = inject(RubySidebarSection, { optional: true });
  protected readonly group = inject(RubySidebarGroup, { optional: true });
  private readonly sidebar = inject(RubySidebar);
  /** @internal */
  readonly nested = computed(() => !!this.group && this.group.parent() !== this);
  /** @internal */
  readonly isParent = computed(() => !!this.group && this.group.parent() === this);
  /** @internal A parent button has no page of its own, so the whole row folds its children. */
  readonly folds = computed(
    () =>
      this.category() &&
      this.isParent() &&
      this.el instanceof HTMLButtonElement &&
      this.group!.children().length > 0,
  );
  /** Whether this item matches the search on its own; a child's context includes its parent. */
  private readonly matches = computed(() => {
    const search = this.sidebar.search();
    if (search == null) {
      return true;
    }
    const context = [
      this.section?.label(),
      this.nested() ? this.group?.parent()?.label() : undefined,
    ].filter((name): name is string => name !== undefined && name !== '');
    return search(this.label(), this.keywords(), context) > 0;
  });
  /** @internal A parent stays in the results while one of its children matches. */
  readonly filtered = computed(
    () =>
      !this.matches() &&
      !(this.isParent() && this.group!.children().some((child) => child.matches())),
  );
  /** @internal Children fold away in the rail or a closed group. */
  readonly hidden = computed(
    () => this.nested() && (this.sidebar.rail() || !this.group!.expanded()),
  );
  /** @internal A parent carries the active marker for its hidden child. */
  readonly marked = computed(
    () =>
      (this.active() && !this.hidden()) ||
      (this.isParent() && this.group!.children().some((child) => child.active() && child.hidden())),
  );
  /** @internal */
  readonly focusItem: ReturnType<typeof ngpRovingFocusItem> = ngpRovingFocusItem({
    disabled: computed(() => this.filtered() || this.section?.visible() === false || this.hidden()),
  });

  constructor() {
    const tooltip = injectTooltipTriggerState();
    tooltip().setPlacement('right');
    // The open sidebar shows the label itself; only the rail needs it in a tooltip.
    effect(() => tooltip().setDisabled(!this.sidebar.rail() || this.label().trim() === ''));
    // Capture on the row runs before its own `(click)`, a routerLink and the drawer closing.
    const block = (event: Event) => {
      if (this.disabled()) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };
    for (const type of ['click', 'auxclick']) {
      this.el.addEventListener(type, block, { capture: true });
    }
    inject(DestroyRef).onDestroy(() => {
      for (const type of ['click', 'auxclick']) {
        this.el.removeEventListener(type, block, { capture: true });
      }
    });
  }

  // In the rail the children can't show, so a category opens the sidebar on them instead.
  protected fold(): void {
    if (!this.folds() || this.disabled()) {
      return;
    }
    if (this.sidebar.rail()) {
      if (!this.sidebar.forcedRail()) {
        this.sidebar.collapsed.set(false);
        this.group!.setExpanded(true);
      }
      return;
    }
    this.group!.setExpanded(!this.group!.expanded());
  }
}

/** A separate button beside a destination, so the two controls never nest. */
@Directive({
  selector: 'button[rubySidebarItemAction]',
  host: { class: 'ruby-side-item-action' },
})
export class RubySidebarItemAction {}

/** Bubbles from a `rubySidebarTrigger` up to its sidebar. */
const OPEN_EVENT = 'ruby-sidebar-open';

/**
 * Opens the phone drawer or restores a hidden desktop sidebar from the main panel.
 *
 *   <button rubyIconButton rubySidebarTrigger [icon]="rubyMenu" aria-label="Open navigation"></button>
 */
@Directive({
  selector: '[rubySidebarTrigger]',
  host: {
    class: 'ruby-side-trigger',
    '[attr.aria-haspopup]': 'sidebar?.offscreen() ? null : "dialog"',
    '(click)': 'open($event)',
  },
})
export class RubySidebarTrigger {
  protected readonly sidebar = inject(RubySidebar, { optional: true });
  private readonly el: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  // An event, not DI: the trigger is usually projected through other components, so the sidebar
  // is not among its injectors. A click from Enter or Space has detail 0.
  protected open(click: MouseEvent): void {
    this.el.dispatchEvent(
      new CustomEvent<RubySidebarOpen>(OPEN_EVENT, {
        bubbles: true,
        detail: { keyboard: click.detail === 0 },
      }),
    );
  }
}

interface RubySidebarOpen {
  readonly keyboard: boolean;
}

/** Pointer travel before a press on the drawer becomes a swipe, so taps on items still work. */
const SWIPE_SLOP = 6;
/** A flick towards the edge faster than this (px/ms) closes the drawer. */
const FLICK = 0.5;
/** Swiped past this share of its width, the drawer closes when let go. */
const CLOSE_AT = 0.3;
/** How far past fully open the drawer can be pulled, in px. */
const OVERPULL = 32;

interface RubySidebarSwipe {
  readonly sign: number;
  /** How far the drawer has moved from open, in px; in logical coordinates, negative towards the edge. */
  readonly x: number;
  readonly width: number;
}

/**
 * Below the shell breakpoint (760px):
 * - `drawer`: the sidebar leaves the screen and opens as a drawer from the inline start (`rubySidebarTrigger`).
 * - `rail`: the sidebar stays as its icon rail.
 */
export type RubySidebarMobile = 'drawer' | 'rail';

/**
 * What scrolls when the main content is taller than the screen:
 * - `panel`: the main panel scrolls inside a still frame, so its gap and corners stay in view.
 *   The sidebar fills its container, up to the screen's height. Pair it with
 *   `provideRubyPanelScrolling()` so the router scrolls the panel.
 * - `page`: the window scrolls and the panel grows with its content.
 *
 * The phone drawer always scrolls the page.
 */
export type RubySidebarScroll = 'panel' | 'page';

/** What a custom sidebar search sees of each destination. */
export interface RubySidebarSearchItem {
  readonly label: string;
  readonly keywords: readonly string[];
  /** Names of the section and parent item around it, outermost first. */
  readonly context: readonly string[];
}

/** Replaces the built-in sidebar search: return true to keep the destination in the results. */
export type RubySidebarSearchPredicate = (query: string, item: RubySidebarSearchItem) => boolean;

/**
 * An app sidebar with sections, a sunken active item that slides between items and a collapse toggle, next to the main
 * content. Arrow keys, Home and End move between items (ng-primitives roving focus).
 *
 * The app chrome behind the sidebar is one step down (field tone) and the main panel is ground,
 * so −1 cards inside it sink one step again. On phones the sidebar becomes a drawer: focus stays
 * inside while it is open, and Escape, the scrim, picking an item or swiping it towards the edge
 * closes it.
 *
 *   <ruby-sidebar [(collapsed)]="collapsed">
 *     <span rubySidebarHeader>Ruby Labs</span>
 *     <ruby-field rubySidebarTop>…</ruby-field>
 *     <ruby-sidebar-section label="Workspace">
 *       <a rubySidebarItem label="Inbox" [icon]="rubyInbox" badge="4" active></a>
 *       <ruby-sidebar-group>
 *         <a rubySidebarItem label="Design system" [icon]="rubyLayers"></a>
 *         <a rubySidebarItem label="Tokens"></a>
 *       </ruby-sidebar-group>
 *     </ruby-sidebar-section>
 *     <div rubySidebarFooter>…</div>
 *     <header rubySidebarBar>…</header>
 *     <div rubySidebarMain>
 *       <button rubyIconButton rubySidebarTrigger [icon]="rubyMenu" aria-label="Open navigation"></button>
 *       …
 *     </div>
 *   </ruby-sidebar>
 */
@Component({
  selector: 'ruby-sidebar',
  imports: [RubyHoverZone, RubyIndicator, RubyShape, RubyIconButton, RubyScrollFade],
  // Only sidebar items join this group. Projected controls in the main panel keep their own.
  viewProviders: [provideRovingFocusGroupState({ inherit: false })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './sidebar.scss',
  hostDirectives: [RubyShape],
  templateUrl: './sidebar.html',
  host: {
    class: 'ruby-sidebar',
    '[attr.data-collapsed]': 'rail() ? "" : null',
    '[attr.data-side]': 'side()',
    '[attr.data-offscreen]': 'offscreen() ? "" : null',
    '[attr.data-slide]': 'collapseMode() === "offscreen" && !narrow() ? "" : null',
    '[attr.data-mobile]': 'narrow() ? mobile() : null',
    '[attr.data-open]': 'drawerOpen() ? "" : null',
    '[attr.data-swiping]': 'swipe() ? "" : null',
    '[attr.data-scroll]': 'panelScroll() ? "panel" : null',
    '(ruby-sidebar-open)': 'openFrom($event)',
  },
})
export class RubySidebar {
  protected readonly labels = injectRubyLabels();
  /** @internal */
  readonly focusGroup: ReturnType<typeof injectRovingFocusGroupState> =
    injectRovingFocusGroupState();
  readonly collapsed = model(false);
  readonly side = input<'start' | 'end' | 'left' | 'right'>('start');
  readonly collapseMode = input<'rail' | 'offscreen'>('rail');
  /** Local storage key for the desktop collapse preference. Empty disables persistence. */
  readonly persist = input('');
  /** Keyboard shortcut to toggle the sidebar, such as `mod+b`. Empty disables it. */
  readonly shortcut = input('');
  /** Shows the collapse toggle on wide screens. Turn it off when the items have no icons, so the rail would be empty. */
  readonly collapsible = input(true, { transform: booleanAttribute });
  readonly labelOverride = input<string>(undefined, { alias: 'label' });
  readonly label = injectLabelOr(this.labelOverride, 'sidebar');
  /** Filter by destination, related terms, keywords or section name. */
  readonly query = input('');
  /** Your own matching for `query`, in place of the built-in search. */
  readonly searchPredicate = input<RubySidebarSearchPredicate>();
  /** @internal */
  readonly search = computed(() => {
    const query = this.query();
    if (query.trim() === '') {
      return null;
    }
    const predicate = this.searchPredicate();
    if (!predicate) {
      return sidebarSearch(query);
    }
    return (label: string, keywords: readonly string[] = [], context: readonly string[] = []) =>
      predicate(query, { label, keywords, context }) ? 1 : 0;
  });
  readonly mobile = input<RubySidebarMobile>('drawer');
  readonly scroll = input<RubySidebarScroll>('panel');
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
  private readonly drawerShape = viewChild.required('aside', { read: RubyShape });
  protected readonly drawer = computed(() => this.narrow() && this.mobile() === 'drawer');
  protected readonly drawerOpen = computed(() => this.drawer() && this.open());
  protected readonly panelScroll = computed(() => this.scroll() === 'panel' && !this.drawer());
  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');
  /** @internal */
  readonly forcedRail = computed(() => this.narrow() && this.mobile() === 'rail');
  /** Shown as the icon rail: collapsed by the user on wide screens, or the phone rail. */
  /** @internal */
  readonly rail = computed(
    () => this.forcedRail() || (this.desktopCollapsed() && this.collapseMode() === 'rail'),
  );
  private readonly desktopCollapsed = computed(
    () => !this.narrow() && this.collapsible() && this.collapsed(),
  );
  /** @internal */
  readonly offscreen = computed(
    () => this.desktopCollapsed() && this.collapseMode() === 'offscreen',
  );
  private readonly visibleItems = computed(() =>
    this.items().filter((item) => !item.focusItem.disabled()),
  );
  protected readonly hot = signal<HTMLElement | null>(null);
  protected readonly hoveredEl = computed(() => {
    const hot = this.hot();
    return hot && this.visibleItems().some((item) => item.el === hot) ? hot : null;
  });
  protected readonly activeEl = computed(
    () => this.visibleItems().find((item) => item.marked())?.el ?? null,
  );
  /** Where focus goes back to when the drawer closes. */
  private opener: HTMLElement | null = null;
  private openedByKeyboard = true;
  /** A swipe on the drawer follows the finger; null while none runs. */
  protected readonly swipe = signal<RubySidebarSwipe | null>(null);
  /** The scrim fades with the drawer as it is swiped towards the edge. */
  protected readonly scrimShown = computed(() => {
    const swipe = this.swipe();
    return swipe ? 1 + Math.min(0, swipe.x) / swipe.width : null;
  });
  /** Stops listening to the pointer that is pressing on the drawer. */
  private endPress?: () => void;

  constructor() {
    const group = ngpRovingFocusGroup({ orientation: signal('vertical'), inherit: false });
    effect(() => {
      const active = this.visibleItems().find((item) => item.active());
      if (active) {
        untracked(() => group.setTabStop(active.focusItem.id()));
      }
    });
    // Folding the current tab stop must leave a visible link reachable without stealing focus.
    effect(() => {
      const items = this.visibleItems();
      const current = group.activeItem();
      if (items.length > 0 && !items.some((item) => item.focusItem.id() === current)) {
        group.setTabStop(items[0].focusItem.id());
      }
    });
    inject(DestroyRef).onDestroy(() => this.endPress?.());
    // Tells the router and the table of contents which element scrolls the page content. A
    // sidebar nested in another one's panel, such as a demo, scrolls only its own content.
    const scrollRoot = inject(RubyScrollRoot);
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // A disappearing control hands focus to its counterpart after the new layout renders.
    effect(() => {
      const hidden = this.offscreen();
      const active = host.ownerDocument.activeElement;
      if (!active || !host.contains(active)) {
        return;
      }
      const aside = this.aside().nativeElement;
      if (hidden ? !aside.contains(active) : !active.matches('.ruby-side-trigger')) {
        return;
      }
      afterNextRender(
        () => {
          const selector = hidden ? '.ruby-side-trigger' : '.ruby-side-toggle';
          host.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
        },
        { injector: this.injector },
      );
    });
    const hotkeys = inject(RubyHotkeys);
    effect((onCleanup) => {
      const shortcut = this.shortcut();
      if (shortcut === '' || this.forcedRail() || (!this.drawer() && !this.collapsible())) {
        return;
      }
      onCleanup(
        hotkeys.bind(
          shortcut,
          (event) => {
            if (event.repeat) {
              return;
            }
            if (this.drawer()) {
              this.setOpen(!this.open());
            } else {
              this.collapsed.update((value) => !value);
            }
          },
          { inInputs: false, label: this.label() },
        ),
      );
    });
    persistFlag(host, this.persist, this.collapsed);
    effect((onCleanup) => {
      if (!this.panelScroll() || host.parentElement?.closest('.ruby-side-scroll')) {
        return;
      }
      const panel = this.scroller().nativeElement;
      scrollRoot.panel.set(panel);
      onCleanup(() => scrollRoot.panel.update((current) => (current === panel ? null : current)));
    });
    // Leaving the phone layout closes the drawer, so it doesn't pop open when the window narrows again.
    effect(() => {
      if (!this.drawer()) {
        untracked(() => this.open.set(false));
      }
    });
    effect((onCleanup) => {
      if (!this.drawerOpen()) {
        return;
      }
      const aside = untracked(this.aside).nativeElement;
      // lock() reads its own counter; tracked, this effect would re-run on every lock.
      const release = untracked(() => this.scrollLock.lock());
      const trap = this.traps.create(aside);
      // Opened with the pointer, focus moves in quietly; from the keyboard, the ring shows where it went.
      const focusVisible = this.openedByKeyboard;
      afterNextRender(
        () => {
          // A direction change while hidden can swap corners without resizing the drawer.
          this.drawerShape().redraw();
          if (aside.contains(aside.ownerDocument.activeElement)) {
            return;
          }
          const target = untracked(this.activeEl) ?? untracked(this.visibleItems).at(0)?.el;
          target?.focus({ focusVisible, preventScroll: true });
        },
        { injector: this.injector },
      );
      onCleanup(() => {
        // Closed mid-swipe (Escape, or the window widened): drop the swipe so it doesn't hold the drawer.
        this.endPress?.();
        this.swipe.set(null);
        release();
        trap.destroy();
        if (this.opener?.isConnected === true) {
          this.opener.focus({ preventScroll: true });
        }
        this.opener = null;
      });
    });
  }

  /** Opens or closes the drawer with a sideways motion blur. */
  setOpen(open: boolean): void {
    if (open === this.open()) {
      return;
    }
    if (open && !this.opener) {
      const active = this.aside().nativeElement.ownerDocument.activeElement;
      this.opener = active instanceof HTMLElement ? active : null;
      this.openedByKeyboard = true;
    }
    this.open.set(open);
  }

  /** Match the running slide, including a shortened reversal after a swipe. */
  protected blurDrawer(event: TransitionEvent): void {
    const aside = this.aside().nativeElement;
    if (event.target !== aside || event.propertyName !== 'translate' || !this.drawer()) {
      return;
    }
    const slide = aside
      .getAnimations()
      .find((a) => a instanceof CSSTransition && a.transitionProperty === 'translate');
    const duration = Number(
      slide?.effect?.getComputedTiming().activeDuration ?? this.motion.ms(RUBY_DURATION.enter),
    );
    // The slide eases out, so the blur follows its real speed rather than peaking mid-way.
    motionBlur(aside, duration, 1.2, 'x', true);
  }

  /**
   * Swipe to close: past a few pixels sideways the drawer follows the finger, resists past fully
   * open, and on release closes if it went past `CLOSE_AT` of its width or was flicked towards the
   * edge. Otherwise it eases back. A second finger is ignored.
   */
  protected press(down: PointerEvent): void {
    if (!this.drawerOpen() || this.endPress || !down.isPrimary || down.button !== 0) {
      return;
    }
    if (requireElement(down.target, Element).closest(NO_DRAG)) {
      return;
    }
    const aside = this.aside().nativeElement;
    const win = aside.ownerDocument.defaultView;
    if (!win) {
      return;
    }
    const width = nonZeroOr(aside.offsetWidth, 1);
    const rtl = aside.matches(':dir(rtl)');
    const sign = this.side() === 'right' || this.side() === (rtl ? 'start' : 'end') ? -1 : 1;
    const { pointerId, clientX: x0, clientY: y0 } = down;
    let samples: Array<readonly [number, number]> = [[down.timeStamp, x0]];

    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) {
        return;
      }
      const dx = (e.clientX - x0) * sign;
      if (!this.swipe()) {
        if (Math.hypot(dx, e.clientY - y0) < SWIPE_SLOP) {
          return;
        }
        // A mostly vertical drag scrolls the nav instead.
        if (Math.abs(e.clientY - y0) > Math.abs(dx)) {
          end();
          return;
        }
        // Captured, the release lands on the drawer, so it never clicks the item under the finger.
        if (aside.isConnected) {
          aside.setPointerCapture(pointerId);
        }
      }
      // Past fully open the drawer resists, like pulling a rubber band.
      this.swipe.set({ x: dx < 0 ? dx : rubberBand(dx, OVERPULL), width, sign });
      samples = [...samples.filter(([t]) => e.timeStamp - t < 90), [e.timeStamp, e.clientX]];
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) {
        return;
      }
      end();
      const swipe = this.swipe();
      if (!swipe) {
        return;
      }
      const velocity = sign * dragVelocity(samples, e.timeStamp);
      // Both land in one render, so the drawer eases on from where the finger let go.
      this.swipe.set(null);
      if (-swipe.x > width * CLOSE_AT || velocity < -FLICK) {
        this.setOpen(false);
      }
    };
    const end = () => {
      win.removeEventListener('pointermove', move);
      win.removeEventListener('pointerup', up);
      win.removeEventListener('pointercancel', up);
      this.endPress = undefined;
    };
    win.addEventListener('pointermove', move);
    win.addEventListener('pointerup', up);
    win.addEventListener('pointercancel', up);
    this.endPress = end;
  }

  protected openFrom(event: Event): void {
    if (this.offscreen()) {
      event.stopPropagation();
      this.collapsed.set(false);
      return;
    }
    if (!this.drawer()) {
      return;
    }
    // A sidebar nested in another one's main panel opens alone.
    event.stopPropagation();
    this.opener = requireElement(event.target, HTMLElement);
    const detail: unknown = event instanceof CustomEvent ? event.detail : null;
    this.openedByKeyboard =
      typeof detail === 'object' &&
      detail !== null &&
      'keyboard' in detail &&
      detail.keyboard === true;
    this.setOpen(true);
  }

  /** Picking a destination in the drawer closes it. */
  protected picked(event: Event): void {
    if (!this.drawerOpen()) {
      return;
    }
    const target = requireElement(event.target, Element);
    // A category only folds its children, so the drawer stays open on them.
    if (target.closest('.ruby-side-item:not([aria-expanded])')) {
      this.setOpen(false);
      return;
    }
    // Angular can project an ng-container into a slot, leaving no slot attribute in the DOM.
    const action = target.closest('a, button, [role="button"], [role="link"]');
    if (
      action &&
      !action.closest(
        '.ruby-side-nav, .ruby-side-top :is(button, [role="button"]), [aria-haspopup], [aria-pressed], [aria-checked], [rubySearchClear], ruby-field',
      )
    ) {
      this.setOpen(false);
    }
  }
}

export const RubySidebarImports = [
  RubySidebar,
  RubySidebarSection,
  RubySidebarGroup,
  RubySidebarItem,
  RubySidebarItemAction,
  RubySidebarTrigger,
] as const;
