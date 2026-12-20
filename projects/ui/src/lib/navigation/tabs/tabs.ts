import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  contentChildren,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  type EmbeddedViewRef,
  inject,
  Injector,
  input,
  type Signal,
  signal,
  TemplateRef,
  untracked,
  viewChild,
  ViewContainerRef,
  ViewEncapsulation,
} from '@angular/core';
import { provideRovingFocusGroupState } from 'ng-primitives/roving-focus';
import { NgpTabButton, NgpTabList, NgpTabPanel, NgpTabset } from 'ng-primitives/tabs';

import { loadEffectStyles } from '../../effects/styles';
import { playSwap, snapshotSwap } from '../../effects/swap';
import { RubyIndicator } from '../../foundations/indicator/indicator';
import { hoverZone } from '../../foundations/interactions/hover-zone';
import { type RubyMeasure, rubySizes } from '../../foundations/layout/sizes';
import { RUBY_EASE } from '../../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';
import { nonZeroOr } from '../../foundations/numeric';
import { RubyShapeAnimator } from '../../foundations/shape/animator';
import { layoutSize } from '../../foundations/shape/box';
import {
  rectShape,
  type ShapeKind,
  type SingleShapeKind,
  tabsShape,
} from '../../foundations/shape/kinds';
import { RubyShape } from '../../foundations/shape/shape';
import { RubyScrollFade } from '../../layout/scroll-fade';
import { shapeFollower } from '../shared/follow';

/**
 * Joined tabs, where the active tab melts into its panel with two concave corners:
 * - `well`: the panel is a −1 well and the active tab is part of it.
 *
 * Light tabs, with the panel on the ground below the row:
 * - `pill`: a −1 tray with a raised thumb that slides between tabs.
 * - `ghost`: no tray; a −1 thumb under the active tab and a hover pill that follows the pointer.
 */
export type RubyTabsVariant = 'well' | 'pill' | 'ghost';

const noSurface: ShapeKind = () => null;

/**
 * Wraps `tabsShape` for scrollable tab rows: clamps the active tab to the frame so scrolling a tab
 * to or past either edge stays a clean outline instead of folding back on itself.
 */
const joinedTabsShape: SingleShapeKind = (ctx) => {
  const { width: W, height: H, radii, target } = ctx;
  if (!target) {
    return rectShape(ctx);
  }
  const [tl, tr, br, bl] = radii;
  const top = target.y + target.height;
  if (target.x + target.width <= 0.5 || target.x >= W - 0.5) {
    return {
      points: [
        [0, top],
        [W, top],
        [W, H],
        [0, H],
      ],
      radii: [tl, tr, br, bl],
    };
  }
  const x0 = Math.max(0, target.x);
  const x1 = Math.min(W, target.x + target.width);
  const join = ctx.length('--tab-join', 10);
  const rTab = Math.min(nonZeroOr(target.radius, join), (x1 - x0) / 2);
  const leftFlush = x0 < 0.5;
  const rightFlush = W - x1 < 0.5;
  if (!leftFlush && !rightFlush) {
    return tabsShape(ctx);
  }
  if (leftFlush && rightFlush) {
    return {
      points: [
        [0, 0],
        [W, 0],
        [W, H],
        [0, H],
      ],
      radii: [rTab, rTab, br, bl],
    };
  }
  if (leftFlush) {
    return {
      points: [
        [0, 0],
        [x1, 0],
        [x1, top],
        [W, top],
        [W, H],
        [0, H],
      ],
      radii: [rTab, rTab, join, tr, br, bl],
    };
  }
  return {
    points: [
      [0, top],
      [x0, top],
      [x0, 0],
      [W, 0],
      [W, H],
      [0, H],
    ],
    radii: [tl, join, rTab, rTab, br, bl],
  };
};

/** Reuse the horizontal joins in transposed coordinates. Preserve clockwise winding. */
const verticalTabsShape: SingleShapeKind = (ctx) => {
  const { target, width, height } = ctx;
  const right = target && target.x > 0.5;
  const geometry = joinedTabsShape({
    ...ctx,
    width: height,
    height: width,
    target: target && {
      x: target.y,
      y: right === true ? width - target.x - target.width : target.x,
      width: target.height,
      height: target.width,
      radius: target.radius,
    },
  });
  const points = geometry.points.map(([x, y]) => [right === true ? width - y : y, x] as const);
  return right === true
    ? { points, radii: geometry.radii }
    : { points: points.reverse(), radii: [...geometry.radii].reverse() };
};

