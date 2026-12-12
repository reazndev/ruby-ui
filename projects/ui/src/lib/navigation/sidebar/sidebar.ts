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
import { NgpCollapsibleTrigger, ngpCollapsible, provideCollapsibleState } from 'ng-primitives/collapsible';
import { NgpRovingFocusItem, ngpRovingFocusGroup, provideRovingFocusGroupState } from 'ng-primitives/roving-focus';
import { RuShape } from '../../foundations/shape/shape';
import { RuIndicator } from '../../foundations/indicator/indicator';
import { hoverZone } from '../../foundations/interactions/hover-zone';
import { RuInteractive } from '../../foundations/interactions/interactive';
import { RuCollapsibleContent } from '../../display/collapsible';
import { RuIcon } from '../../icons/icon';
import { RuIconData } from '../../icons/format';
import { ruChevronDown, ruPanelLeft, ruX } from '../../icons/icons';
import { RuIconButton } from '../../actions/button';
import { RU_DURATION, RuMotion } from '../../foundations/motion/motion';
import { motionBlur } from '../../foundations/motion/effects';
import { NO_DRAG, dragVelocity, rubberBand } from '../../foundations/motion/drag';
import { RuBreakpoints } from '../../services/breakpoints';
import { RuScrollLock } from '../../services/scroll-lock';
import { RuScrollFade } from '../../layout/scroll-fade';

/** A titled group of items that folds away (ng-primitives collapsible). */
@Component({
  selector: 'ru-sidebar-section',
  imports: [NgpCollapsibleTrigger, RuCollapsibleContent, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideCollapsibleState()],
  template: `
    @if (label()) {
      <button class="ru-side-heading" ngpCollapsibleTrigger>
        <span>{{ label() }}</span><ru-icon [icon]="chevron" />
      </button>
    }
    <div class="ru-side-body" ruCollapsibleContent><ng-content /></div>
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
  hostDirectives: [NgpRovingFocusItem, RuInteractive],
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

/** Pointer travel before a press on the drawer becomes a swipe, so taps on items still work. */
const SWIPE_SLOP = 6;
/** A flick towards the edge faster than this (px/ms) closes the drawer. */
const FLICK = 0.5;
/** Swiped past this share of its width, the drawer closes when let go. */
const CLOSE_AT = 0.3;
/** How far past fully open the drawer can be pulled, in px. */
const OVERPULL = 32;

interface RuSidebarSwipe {
  /** How far the drawer has moved from open, in px; negative is towards the edge. */
  readonly x: number;
  readonly width: number;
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
 * inside while it is open, and Escape, the scrim, picking an item or swiping it towards the edge
 * closes it.
 *
 *   <ru-sidebar [(collapsed)]="collapsed">
 *     <span ruSidebarHeader>Acme</span>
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
  providers: [provideRovingFocusGroupState()],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './sidebar.scss',
  hostDirectives: [RuShape],
  template: `
    <div class="ru-side-frame">
      @if (drawer()) {
        <div class="ru-side-scrim" aria-hidden="true" [style.opacity]="scrimShown()" (click)="setOpen(false)"></div>
      }
      <aside
        #aside
        class="ru-side"
        ruShape
        [style.translate]="swipe() ? swipe()!.x + 'px 0' : null"
        (pointerdown)="press($event)"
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
          <span class="ru-side-thumb" ruShape [ruIndicator]="activeEl()"></span>
          <ng-content />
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
    '[attr.data-swiping]': 'swipe() ? "" : null',
    '(ru-sidebar-open)': 'openFrom($event)',
  },
})
export class RuSidebar {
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
  /** The active item, unless its section is folded away. */
  protected readonly activeEl = computed(
    () => this.items().find((i) => i.active() && i.section?.open() !== false)?.el ?? null,
  );
  /** Where focus goes back to when the drawer closes. */
  private opener: HTMLElement | null = null;
  private openedByKeyboard = true;
  /** A swipe on the drawer follows the finger; null while none runs. */
  protected readonly swipe = signal<RuSidebarSwipe | null>(null);
  /** The scrim fades with the drawer as it is swiped towards the edge. */
  protected readonly scrimShown = computed(() => {
    const swipe = this.swipe();
    return swipe ? 1 + Math.min(0, swipe.x) / swipe.width : null;
  });
  /** Stops listening to the pointer that is pressing on the drawer. */
  private endPress?: () => void;

  constructor() {
    // On the host, so the projected items (declared in the parent template) find the group.
    ngpRovingFocusGroup({ orientation: signal('vertical') });
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const zone = hoverZone(this.nav().nativeElement, '.ru-side-item');
      destroyRef.onDestroy(() => zone.destroy());
    });
    destroyRef.onDestroy(() => this.endPress?.());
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
        // Closed mid-swipe (Escape, or the window widened): drop the swipe so it doesn't hold the drawer.
        this.endPress?.();
        this.swipe.set(null);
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
    motionBlur(this.aside().nativeElement, this.motion.ms(RU_DURATION.enter), 1.8, 'x');
    this.open.set(open);
  }

  /**
   * Swipe to close: past a few pixels sideways the drawer follows the finger, resists past fully
   * open, and on release closes if it went past `CLOSE_AT` of its width or was flicked towards the
   * edge. Otherwise it eases back. A second finger is ignored.
   */
  protected press(down: PointerEvent): void {
    if (!this.drawerOpen() || this.endPress || !down.isPrimary || down.button !== 0) return;
    if ((down.target as Element).closest(NO_DRAG)) return;
    const aside = this.aside().nativeElement;
    const win = aside.ownerDocument.defaultView;
    if (!win) return;
    const width = aside.offsetWidth || 1;
    const { pointerId, clientX: x0, clientY: y0 } = down;
    let samples: (readonly [number, number])[] = [[down.timeStamp, x0]];

    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      const dx = e.clientX - x0;
      if (!this.swipe()) {
        if (Math.hypot(dx, e.clientY - y0) < SWIPE_SLOP) return;
        // A mostly vertical drag scrolls the nav instead.
        if (Math.abs(e.clientY - y0) > Math.abs(dx)) return end();
        // Captured, the release lands on the drawer, so it never clicks the item under the finger.
        if (aside.isConnected) aside.setPointerCapture(pointerId);
      }
      // Past fully open the drawer resists, like pulling a rubber band.
      this.swipe.set({ x: dx < 0 ? dx : rubberBand(dx, OVERPULL), width });
      samples = [...samples.filter(([t]) => e.timeStamp - t < 90), [e.timeStamp, e.clientX]];
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      end();
      const swipe = this.swipe();
      if (!swipe) return;
      const velocity = dragVelocity(samples);
      // Both land in one render, so the drawer eases on from where the finger let go.
      this.swipe.set(null);
      if (-swipe.x > width * CLOSE_AT || velocity < -FLICK) this.setOpen(false);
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
