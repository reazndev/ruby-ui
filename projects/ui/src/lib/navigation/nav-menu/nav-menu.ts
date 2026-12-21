import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  HostAttributeToken,
  inject,
  Injector,
  input,
  signal,
  untracked,
  viewChild,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';
import {
  injectNavigationMenuState,
  NgpNavigationMenu,
  NgpNavigationMenuContent,
  NgpNavigationMenuItem,
  NgpNavigationMenuLink,
  NgpNavigationMenuList,
  NgpNavigationMenuTrigger,
  provideNavigationMenuConfig,
} from 'ng-primitives/navigation-menu';

import { RubyNavContent } from './nav-content';
import { RubyNavItem } from './nav-item';
import { loadEffectStyles } from '../../effects/styles';
import { playSwap, snapshotSwap } from '../../effects/swap';
import { cancelAnimations } from '../../foundations/dom';
import { RubyIndicator } from '../../foundations/indicator/indicator';
import { hoverZone } from '../../foundations/interactions/hover-zone';
import { type RubyMeasure, rubySizes } from '../../foundations/layout/sizes';
import { RUBY_EASE } from '../../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';
import { nonZeroOr } from '../../foundations/numeric';
import { rectShape, type ShapeKind, tabsShape } from '../../foundations/shape/kinds';
import { RubyShape } from '../../foundations/shape/shape';
import { relatedNode } from '../../foundations/targets';
import { RubyIcon } from '../../icons/icon';
import { rubyChevronDown } from '../../icons/icons';
import {
  closeSurface,
  growSurface,
  openTiming,
  reverseSurface,
  type SurfaceTiming,
} from '../../overlays/float-grow';
import { shapeFollower } from '../shared/follow';

/**
 * - `slide`: one floating panel below the bar that slides and resizes between triggers.
 * - `morph`: the same panel grows out of the open trigger, joined to it with concave corners,
 *   and the join travels with the panel.
 */
export type RubyNavMenuVariant = 'slide' | 'morph';