/** A tab button. Put it inside `ruby-tab-list`. */
@Directive({
  selector: '[rubyTab]',
  hostDirectives: [
    {
      directive: NgpTabButton,
      inputs: ['ngpTabButtonValue: value', 'ngpTabButtonDisabled: disabled'],
    },
  ],
  host: { class: 'ruby-tab' },
})
export class RubyTab {
  readonly el: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly button = inject(NgpTabButton);
  readonly value = this.button.value;
  readonly active = this.button.active;
}

/**
 * A tab that is a link, for tabs that each have a route. Put it inside `ruby-tab-nav` and set
 * `routerLink` and `active` yourself, for example from `routerLinkActive`. It stays a plain link:
 * Tab moves between links, Enter follows one, and the active one is marked `aria-current="page"`.
 */
@Directive({
  selector: 'a[rubyTabLink]',
  host: {
    class: 'ruby-tab',
    '[attr.data-active]': 'active() ? "" : null',
    '[attr.aria-current]': 'active() ? "page" : null',
  },
})
export class RubyTabLink {
  readonly el: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly active = input(false, { transform: booleanAttribute });
}

/** What an `ng-template rubyTabContent` gets. */
export interface RubyTabContentContext {
  /** The panel's value. */
  readonly $implicit: string | undefined;
  /** Whether the panel shows; stays readable while `keepMounted` keeps hidden content. */
  readonly active: Signal<boolean>;
}

/**
 * The content of one tab. Inactive panels are not rendered visible.
 *
 * The tabset holds the tab list's roving focus state, and a roving group below it (a toolbar, an
 * toolbar) would join that group and lose its own tab stop. The panel starts a fresh state so
 * groups inside it stand alone; the group's own host cannot do this, because it looks one element up.
 */
@Directive({
  selector: '[rubyTabPanel]',
  hostDirectives: [{ directive: NgpTabPanel, inputs: ['ngpTabPanelValue: value'] }],
  providers: [provideRovingFocusGroupState({ inherit: false })],
  host: { class: 'ruby-tab-panel' },
})
export class RubyTabPanel {
  readonly el: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly panel = inject(NgpTabPanel);
  readonly active = this.panel.active;
  readonly value = this.panel.value;
  /** With an `ng-template rubyTabContent`, keep its content after it first shows instead of removing it. */
  readonly keepMounted = input(false, { transform: booleanAttribute });
}

/**
 * Content a `rubyTabPanel` creates only while it shows, for heavy or data-loading panels:
 * `<div rubyTabPanel value="log"><ng-template rubyTabContent>…</ng-template></div>`. The panel
 * removes it when another tab opens, unless it has `keepMounted`.
 */
@Directive({ selector: 'ng-template[rubyTabContent]' })
export class RubyTabContent {
  static ngTemplateContextGuard(
    _dir: RubyTabContent,
    _context: unknown,
  ): _context is RubyTabContentContext {
    return true;
  }

  constructor() {
    const template = inject<TemplateRef<RubyTabContentContext>>(TemplateRef);
    const container = inject(ViewContainerRef);
    const panel = inject(RubyTabPanel);
    let view: EmbeddedViewRef<RubyTabContentContext> | null = null;
    // Runs while the view updates, so the new content is in place before the swap measures it.
    effect(() => {
      const show = panel.active() || (view !== null && panel.keepMounted());
      if (show && !view) {
        view = container.createEmbeddedView(template, {
          $implicit: untracked(panel.value),
          active: panel.active,
        });
      } else if (!show && view) {
        view.destroy();
        view = null;
      }
    });
  }
}

const TAB_ROW_TEMPLATE = `
    <div
      #scroll
      class="ruby-tab-scroll"
      [rubyScrollFade]="tabs.vertical() ? 'y' : 'x'"
    >
      <div
        #track
        class="ruby-tab-track"
      >
        <span
          class="ruby-tabs-hover"
          [rubyIndicator]="hot()"
        ></span>
        <span
          #thumb
          class="ruby-tabs-thumb"
          rubyShape
          [rubyIndicator]="tabs.activeTab()"
        ></span>
        <ng-content />
      </div>
    </div>
  `;

