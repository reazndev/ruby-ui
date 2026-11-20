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
  contentChild,
  contentChildren,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NgpTabButton, NgpTabList, NgpTabPanel, NgpTabset } from 'ng-primitives/tabs';
import { RU_DURATION, RU_EASE, RuMotion } from '../../foundations/motion/motion';
import { RuShape } from '../../foundations/shape/shape';
import { ShapeKind, tabsShape } from '../../foundations/shape/kinds';
import { RuIndicator } from '../../foundations/indicator/indicator';
import { hoverZone } from '../../foundations/interactions/hover-zone';
import { loadEffectStyles } from '../../effects/styles';
import { playSwap, snapshotSwap } from '../../effects/swap';
import { shapeFollower } from '../shared/follow';

/**
 * - `joined`: the active tab melts into a raised panel with two concave corners (the sketch).
 * - `well`: the same join, but the panel is a −2 well and the active tab is part of it.
 * - `folder`: the join with larger shoulders, taller tabs and faint inactive tabs behind.
 * - `pill`: a −2 tray with a raised thumb that slides between tabs.
 * - `ghost`: no tray; a −1 thumb under the active tab and a hover pill that follows the pointer.
 * - `underline`: a ruby bar that slides under the active tab, with the hover pill.
 */
export type RuTabsVariant = 'joined' | 'well' | 'folder' | 'pill' | 'ghost' | 'underline';

const JOINED: readonly RuTabsVariant[] = ['joined', 'well', 'folder'];
const noSurface: ShapeKind = () => null;

/** A tab button. Put it inside `ru-tab-list`. */
@Directive({
  selector: '[ruTab]',
  hostDirectives: [{ directive: NgpTabButton, inputs: ['ngpTabButtonValue: value', 'ngpTabButtonDisabled: disabled'] }],
  host: { class: 'ru-tab' },
})
export class RuTab {
  readonly el: HTMLElement = inject(ElementRef).nativeElement;
  private readonly button = inject(NgpTabButton);
  readonly value = this.button.value;
  readonly active = this.button.active;
}

/** The content of one tab. Inactive panels are not rendered visible. */
@Directive({
  selector: '[ruTabPanel]',
  hostDirectives: [{ directive: NgpTabPanel, inputs: ['ngpTabPanelValue: value'] }],
  host: { class: 'ru-tab-panel' },
})
export class RuTabPanel {
  readonly el: HTMLElement = inject(ElementRef).nativeElement;
  readonly active = inject(NgpTabPanel).active;
}

/**
 * The row of tabs. Holds the sliding thumb and the nearest-item hover (no dead zones). Arrow keys,
 * Home and End move between tabs (ng-primitives roving focus).
 */
@Component({
  selector: 'ru-tab-list',
  imports: [RuIndicator, RuShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [NgpTabList, RuShape],
  template: `
    <span class="ru-tabs-hover" [ruIndicator]="hot()"></span>
    <span #thumb class="ru-tabs-thumb" ruShape [ruIndicator]="tabs.activeTab()"></span>
    <ng-content />
  `,
  host: { class: 'ru-tab-list' },
})
export class RuTabList {
  protected readonly tabs = inject(RuTabs);
  protected readonly hot = signal<HTMLElement | null>(null);
  readonly thumb = viewChild.required<ElementRef<HTMLElement>>('thumb');

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const zone = hoverZone(host, '.ru-tab', (item) => this.hot.set(item));
      destroyRef.onDestroy(() => zone.destroy());
    });
  }
}

/**
 * Tabs on ng-primitives. The panel content swaps in the direction of travel with a motion blur,
 * and the panel's height follows the new content.
 *
 *   <ru-tabs variant="joined" [(value)]="tab">
 *     <ru-tab-list aria-label="Files">
 *       <button ruTab value="diff">Diff</button>
 *       <button ruTab value="readme">README.md</button>
 *     </ru-tab-list>
 *     <div ruTabPanel value="diff">…</div>
 *     <div ruTabPanel value="readme">…</div>
 *   </ru-tabs>
 *
 * In the joined variants the join slides from tab to tab with the thumb's spring.
 */
