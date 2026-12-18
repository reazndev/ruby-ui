import {
  AnimationCallbackEvent,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import {
  NgpBreadcrumbItem,
  NgpBreadcrumbLink,
  NgpBreadcrumbList,
  NgpBreadcrumbPage,
  NgpBreadcrumbSeparator,
  NgpBreadcrumbs,
} from 'ng-primitives/breadcrumbs';
import { layoutSize } from '../../foundations/shape/box';
import { RubyShape } from '../../foundations/shape/shape';
import { RubyIndicator } from '../../foundations/indicator/indicator';
import { hoverZone } from '../../foundations/interactions/hover-zone';
import { RubyIcon } from '../../icons/icon';
import { RubyIconData } from '../../icons/format';
import { rubyChevronRight, rubyEllipsis } from '../../icons/icons';
import { NgpMenuTrigger, provideMenuConfig } from 'ng-primitives/menu';
import { RouterLink, UrlTree } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';
import { RUBY_MENU_FLOAT, RubyMenu, RubyMenuItem, RubyMenuTrigger } from '../../overlays/menu';
import { floatConfig } from '../../overlays/float';
import { RUBY_DURATION, RUBY_EASE, RubyMotion } from '../../foundations/motion/motion';
import { foldChip, resizeChip, unfoldChip } from '../../display/chip';
import { RubyMeasure, rubySizes } from '../../foundations/layout/sizes';
import { injectRubyLabels } from '../../services/labels';

export interface RubyCrumb {
  readonly label: string;
  readonly href?: string;
  /** Angular router commands or a URL tree, for navigation within the current app. */
  readonly link?: readonly unknown[] | UrlTree | string;
  readonly icon?: RubyIconData;
  /** The other places at this level. Hovering the crumb (or ArrowDown on it) lists them in a menu. */
  readonly siblings?: readonly RubyCrumb[];
}

/**
 * Opens the menu of a crumb's siblings on hover or ArrowDown, so its click still navigates. Only on
 * crumbs that have siblings: the trigger announces a menu.
 */
@Directive({
  selector: '[rubyCrumbSiblings]',
  providers: [
    // The cooldown makes moving to the next crumb replace its menu at once, so the menu glides over.
    floatConfig(provideMenuConfig, {
      ...RUBY_MENU_FLOAT,
      placement: 'bottom-start',
      triggers: ['hover', 'arrowkey'],
      showDelay: 90,
      hideDelay: 220,
      cooldown: 300,
    }),
  ],
  hostDirectives: [{ directive: NgpMenuTrigger, inputs: ['ngpMenuTrigger: rubyCrumbSiblings', 'ngpMenuTriggerContext: rubyCrumbSiblingsOf'] }],
})
class RubyCrumbSiblings {
  constructor() {
    const el: HTMLElement = inject(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    // The menu primitive always traps focus. Preserve the active control unless the user
    // is already moving between sibling menus. Arrow keys still open the menu on purpose.
    const preserveFocus = (event: PointerEvent) => {
      const doc = el.ownerDocument;
      const focused = doc.activeElement;
      if (el.closest('[data-crumb-navigating]')) {
        event.stopImmediatePropagation();
        return;
      }
      if (focused && focused !== doc.body && !focused.closest('.ruby-crumb-menu')) event.stopImmediatePropagation();
    };
    afterNextRender(() => {
      el.addEventListener('pointerenter', preserveFocus, true);
      destroy.onDestroy(() => el.removeEventListener('pointerenter', preserveFocus, true));
    });
  }
}

/** A crumb on screen, or the fold that holds the hidden middle (no crumb). */
interface RubyShownCrumb {
  readonly key: string;
  readonly crumb?: RubyCrumb;
  readonly page: boolean;
  readonly icon?: RubyIconData;
}

interface DrawnCrumb {
  readonly label: string;
  readonly width: number;
  readonly resize?: Animation;
}

/** The fold's key; it stays while the trail is refitted, so it never animates. */
const FOLD_KEY = 'fold';

/**
 * Keyed by place in the trail only, so a crumb keeps its element while the trail folds and unfolds,
 * and picking a sibling relabels the crumb in place instead of swapping it for a new one.
 */
const crumbKey = (_crumb: RubyCrumb, i: number) => String(i);

/**
 * The path to the current page (the last item), in a −1 tray with the current page as a sunken
 * pill and a hover pill on the nearest crumb. When the trail is longer than `max`, the middle
 * folds into a menu. The tray grows and shrinks with its crumbs. The sunken pill stays
 * inset from its end as it moves.
 * A crumb with `siblings` lists them in a menu on hover; picking one emits `navigate` with it.
 *
 *   <ruby-breadcrumbs [items]="[{ label: 'Home', href: '/' }, { label: 'Projects', href: '/p' }, { label: 'Ruby' }]" />
 */
@Component({
  selector: 'ruby-breadcrumbs',
  imports: [
    NgpBreadcrumbs,
    NgpBreadcrumbList,
    NgpBreadcrumbItem,
    NgpBreadcrumbLink,
    NgpBreadcrumbPage,
    NgpBreadcrumbSeparator,
    RubyShape,
    RubyIndicator,
    RubyIcon,
    RubyMenu,
    RubyMenuItem,
    RubyMenuTrigger,
    RubyCrumbSiblings,
    NgTemplateOutlet,
    RouterLink,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './breadcrumbs.scss',
  template: `
    <nav ngpBreadcrumbs [attr.aria-label]="label()">
      <ol
        #list
        class="ruby-crumbs"
        ngpBreadcrumbList
        rubyShape>
        <span class="ruby-crumbs-hover" [rubyIndicator]="hot()"></span>
        <span #thumb class="ruby-crumbs-thumb" aria-hidden="true"></span>
        @for (e of visible(); track e.key; let first = $first) {
          @if (!first) {
            <li
              class="ruby-crumb-sep"
              ngpBreadcrumbSeparator
              aria-hidden="true"
              (animate.enter)="enter($event)"
              (animate.leave)="leave($event)">
              <ruby-icon [icon]="chevronRight" />
            </li>
          }
          <li
            ngpBreadcrumbItem
            class="ruby-crumb"
            [attr.data-key]="e.key"
            (animate.enter)="enter($event)"
            (animate.leave)="leave($event)">
            @if (e.crumb; as c) {
              @if (e.page) {
                @if (c.siblings?.length) {
                  <button
                    #page
                    type="button"
                    class="ruby-crumb-link ruby-crumb-page"
                    ngpBreadcrumbPage
                    [rubyCrumbSiblings]="menu"
                    [rubyCrumbSiblingsOf]="c.siblings">{{ c.label }}</button>
                } @else {
                  <span
                    #page
                    tabindex="-1"
                    class="ruby-crumb-link ruby-crumb-page"
                    ngpBreadcrumbPage>{{ c.label }}</span>
                }
              } @else if (c.link) {
                @if (c.siblings?.length) {
                  <a
                    class="ruby-crumb-link"
                    ngpBreadcrumbLink
                    [routerLink]="c.link"
                    [rubyCrumbSiblings]="menu"
                    [rubyCrumbSiblingsOf]="c.siblings"
                    (click)="activate(c, $event)"><ng-container *ngTemplateOutlet="crumbLabel; context: { $implicit: e }" /></a>
                } @else {
                  <a
                    class="ruby-crumb-link"
                    ngpBreadcrumbLink
                    [routerLink]="c.link"
                    (click)="activate(c, $event)"><ng-container *ngTemplateOutlet="crumbLabel; context: { $implicit: e }" /></a>
                }
              } @else if (c.href) {
                @if (c.siblings?.length) {
                  <a
                    class="ruby-crumb-link"
                    ngpBreadcrumbLink
                    [href]="c.href"
                    [rubyCrumbSiblings]="menu"
                    [rubyCrumbSiblingsOf]="c.siblings"
                    (click)="activate(c, $event)"><ng-container *ngTemplateOutlet="crumbLabel; context: { $implicit: e }" /></a>
                } @else {
                  <a
                    class="ruby-crumb-link"
                    ngpBreadcrumbLink
                    [href]="c.href"
                    (click)="activate(c, $event)"><ng-container *ngTemplateOutlet="crumbLabel; context: { $implicit: e }" /></a>
                }
              } @else if (c.siblings?.length) {
                <button
                  type="button"
                  class="ruby-crumb-link"
                  ngpBreadcrumbLink
                  [rubyCrumbSiblings]="menu"
                  [rubyCrumbSiblingsOf]="c.siblings"
                  (click)="activate(c, $event)"><ng-container *ngTemplateOutlet="crumbLabel; context: { $implicit: e }" /></button>
              } @else {
                <button
                  type="button"
                  class="ruby-crumb-link"
                  ngpBreadcrumbLink
                  (click)="activate(c, $event)"><ng-container *ngTemplateOutlet="crumbLabel; context: { $implicit: e }" /></button>
              }
            } @else {
              <button
                type="button"
                class="ruby-crumb-link ruby-crumb-more"
                [rubyMenuTrigger]="menu"
                [rubyMenuTriggerContext]="hidden()"
                [attr.aria-label]="labels.breadcrumbsMore(hidden().length)">
                <ruby-icon [icon]="ellipsis" />
              </button>
            }
          </li>
        }
      </ol>
    </nav>
    <ng-template #crumbLabel let-e>
      @if (e.icon) {
        <ruby-icon [icon]="e.icon" />
      }
      <span>{{ e.crumb.label }}</span>
    </ng-template>
    <!-- The fold's hidden crumbs, or a crumb's siblings: the trigger's context, as a signal. -->
    <ng-template #menu let-crumbs>
      <ruby-menu class="ruby-crumb-menu">
        @for (c of crumbs(); track c.label + $index) {
          @if (c.link) {
            <a
              class="ruby-crumb-menu-item"
              rubyMenuItem
              [routerLink]="c.link"
              (click)="activate(c, $event)">{{ c.label }}</a>
          } @else if (c.href) {
            <a
              class="ruby-crumb-menu-item"
              rubyMenuItem
              [href]="c.href"
              (click)="activate(c, $event)">{{ c.label }}</a>
          } @else {
            <button type="button" rubyMenuItem (click)="activate(c, $event)">{{ c.label }}</button>
          }
        }
      </ruby-menu>
    </ng-template>
  `,
  host: { class: 'ruby-breadcrumbs' },
})
export class RubyBreadcrumbs {
  protected readonly labels = injectRubyLabels();
  readonly items = input.required<readonly RubyCrumb[]>();
  /** Most crumbs shown, the current page included; the middle folds into a menu. */
  readonly max = input(4);
  readonly label = input(this.labels.breadcrumbs);
  /** Emits the crumb that was clicked, for router navigation. */
  readonly navigate = output<RubyCrumb>();

  protected readonly chevronRight = rubyChevronRight;
  protected readonly ellipsis = rubyEllipsis;
  protected readonly hot = signal<HTMLElement | null>(null);
  private readonly injector = inject(Injector);
  private readonly page = viewChild<ElementRef<HTMLElement>>('page');
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly thumb = viewChild.required<ElementRef<HTMLElement>>('thumb');
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  private fitting = 0;
  /** The `items` on screen, so enter and leave can tell navigating from refitting. */
  private rendered: readonly RubyCrumb[] | null = null;
  private drawn = new Map<string, DrawnCrumb>();
  private thumbResize?: Animation;
  private readonly moving = new WeakMap<HTMLElement, Animation>();

  private readonly trail = computed(() => this.items().slice(0, -1));
  /** `max`, lowered while labels would be cut off in the space there is. */
  private readonly fit = signal(Infinity);
  private readonly shown = computed(() => Math.max(2, Math.min(this.max(), this.fit())));
  private readonly folds = computed(() => this.trail().length > this.shown() - 1);
  private readonly tailLength = computed(() => (this.folds() ? Math.max(0, this.shown() - 2) : 0));
  protected readonly hidden = computed(() => (this.folds() ? this.trail().slice(1, this.trail().length - this.tailLength()) : []));
  /** The crumbs on screen in order: the first, the fold, the last few and the current page. */
  protected readonly visible = computed<readonly RubyShownCrumb[]>(() => {
    const items = this.items();
    const folds = this.folds();
    const all = items.map((crumb, i): RubyShownCrumb => {
      const page = i === items.length - 1;
      // Folded, only the first crumb keeps its icon.
      return { key: crumbKey(crumb, i), crumb, page, icon: page || (folds && i > 0) ? undefined : crumb.icon };
    });
    const hidden = this.hidden().length;
    return hidden ? [all[0], { key: FOLD_KEY, page: false }, ...all.slice(1 + hidden)] : all;
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const list = this.list().nativeElement;
      // The current page has its own sunken pill, also when it is a button that lists its siblings.
      const zone = hoverZone(list, ':is(a, button).ruby-crumb-link:not(.ruby-crumb-page)', (item) => this.hot.set(item));
      // The container, not the host: the host may shrink to fit the crumbs it shows.
      const container = this.host.parentElement ?? this.host;
      let width = 0;
      const refit: RubyMeasure = () => this.refit();
      const resized: RubyMeasure = ([entry]) => {
        if (entry.contentRect.width === width) return;
        width = entry.contentRect.width;
        rubySizes.schedule(refit);
      };
      rubySizes.observe(container, resized);
      destroyRef.onDestroy(() => {
        zone.destroy();
        rubySizes.unobserve(container, resized);
        rubySizes.cancel(refit);
      });
    });
    afterRenderEffect((cleanup) => {
      const page = this.page()?.nativeElement;
      const thumb = this.thumb().nativeElement;
      if (!page) {
        thumb.style.width = '0px';
        return;
      }
      const size: RubyMeasure = () => {
        const [width] = layoutSize(page);
        return () => (thumb.style.width = `${width}px`);
      };
      const resized: RubyMeasure = () => rubySizes.schedule(size);
      rubySizes.observe(page, resized);
      cleanup(() => {
        rubySizes.unobserve(page, resized);
        rubySizes.cancel(size);
      });
    });
    afterRenderEffect(() => {
      const items = this.items();
      const visible = this.visible();
      untracked(() => this.resize(visible));
      if (this.navigating()) this.refit(false);
      // Angular runs enter and leave after this effect.
      requestAnimationFrame(() => (this.rendered = items));
    });
    afterRenderEffect(() => {
      this.max();
      untracked(() => this.refit());
    });
  }

  private readonly resumeHover = () => {
    this.host.removeAttribute('data-crumb-navigating');
    this.host.removeEventListener('pointermove', this.resumeHover);
    this.host.removeEventListener('pointerleave', this.resumeHover);
  };

  protected activate(crumb: RubyCrumb, event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement;
    const doc = target.ownerDocument;
    if (event.detail > 0) {
      this.host.setAttribute('data-crumb-navigating', '');
      this.host.addEventListener('pointermove', this.resumeHover, { once: true });
      this.host.addEventListener('pointerleave', this.resumeHover, { once: true });
    }
    if (event.detail === 0 && doc.activeElement === target) {
      afterNextRender(() => {
        if (!target.isConnected && doc.activeElement === doc.body) {
          this.page()?.nativeElement.focus({ preventScroll: true });
        }
      }, { injector: this.injector });
    }
    this.navigate.emit(crumb);
  }

  protected enter(event: AnimationCallbackEvent): void {
    this.fold(event, unfoldChip);
  }

  protected leave(event: AnimationCallbackEvent): void {
    this.fold(event, foldChip);
  }

  private fold(event: AnimationCallbackEvent, animate: typeof foldChip): void {
    const el = event.target as HTMLElement;
    if (this.motion.instant() || !this.navigating()) return event.animationComplete();
    this.play(el, () => animate(el, this.motion.ms(RUBY_DURATION.move)), () => event.animationComplete());
  }

  /** A link becoming the page changes padding and can lose its icon even if its label stays the same. */
  private resize(visible: readonly RubyShownCrumb[]): void {
    const list = this.list().nativeElement;
    const animate = this.navigating() && !this.motion.instant();
    const duration = this.motion.ms(RUBY_DURATION.move);
    const drawn = new Map<string, DrawnCrumb>();
    const thumb = this.thumb().nativeElement;
    const [from] = layoutSize(thumb);
    this.thumbResize?.cancel();
    list.setAttribute('data-sizing', '');
    for (const e of visible) {
      const el = list.querySelector<HTMLElement>(`.ruby-crumb[data-key="${e.key}"]`);
      const link = el?.firstElementChild;
      if (!e.crumb || !el || !(link instanceof HTMLElement)) continue;
      const before = this.drawn.get(e.key);
      // On a second pick, start at the width on screen and measure the new label unconstrained.
      const interrupted = before?.resize?.playState === 'running';
      const start = interrupted ? layoutSize(link)[0] : before?.width;
      before?.resize?.cancel();
      const [width] = layoutSize(link);
      const resize = animate && start !== undefined && start !== width
        ? this.play(el, () => resizeChip(link, start, width, duration))
        : undefined;
      drawn.set(e.key, { label: e.crumb.label, width, resize });
      if (animate && e.page && from && from !== width) {
        this.thumbResize = thumb.animate([{ width: `${from}px` }, { width: `${width}px` }], { duration, easing: RUBY_EASE.io });
      }
      if (animate && before && before.label !== e.crumb.label) {
        link.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: RUBY_EASE.out });
      }
    }
    list.removeAttribute('data-sizing');
    this.drawn = drawn;
  }

  private play(el: HTMLElement, start: () => Animation, finish?: () => void): Animation {
    el.setAttribute('data-moving', '');
    const animation = start();
    this.moving.set(el, animation);
    const done = () => {
      if (this.moving.get(el) === animation) {
        this.moving.delete(el);
        el.removeAttribute('data-moving');
      }
      finish?.();
    };
    animation.finished.then(done, done);
    return animation;
  }

  /** True while rendering a new `items`, as opposed to refitting the same trail. */
  private navigating(): boolean {
    return this.rendered !== null && this.rendered !== this.items();
  }

  /** Shows as many crumbs as fit: starts from `max` and folds one more while a label is cut off. */
  private refit(expand = true): void {
    const win = this.host.ownerDocument.defaultView;
    if (!win) return;
    const token = ++this.fitting;
    if (expand) this.fit.set(Infinity);
    const check = () => {
      if (token !== this.fitting) return;
      // Crumbs folding or unfolding are narrow on purpose: measure once they have settled.
      if (this.host.querySelector('[data-moving]')) return void win.requestAnimationFrame(check);
      const labels = this.host.querySelectorAll<HTMLElement>('.ruby-crumb :is(.ruby-crumb-link > span, .ruby-crumb-page)');
      const cut = [...labels].some((el) => el.scrollWidth > el.clientWidth + 1);
      if (!cut || this.shown() <= 2) return;
      this.fit.set(this.shown() - 1);
      // Two frames: one for the view to update, one to measure it.
      win.requestAnimationFrame(() => win.requestAnimationFrame(check));
    };
    win.requestAnimationFrame(() => win.requestAnimationFrame(check));
  }
}