/** The look and motion shared by a row of tab buttons and a row of tab links. */
@Directive()
abstract class RubyTabRow {
  protected readonly tabs = inject(RubyTabs);
  private readonly motion = inject(RubyMotion);
  protected readonly hot = signal<HTMLElement | null>(null);
  private readonly scroll = viewChild.required<ElementRef<HTMLElement>>('scroll');
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  readonly thumb = viewChild.required<ElementRef<HTMLElement>>('thumb');
  private ready = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const scroller = this.scroll().nativeElement;
      const zone = hoverZone(this.track().nativeElement, '.ruby-tab', (item) => this.hot.set(item));
      const onScroll = () => this.tabs.redrawJoin();
      scroller.addEventListener('scroll', onScroll, { passive: true });
      // The first reveal waits for the shared observer's first delivery, which comes after the
      // browser's own layout, so reading costs nothing there. It scrolls in the read phase: the row's
      // edge fades, measured in the same batch, then already see where it ends up.
      const first: RubyMeasure = () => {
        rubySizes.unobserve(scroller, first);
        this.ready = true;
        this.reveal(this.tabs.activeTab(), false)?.();
      };
      rubySizes.observe(scroller, first);
      destroyRef.onDestroy(() => {
        zone.destroy();
        scroller.removeEventListener('scroll', onScroll);
        rubySizes.unobserve(scroller, first);
      });
    });
    afterRenderEffect({
      earlyRead: () => {
        const tab = this.tabs.activeTab();
        return this.ready ? untracked(() => this.reveal(tab, !this.motion.instant())) : null;
      },
      write: (scroll) => scroll()?.(),
    });
  }

  /**
   * Reads whether the active tab sits near or past either edge of the row; the returned call scrolls
   * only the tab row horizontally to bring it in.
   */
  private reveal(tab: HTMLElement | null, smooth: boolean): (() => void) | null {
    if (!tab) {
      return null;
    }
    const scroller = this.scroll().nativeElement;
    const vertical = this.tabs.vertical();
    if (
      vertical
        ? scroller.scrollHeight <= scroller.clientHeight + 1
        : scroller.scrollWidth <= scroller.clientWidth + 1
    ) {
      return null;
    }
    const pad = 24;
    const frame = scroller.getBoundingClientRect();
    const item = tab.getBoundingClientRect();
    const behavior = smooth ? 'smooth' : 'auto';
    const start = vertical ? item.top - frame.top - pad : item.left - frame.left - pad;
    const end = vertical ? item.bottom - frame.bottom + pad : item.right - frame.right + pad;
    const delta = start < 0 ? start : Math.max(0, end);
    return delta !== 0
      ? () => scroller.scrollBy({ [vertical ? 'top' : 'left']: delta, behavior })
      : null;
  }
}

/**
 * The row of tabs. Holds the sliding thumb and the nearest-item hover (no dead zones). Arrow keys,
 * Home and End move between tabs (ng-primitives roving focus).
 */
@Component({
  selector: 'ruby-tab-list',
  imports: [RubyIndicator, RubyShape, RubyScrollFade],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [NgpTabList, RubyShape],
  template: TAB_ROW_TEMPLATE,
  host: { class: 'ruby-tab-list' },
})
export class RubyTabList extends RubyTabRow {}

/**
 * A row of `rubyTabLink` links with the same look and thumb as `ruby-tab-list`, for tabs that are
 * routes. It is a navigation landmark, not a tab list: give it an `aria-label`, and put the
 * `router-outlet` inside `ruby-tabs` as the panel.
 */
@Component({
  selector: 'ruby-tab-nav',
  imports: [RubyIndicator, RubyShape, RubyScrollFade],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [RubyShape],
  template: TAB_ROW_TEMPLATE,
  host: { class: 'ruby-tab-list ruby-tab-nav', role: 'navigation' },
})
export class RubyTabNav extends RubyTabRow {}

/**
 * Tabs on ng-primitives. The panel content swaps in the direction of travel with a motion blur,
 * and the panel's height follows the new content.
 *
 *   <ruby-tabs [(value)]="tab">
 *     <ruby-tab-list aria-label="Files">
 *       <button rubyTab value="diff">Diff</button>
 *       <button rubyTab value="readme">README.md</button>
 *     </ruby-tab-list>
 *     <div rubyTabPanel value="diff">…</div>
 *     <div rubyTabPanel value="readme">…</div>
 *   </ruby-tabs>
 *
 * In the joined `well` variant the join slides from tab to tab with the thumb's spring.
 */