/** The panel's box: offset from the bar and from its resting top, and its size. */
interface NavPanelBox {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** A link inside a nav panel; arrow keys move between them. */
@Directive({
  selector: '[rubyNavLink]',
  hostDirectives: [
    { directive: NgpNavigationMenuLink, inputs: ['ngpNavigationMenuLinkActive: current'] },
  ],
  host: { class: 'ruby-nav-link' },
})
export class RubyNavLink {}

/** Exposes an element's injector to the template, so panel content resolves the right trigger. */
@Directive({ selector: '[rubyNavScope]', exportAs: 'rubyNavScope' })
export class RubyNavScope {
  readonly injector = inject(Injector);
  readonly el: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly item = input.required<RubyNavItem | null>({ alias: 'rubyNavScope' });
}

/**
 * A top navigation bar whose triggers open one shared panel, Stripe and Radix style: moving between
 * triggers slides and resizes the panel instead of closing one and opening another, and the
 * content swaps in the direction of travel. State, delays, keyboard and ARIA come from
 * ng-primitives' navigation menu; the panel is a +1 surface drawn by the shape engine.
 *
 *   <ruby-nav-menu aria-label="Main">
 *     <ruby-nav-item label="Products"><ng-template rubyNavContent>
 *       <a rubyNavLink href="/sites">Sites</a>
 *     </ng-template></ruby-nav-item>
 *     <ruby-nav-item label="Pricing" href="/pricing" />
 *   </ruby-nav-menu>
 */
@Component({
  selector: 'ruby-nav-menu',
  imports: [
    NgTemplateOutlet,
    NgpNavigationMenuList,
    NgpNavigationMenuItem,
    NgpNavigationMenuTrigger,
    NgpNavigationMenuLink,
    NgpNavigationMenuContent,
    RubyNavScope,
    RubyShape,
    RubyIndicator,
    RubyIcon,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './nav-menu.scss',
  providers: [provideNavigationMenuConfig({ showDelay: 90, hideDelay: 220 })],
  hostDirectives: [
    {
      directive: NgpNavigationMenu,
      inputs: [
        'ngpNavigationMenuValue: value',
        'ngpNavigationMenuShowDelay: showDelay',
        'ngpNavigationMenuHideDelay: hideDelay',
      ],
      outputs: ['ngpNavigationMenuValueChange: valueChange'],
    },
  ],
  template: `
    <div
      #list
      class="ruby-nav-list"
      ngpNavigationMenuList
      [attr.aria-label]="label"
    >
      <span
        class="ruby-nav-hover"
        [rubyIndicator]="hot()"
      ></span>
      <span
        #join
        class="ruby-nav-join"
        [rubyIndicator]="joinTo()"
      ></span>
      @for (item of items(); track item.key()) {
        <div
          class="ruby-nav-entry"
          ngpNavigationMenuItem
          [ngpNavigationMenuItemValue]="item.key()"
        >
          @if (item.content()) {
            <button
              class="ruby-nav-trigger"
              [ngpNavigationMenuTrigger]="undefined"
              [ngpNavigationMenuTriggerDisabled]="item.disabled()"
              [disabled]="item.disabled()"
              [rubyNavScope]="item"
            >
              {{ item.label()
              }}<ruby-icon
                class="ruby-nav-chevron"
                [icon]="chevron"
              />
            </button>
          } @else {
            <a
              class="ruby-nav-trigger"
              ngpNavigationMenuLink
              [ngpNavigationMenuLinkActive]="item.current()"
              [attr.aria-disabled]="item.disabled() ? 'true' : null"
              [attr.data-disabled]="item.disabled() ? '' : null"
              [attr.href]="item.disabled() ? null : item.href()"
              >{{ item.label() }}</a
            >
          }
        </div>
      }
    </div>
    <div
      #viewport
      class="ruby-nav-viewport"
      [attr.data-open]="open() ? '' : null"
      [attr.data-variant]="variant()"
    >
      <div
        #surface
        class="ruby-nav-surface"
        [rubyShape]="kind()"
        [rubyShapeTarget]="morph() ? join : null"
      >
        <div
          #clip
          class="ruby-nav-clip"
        >
          <div
            #body
            class="ruby-nav-body"
          >
            @if (shownScope(); as scope) {
              <ng-container
                *ngTemplateOutlet="
                  panel;
                  context: { $implicit: scope.item() };
                  injector: scope.injector
                "
              />
            }
          </div>
        </div>
      </div>
    </div>
    <ng-template
      #panel
      let-item
    >
      <div
        class="ruby-nav-content"
        ngpNavigationMenuContent
        [rubyNavScope]="item"
        #content="rubyNavScope"
      >
        <ng-container *ngTemplateOutlet="item.content().template; injector: content.injector" />
      </div>
    </ng-template>
  `,
  host: { class: 'ruby-nav-menu', '[attr.data-variant]': 'variant()' },
})
export class RubyNavMenu {
  readonly variant = input<RubyNavMenuVariant>('slide');
  /** The host's aria-label also names the menubar inside the navigation landmark. */
  protected readonly label = inject(new HostAttributeToken('aria-label'), { optional: true });

  protected readonly chevron = rubyChevronDown;
  protected readonly items = contentChildren(RubyNavItem);
  private readonly scopes = viewChildren(RubyNavScope);
  private readonly state = injectNavigationMenuState();
  private readonly motion = inject(RubyMotion);
  private readonly injector = inject(Injector);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private growth: Animation[] = [];
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly viewport = viewChild.required<ElementRef<HTMLElement>>('viewport');
  private readonly surface = viewChild.required<ElementRef<HTMLElement>>('surface');
  private readonly clip = viewChild.required<ElementRef<HTMLElement>>('clip');
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private readonly shape = viewChild.required(RubyShape);
  private readonly join = viewChild.required<ElementRef<HTMLElement>>('join');
  private readonly follow = shapeFollower(this.shape, () => [
    this.viewport().nativeElement,
    this.join().nativeElement,
  ]);

  protected readonly hot = signal<HTMLElement | null>(null);
  /** The item whose panel is shown; kept while the panel closes so it can animate out. */
  private readonly shown = signal<string | null>(null);
  protected readonly open = computed(() => this.state().activeItem() !== null);
  protected readonly morph = computed(() => this.variant() === 'morph');
  protected readonly kind = computed<ShapeKind>(() => (this.morph() ? tabsShape : rectShape));
  private readonly triggers = computed(() =>
    this.scopes().filter((s) => s.el.matches('.ruby-nav-trigger')),
  );
  protected readonly shownScope = computed(
    () => this.triggers().find((s) => s.item()?.key() === this.shown()) ?? null,
  );
  protected readonly joinTo = computed(() =>
    this.open() ? (this.shownScope()?.el ?? null) : null,
  );

  constructor() {
    loadEffectStyles();
    const destroyRef = inject(DestroyRef);
    // The open item, set by a trigger or from outside through [value], drives the panel. Started
    // after the first render so the panel exists; effects run before the DOM updates.
    afterNextRender(() =>
      effect(
        () => {
          const next = this.state().activeItem();
          untracked(() => this.change(next));
        },
        { injector: this.injector },
      ),
    );
    afterNextRender(() => {
      const zone = hoverZone(this.list().nativeElement, '.ruby-nav-trigger', (item) =>
        this.hot.set(item),
      );
      const links = hoverZone(this.body().nativeElement, '.ruby-nav-link');
      // The bar resized (window, container) or the panel's content did (late data): place the panel
      // again, a frame later.
      const relayout: RubyMeasure = () => this.layout(this.open());
      const resized: RubyMeasure = () => rubySizes.schedule(relayout);
      const watched = [this.host, this.body().nativeElement];
      watched.forEach((el) => rubySizes.observe(el, resized));
      destroyRef.onDestroy(() => {
        zone.destroy();
        links.destroy();
        watched.forEach((el) => rubySizes.unobserve(el, resized));
        rubySizes.cancel(relayout);
      });
    });
    afterRenderEffect(() => {
      this.joinTo();
      this.variant();
      untracked(this.follow);
    });
    // The shared viewport replaces ng-primitives' per-trigger overlay, so Escape and outside clicks
    // close the active item here regardless of which trigger holds focus.
    effect((onCleanup) => {
      if (!this.open()) {
        return;
      }
      const doc = this.host.ownerDocument;
      const onKey = (e: KeyboardEvent) => {
        if (e.key !== 'Escape') {
          return;
        }
        e.preventDefault();
        const trigger = untracked(this.shownScope)?.el;
        const focusInside = this.host.contains(doc.activeElement);
        this.state().setActiveItem(null);
        if (focusInside) {
          trigger?.focus();
        }
      };
      const onDown = (e: PointerEvent) => {
        if (!this.host.contains(relatedNode(e.target))) {
          this.state().setActiveItem(null);
        }
      };
      doc.addEventListener('keydown', onKey);
      doc.addEventListener('pointerdown', onDown);
      onCleanup(() => {
        doc.removeEventListener('keydown', onKey);
        doc.removeEventListener('pointerdown', onDown);
      });
    });
  }

  /** Runs when the open item changes, before the DOM updates. */
  private change(next: string | null): void {
    if (next === null) {
      this.leave();
      return;
    }
    const prev = this.shown();
    const vp = this.viewport().nativeElement;
    // A panel still fading out counts as open, so reopening it turns the fade around instead of
    // growing it again from nothing.
    const wasOpen = vp.hasAttribute('data-open') || parseFloat(getComputedStyle(vp).opacity) > 0;
    const keys = this.items().map((i) => i.key());
    const dir = Math.sign(keys.indexOf(next) - keys.indexOf(prev ?? ''));
    const swap = wasOpen && prev !== null && prev !== next && !this.motion.instant();
    const snap = swap ? snapshotSwap(this.clip().nativeElement, this.body().nativeElement) : null;
    if (prev !== next || !wasOpen) {
      // Partway through growing or shrinking, the panel is smaller than its box: slide on from there.
      const drawn = swap ? this.drawnBox() : null;
      cancelAnimations(this.growth);
      this.growth = [];
      if (drawn) {
        this.place(drawn, !vp.hasAttribute('data-open'));
      }
    } else {
      reverseSurface(this.growth, this.motion.ms(RUBY_DURATION.enter));
    }
    this.shown.set(next);
    afterNextRender(
      {
        write: () => {
          this.layout(swap);
          if (snap) {
            const duration = this.motion.ms(RUBY_DURATION.move);
            playSwap(this.clip().nativeElement, this.body().nativeElement, snap, {
              dir,
              axis: 'x',
              distance: '40px',
              duration,
              easing: RUBY_EASE.io,
            });
          } else if (!wasOpen) {
            this.enter();
          }
        },
      },
      { injector: this.injector },
    );
  }

  /** Places and sizes the panel under the open trigger; `animate` false snaps it. */
  private layout(animate: boolean): void {
    const trigger = this.shownScope()?.el;
    if (!trigger) {
      return;
    }
    const vp = this.viewport().nativeElement;
    const body = this.body().nativeElement;
    const host = this.host.getBoundingClientRect();
    const t = trigger.getBoundingClientRect();
    const band = this.morph() ? this.list().nativeElement.offsetHeight : 0;
    const w = body.offsetWidth;
    const h = body.offsetHeight + band;
    const margin = 8;
    const page = this.host.ownerDocument.documentElement.clientWidth;
    let x = t.left + t.width / 2 - w / 2;
    if (this.morph()) {
      // Keep room for the concave joins on both sides of the trigger.
      const reach = nonZeroOr(
        parseFloat(getComputedStyle(vp).getPropertyValue('--nav-join')) + 6,
        20,
      );
      x = Math.min(Math.max(x, t.right + reach - w), t.left - reach);
    }
    x = Math.min(Math.max(x, margin), page - margin - w) - host.left;
    vp.style.setProperty('--band', `${band}px`);
    this.place({ x, y: 0, w, h }, animate && !this.motion.instant());
    this.follow();
  }

  /** The panel as it is drawn now, in the coordinates `place` takes. */
  private drawnBox(): NavPanelBox {
    const vp = this.viewport().nativeElement;
    const drawn = this.surface().nativeElement.getBoundingClientRect();
    const shift = parseFloat(getComputedStyle(vp).marginTop);
    return {
      x: drawn.left - this.host.getBoundingClientRect().left,
      y: drawn.top - vp.getBoundingClientRect().top + shift,
      w: drawn.width,
      h: drawn.height,
    };
  }

  /** Gives the panel its box; `animate` false snaps it there. A closed panel has no box transition. */
  private place(box: NavPanelBox, animate: boolean): void {
    const vp = this.viewport().nativeElement;
    vp.toggleAttribute('data-still', !animate);
    Object.entries(box).forEach(([k, v]) => vp.style.setProperty(`--${k}`, `${v}px`));
    void vp.offsetWidth;
    vp.removeAttribute('data-still');
  }

  private leave(): void {
    const trigger = this.shownScope()?.el;
    if (trigger && !this.motion.instant()) {
      this.growth = closeSurface(this.growth, this.motion.ms(RUBY_DURATION.move), (timing) =>
        this.grow(trigger, timing),
      );
    }
  }

  private grow(trigger: Element, timing: SurfaceTiming): Animation[] {
    return growSurface(
      trigger,
      this.surface().nativeElement,
      this.clip().nativeElement,
      this.body().nativeElement,
      timing,
      this.viewport().nativeElement,
    );
  }

  /** The panel grows from the trigger that opened it. */
  private enter(): void {
    const trigger = this.shownScope()?.el;
    // The join may still be travelling from where the panel last closed; land it on the trigger.
    const join = this.join().nativeElement;
    join.setAttribute('data-still', '');
    void join.offsetWidth;
    join.removeAttribute('data-still');
    if (!trigger || this.motion.instant()) {
      return;
    }
    this.growth = this.grow(trigger, openTiming(this.motion.ms(RUBY_DURATION.enter)));
  }
}

export const RubyNavMenuImports = [
  RubyNavMenu,
  RubyNavItem,
  RubyNavContent,
  RubyNavLink,
  RubyNavScope,
] as const;