@Component({
  selector: 'ru-tabs',
  imports: [RuShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './tabs.scss',
  hostDirectives: [
    {
      directive: NgpTabset,
      inputs: ['ngpTabsetValue: value', 'ngpTabsetActivateOnFocus: activateOnFocus'],
      outputs: ['ngpTabsetValueChange: valueChange'],
    },
  ],
  template: `
    <div class="ru-tabs-frame" [ruShape]="frameKind()" [ruShapeTarget]="join()">
      <ng-content select="ru-tab-list" />
      <div #panels class="ru-tabs-panels"><ng-content /></div>
    </div>
  `,
  host: { class: 'ru-tabs', '[attr.data-variant]': 'variant()', '[attr.data-fill]': 'fill() ? "" : null' },
})
export class RuTabs {
  readonly variant = input<RuTabsVariant>('joined');
  /** Stretch the frame and the active panel to the height the parent gives the tabs (a flex column). */
  readonly fill = input(false, { transform: booleanAttribute });

  private readonly motion = inject(RuMotion);
  private readonly injector = inject(Injector);
  private readonly tabset = inject(NgpTabset);
  private readonly list = contentChild(RuTabList);
  private readonly tabs = contentChildren(RuTab, { descendants: true });
  private readonly panelList = contentChildren(RuTabPanel, { descendants: true });
  private readonly frame = viewChild.required(RuShape);
  private readonly panels = viewChild.required<ElementRef<HTMLElement>>('panels');
  private readonly follow = shapeFollower(this.frame, () => [this.join(), this.panels().nativeElement]);

  readonly activeTab = computed(() => this.tabs().find((t) => t.active())?.el ?? null);
  protected readonly joined = computed(() => JOINED.includes(this.variant()));
  protected readonly frameKind = computed<ShapeKind>(() => (this.joined() ? tabsShape : noSurface));
  protected readonly join = computed(() => (this.joined() ? (this.list()?.thumb().nativeElement ?? null) : null));

  constructor() {
    loadEffectStyles();
    this.tabset.valueChange.subscribe((next) => this.swap(next));
    afterRenderEffect(() => {
      this.activeTab();
      if (untracked(this.join)) untracked(this.follow);
    });
  }

  /** Runs before the DOM updates: the old panel is still visible and can be cloned. */
  private swap(next: string | undefined): void {
    if (this.motion.instant()) return;
    // The signals already hold the new value; the DOM still marks the old tab and panel.
    const isOld = (el: HTMLElement) => el.hasAttribute('data-active');
    const old = this.panelList().find((p) => isOld(p.el));
    const values = this.tabs().map((t) => t.value());
    const from = values.indexOf(this.tabs().find((t) => isOld(t.el))?.value());
    const dir = Math.sign(values.indexOf(next) - from);
    if (!old) return;
    const host = this.panels().nativeElement;
    const height = host.offsetHeight;
    const snap = snapshotSwap(host, old.el);
    snap.ghost.removeAttribute('id');
    afterNextRender(
      {
        write: () => {
          const body = this.panelList().find((p) => p.active())?.el;
          if (!body) return;
          const duration = this.motion.ms(RU_DURATION.move);
          playSwap(host, body, snap, { dir, axis: 'x', distance: '24px', duration, easing: RU_EASE.io });
          const to = host.offsetHeight;
          if (!this.fill() && Math.abs(to - height) > 0.5) {
            host.animate([{ height: `${height}px` }, { height: `${to}px` }], { duration, easing: RU_EASE.io });
          }
        },
      },
      { injector: this.injector },
    );
  }
}

export const RU_TABS = [RuTabs, RuTabList, RuTab, RuTabPanel] as const;