@Component({
  selector: 'ruby-tabs',
  imports: [RubyShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './tabs.scss',
  hostDirectives: [
    {
      directive: NgpTabset,
      inputs: [
        'ngpTabsetValue: value',
        'ngpTabsetActivateOnFocus: activateOnFocus',
        'ngpTabsetOrientation: orientation',
        'ngpTabsetWrap: wrap',
      ],
      outputs: ['ngpTabsetValueChange: valueChange'],
    },
  ],
  template: `
    <div
      class="ruby-tabs-frame"
      [rubyShape]="frameKind()"
      [rubyShapeTarget]="join()"
    >
      <ng-content select="ruby-tab-list, ruby-tab-nav" />
      <div
        #panels
        class="ruby-tabs-panels"
        ><ng-content
      /></div>
    </div>
  `,
  host: {
    class: 'ruby-tabs',
    '[attr.data-variant]': 'variant()',
    '[attr.data-fill]': 'fill() ? "" : null',
  },
})
export class RubyTabs {
  readonly variant = input<RubyTabsVariant>('well');
  /** Stretch the frame and the active panel to the height the parent gives the tabs (a flex column). */
  readonly fill = input(false, { transform: booleanAttribute });

  private readonly motion = inject(RubyMotion);
  private readonly animator = inject(RubyShapeAnimator);
  private readonly injector = inject(Injector);
  private readonly tabset = inject(NgpTabset);
  private readonly list = contentChild(RubyTabList);
  private readonly nav = contentChild(RubyTabNav);
  private readonly tabs = contentChildren(RubyTab, { descendants: true });
  private readonly links = contentChildren(RubyTabLink, { descendants: true });
  private readonly panelList = contentChildren(RubyTabPanel, { descendants: true });
  private readonly frame = viewChild.required(RubyShape);
  private readonly panels = viewChild.required<ElementRef<HTMLElement>>('panels');
  private readonly follow = shapeFollower(this.frame, () => [
    this.join(),
    this.panels().nativeElement,
  ]);

  readonly vertical = computed(() => this.tabset.orientation() === 'vertical');
  readonly activeTab = computed(
    () => [...this.tabs(), ...this.links()].find((t) => t.active())?.el ?? null,
  );
  protected readonly joined = computed(() => this.variant() === 'well');
  protected readonly frameKind = computed<ShapeKind>(() => {
    if (!this.joined()) {
      return noSurface;
    }
    return this.vertical() ? verticalTabsShape : joinedTabsShape;
  });
  protected readonly join = computed(() =>
    this.joined() ? ((this.list() ?? this.nav())?.thumb().nativeElement ?? null) : null,
  );

  constructor() {
    loadEffectStyles();
    this.tabset.valueChange.subscribe((next) => this.swap(next));
    // On mount nothing moves: the thumb takes its first place before the first paint, and the frame
    // redraws when the thumb gets its size. Following it would redraw three frames for nothing.
    let placed = false;
    afterRenderEffect(() => {
      const tab = this.activeTab();
      if (placed && untracked(this.join)) {
        untracked(this.follow);
      }
      placed ||= !!tab;
    });
  }

  /** Queues a frame redraw when a scrollable tab row moves under the joined surface. */
  redrawJoin(): void {
    if (this.joined()) {
      this.animator.queue(this.frame());
    }
  }

  /** Runs before the DOM updates: the old panel is still visible and can be cloned. */
  private swap(next: string | undefined): void {
    if (this.motion.instant()) {
      return;
    }
    // The signals already hold the new value; the DOM still marks the old tab and panel.
    const isOld = (el: HTMLElement) => el.hasAttribute('data-active');
    const old = this.panelList().find((p) => isOld(p.el));
    const values = this.tabs().map((t) => t.value());
    const from = values.indexOf(
      this.tabs()
        .find((t) => isOld(t.el))
        ?.value(),
    );
    const dir = Math.sign(values.indexOf(next) - from);
    if (!old) {
      return;
    }
    const host = this.panels().nativeElement;
    const [, height] = layoutSize(host);
    const snap = snapshotSwap(host, old.el);
    afterNextRender(
      {
        // ng-primitives switches data-active in its after-render effect. Measure after that switch.
        mixedReadWrite: () => {
          const body = this.panelList().find((p) => p.active())?.el;
          if (!body) {
            return;
          }
          const duration = this.motion.ms(RUBY_DURATION.move);
          playSwap(host, body, snap, {
            dir,
            axis: this.vertical() ? 'y' : 'x',
            distance: '24px',
            duration,
            easing: RUBY_EASE.io,
          });
          const [, to] = layoutSize(host);
          if (!this.fill() && Math.abs(to - height) > 0.5) {
            host.animate([{ height: `${height}px` }, { height: `${to}px` }], {
              duration,
              easing: RUBY_EASE.io,
            });
          }
        },
      },
      { injector: this.injector },
    );
  }
}

export const RubyTabsImports = [
  RubyTabs,
  RubyTabList,
  RubyTab,
  RubyTabPanel,
  RubyTabContent,
  RubyTabNav,
  RubyTabLink,
] as const;
