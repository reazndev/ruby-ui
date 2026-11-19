import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChildren,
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
import { ruChevronDown, ruPanelLeft } from '../../icons/icons';
import { redrawWhileMoving } from '../shared/follow';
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

/**
 * An app sidebar with sections, a sliding active item and a collapse toggle, next to the main
 * content. Arrow keys, Home and End move between items (ng-primitives roving focus).
 *
 *   <ru-sidebar variant="joined" [(collapsed)]="collapsed">
 *     <span ruSidebarHeader>Acme</span>
 *     <ru-sidebar-section label="Workspace">
 *       <a ruSidebarItem label="Inbox" [icon]="ruInbox" badge="4" active></a>
 *     </ru-sidebar-section>
 *     <div ruSidebarMain>…</div>
 *   </ru-sidebar>
 */
@Component({
  selector: 'ru-sidebar',
  imports: [RuIndicator, RuShape, RuIcon],
  providers: [provideRovingFocusGroupState()],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './sidebar.scss',
  template: `
    <div class="ru-side-frame" [ruShape]="kind()" [ruShapeTarget]="joined() ? thumb : null">
      <aside #aside class="ru-side">
        <div class="ru-side-top">
          <ng-content select="[ruSidebarHeader]" />
          <button class="ru-side-toggle" type="button" [attr.aria-label]="collapsed() ? 'Expand sidebar' : 'Collapse sidebar'" [attr.aria-expanded]="!collapsed()" (click)="collapsed.set(!collapsed())">
            <ru-icon [icon]="panel" />
          </button>
        </div>
        <nav #nav class="ru-side-nav" [attr.aria-label]="label()">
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
    '[attr.data-collapsed]': 'collapsed() ? "" : null',
  },
})
export class RuSidebar {
  readonly variant = input<RuSidebarVariant>('raised');
  readonly collapsed = model(false);
  readonly label = input('Sidebar');

  protected readonly panel = ruPanelLeft;
  private readonly items = contentChildren(RuSidebarItem, { descendants: true });
  private readonly frame = viewChild.required(RuShape);
  private readonly aside = viewChild.required<ElementRef<HTMLElement>>('aside');
  private readonly thumb = viewChild.required<ElementRef<HTMLElement>>('thumb');
  private readonly nav = viewChild.required<ElementRef<HTMLElement>>('nav');
  protected readonly joined = computed(() => this.variant() === 'joined');
  protected readonly kind = computed<ShapeKind>(() => (this.joined() ? sideTabsShape : () => null));
  /** The active item, unless its section is folded away. */
  protected readonly activeEl = computed(
    () => this.items().find((i) => i.active() && i.section?.open() !== false)?.el ?? null,
  );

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
      this.collapsed();
      this.variant();
      untracked(() => {
        const frame = this.frame();
        redrawWhileMoving(this, () => frame.redraw(), () => [this.thumb().nativeElement, this.aside().nativeElement]);
      });
    });
  }
}

export const RU_SIDEBAR = [RuSidebar, RuSidebarSection, RuSidebarItem] as const;
