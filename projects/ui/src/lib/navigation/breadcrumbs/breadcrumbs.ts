import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  type AnimationCallbackEvent,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  signal,
  TemplateRef,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { RouterLink, type UrlTree } from '@angular/router';
import {
  NgpBreadcrumbItem,
  NgpBreadcrumbLink,
  NgpBreadcrumbList,
  NgpBreadcrumbPage,
  NgpBreadcrumbs,
  NgpBreadcrumbSeparator,
} from 'ng-primitives/breadcrumbs';
import { NgpMenuTrigger, provideMenuConfig } from 'ng-primitives/menu';

import { foldChip, resizeChip, unfoldChip } from '../../display/chip';
import { injectRubyDefaults } from '../../foundations/config/defaults';
import { RubyIndicator } from '../../foundations/indicator/indicator';
import { hoverZone } from '../../foundations/interactions/hover-zone';
import { type RubyMeasure, rubySizes } from '../../foundations/layout/sizes';
import { RUBY_EASE } from '../../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';
import { layoutSize } from '../../foundations/shape/box';
import { RubyShape } from '../../foundations/shape/shape';
import { requireElement } from '../../foundations/targets';
import { type RubyIconData } from '../../icons/format';
import { RubyIcon } from '../../icons/icon';
import { rubyChevronRight, rubyEllipsis } from '../../icons/icons';
import { floatConfig } from '../../overlays/float';
import { RUBY_MENU_FLOAT, RubyMenu, RubyMenuItem, RubyMenuTrigger } from '../../overlays/menu';
import { injectLabelOr, injectRubyLabels } from '../../services/labels';

export interface RubyCrumb {
  readonly label: string;
  readonly href?: string;
  /** Angular router commands or a URL tree, for navigation within the current app. */
  readonly link?: readonly unknown[] | UrlTree | string;
  readonly icon?: RubyIconData;
  /** The other places at this level. Hovering the crumb (or ArrowDown on it) lists them in a menu. */
  readonly siblings?: readonly RubyCrumb[];
}

/** What a `rubyCrumb` template gets for one crumb. */
export interface RubyCrumbContext {
  readonly $implicit: RubyCrumb;
  /** Where the crumb shows: in the trail, as the current page, or in a menu (the fold or siblings). */
  readonly place: 'trail' | 'page' | 'menu';
  /** The icon the default content shows here; a folded trail keeps only the first crumb's. */
  readonly icon?: RubyIconData;
}

/**
 * Custom content for every crumb, in the trail, on the current page and in its menus. The crumb
 * keeps its link or button, so the content needs no interactive elements of its own.
 */
@Directive({ selector: 'ng-template[rubyCrumb]' })
export class RubyCrumbTemplate {
  static ngTemplateContextGuard(
    _dir: RubyCrumbTemplate,
    _context: unknown,
  ): _context is RubyCrumbContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyCrumbContext>>(TemplateRef);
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
  hostDirectives: [
    {
      directive: NgpMenuTrigger,
      inputs: ['ngpMenuTrigger: rubyCrumbSiblings', 'ngpMenuTriggerContext: rubyCrumbSiblingsOf'],
    },
  ],
})
class RubyCrumbSiblings {
  constructor() {
    const el: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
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
      if (focused && focused !== doc.body && !focused.closest('.ruby-crumb-menu')) {
        event.stopImmediatePropagation();
      }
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

/** The middle crumbs that fold away when the trail shows `count` crumbs, the page included. */
function foldedCrumbs(items: readonly RubyCrumb[], count: number): readonly RubyCrumb[] {
  const trail = items.slice(0, -1);
  return trail.length > count - 1 ? trail.slice(1, trail.length - Math.max(0, count - 2)) : [];
}

/** The crumbs on screen in order: the first, the fold, the last few and the current page. */
function shownCrumbs(items: readonly RubyCrumb[], count: number): readonly RubyShownCrumb[] {
  const hidden = foldedCrumbs(items, count).length;
  const all = items.map((crumb, i): RubyShownCrumb => {
    const page = i === items.length - 1;
    // Folded, only the first crumb keeps its icon.
    return {
      key: crumbKey(crumb, i),
      crumb,
      page,
      icon: page || (hidden > 0 && i > 0) ? undefined : crumb.icon,
    };
  });
  return hidden > 0 ? [all[0], { key: FOLD_KEY, page: false }, ...all.slice(1 + hidden)] : all;
}

/**
 * The path to the current page (the last item), in a −1 tray with the current page as a sunken
 * pill and a hover pill on the nearest crumb. When the trail is longer than `max`, the middle
 * folds into a menu. The tray grows and shrinks with its crumbs. The sunken pill stays
 * inset from its end as it moves.
 * A crumb with `siblings` lists them in a menu on hover; picking one emits `navigate` with it.
 * An `ng-template rubyCrumb` replaces the label inside every crumb and menu item.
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
  templateUrl: './breadcrumbs.html',
  host: { class: 'ruby-breadcrumbs' },
})
export class RubyBreadcrumbs {
  protected readonly labels = injectRubyLabels();
  readonly items = input.required<readonly RubyCrumb[]>();
  /** Most crumbs shown, the current page included; the middle folds into a menu. */
  readonly max = input(injectRubyDefaults('breadcrumbs').max ?? 4);
  readonly labelOverride = input<string>(undefined, { alias: 'label' });
  readonly label = injectLabelOr(this.labelOverride, 'breadcrumbs');
  /** Emits the crumb that was clicked, for router navigation. */
  readonly navigate = output<RubyCrumb>();
  protected readonly custom = contentChild(RubyCrumbTemplate);

  protected readonly chevronRight = rubyChevronRight;
  protected readonly ellipsis = rubyEllipsis;
  protected readonly hot = signal<HTMLElement | null>(null);
  private readonly injector = inject(Injector);
  private readonly page = viewChild<ElementRef<HTMLElement>>('page');
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly thumb = viewChild.required<ElementRef<HTMLElement>>('thumb');
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  /** The container width each refused crumb count needs, so a resize only unfolds what has room. */
  private readonly needs = new Map<number, number>();
  /** The `items` on screen, so enter and leave can tell navigating from refitting. */
  private rendered: readonly RubyCrumb[] | null = null;
  private drawn = new Map<string, DrawnCrumb>();
  private thumbResize?: Animation;
  private readonly moving = new WeakMap<HTMLElement, Animation>();

  /** `max`, lowered while labels would be cut off in the space there is. */
  private readonly fit = signal(Infinity);
  private readonly shown = computed(() =>
    Math.max(2, Math.min(this.max(), this.fit(), this.items().length)),
  );
  protected readonly hidden = computed(() => foldedCrumbs(this.items(), this.shown()));
  protected readonly visible = computed(() => shownCrumbs(this.items(), this.shown()));

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const list = this.list().nativeElement;
      // The current page has its own sunken pill, also when it is a button that lists its siblings.
      const zone = hoverZone(list, ':is(a, button).ruby-crumb-link:not(.ruby-crumb-page)', (item) =>
        this.hot.set(item),
      );
      const container = this.container();
      const resized: RubyMeasure = () => this.unfold(container.clientWidth);
      rubySizes.observe(container, resized);
      destroyRef.onDestroy(() => {
        zone.destroy();
        rubySizes.unobserve(container, resized);
        rubySizes.cancel(this.refold);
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
      if (this.navigating()) {
        this.needs.clear();
        if (untracked(() => this.unfoldNext())) {
          return;
        }
      }
      untracked(() => this.resize(visible));
      rubySizes.afterLayout(this.refold);
      // Angular runs enter and leave after this effect.
      requestAnimationFrame(() => (this.rendered = items));
    });
    afterRenderEffect(() => {
      this.max();
      this.needs.clear();
      this.fit.set(Infinity);
    });
  }

  private readonly resumeHover = () => {
    this.host.removeAttribute('data-crumb-navigating');
    this.host.removeEventListener('pointermove', this.resumeHover);
    this.host.removeEventListener('pointerleave', this.resumeHover);
  };

  protected activate(crumb: RubyCrumb, event: MouseEvent): void {
    const target = requireElement(event.currentTarget, HTMLElement);
    const doc = target.ownerDocument;
    if (event.detail > 0) {
      this.host.setAttribute('data-crumb-navigating', '');
      this.host.addEventListener('pointermove', this.resumeHover, { once: true });
      this.host.addEventListener('pointerleave', this.resumeHover, { once: true });
    }
    if (event.detail === 0 && doc.activeElement === target) {
      afterNextRender(
        () => {
          if (!target.isConnected && doc.activeElement === doc.body) {
            this.page()?.nativeElement.focus({ preventScroll: true });
          }
        },
        { injector: this.injector },
      );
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
    const el = requireElement(event.target, HTMLElement);
    if (this.motion.instant() || !this.navigating()) {
      event.animationComplete();
      return;
    }
    this.play(
      el,
      () => animate(el, this.motion.ms(RUBY_DURATION.move)),
      () => event.animationComplete(),
    );
  }

  /** A link becoming the page changes padding and can lose its icon even if its label stays the same. */
  private resizeLink(
    el: HTMLElement,
    link: HTMLElement,
    before: DrawnCrumb | undefined,
    animate: boolean,
    duration: number,
  ) {
    // On a second pick, start at the width on screen and measure the new label unconstrained.
    const interrupted = before?.resize?.playState === 'running';
    const start = interrupted ? layoutSize(link)[0] : before?.width;
    before?.resize?.cancel();
    const [width] = layoutSize(link);
    const resize =
      animate && start !== undefined && start !== width
        ? this.play(el, () => resizeChip(link, start, width, duration))
        : undefined;
    return { width, resize };
  }

  private resizeThumb(thumb: HTMLElement, from: number, width: number, duration: number): void {
    if (Boolean(from) && from !== width) {
      this.thumbResize = thumb.animate([{ width: `${from}px` }, { width: `${width}px` }], {
        duration,
        easing: RUBY_EASE.io,
      });
    }
  }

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
      if (!e.crumb || !el || !(link instanceof HTMLElement)) {
        continue;
      }
      const before = this.drawn.get(e.key);
      const { width, resize } = this.resizeLink(el, link, before, animate, duration);
      drawn.set(e.key, { label: e.crumb.label, width, resize });
      if (!animate) {
        continue;
      }
      if (e.page) {
        this.resizeThumb(thumb, from, width, duration);
      }
      if (before && before.label !== e.crumb.label) {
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

  /** The container, not the host: the host may shrink to fit the crumbs it shows. */
  private container(): HTMLElement {
    return this.host.parentElement ?? this.host;
  }

  /** On a resize, shows the most crumbs that were not refused for needing more than `width`. */
  private unfold(width: number): () => void {
    const refused = [...this.needs].filter(([, need]) => need > width).map(([count]) => count);
    const refold = this.refold([]);
    return () => {
      this.fit.set(Math.min(...refused) - 1);
      refold?.();
    };
  }

  /**
   * A new trail can have room for more crumbs than the last one. Opens it that far before the first
   * paint; returns whether that changes the crumbs on screen.
   */
  private unfoldNext(): boolean {
    const items = this.items();
    const most = Math.min(this.max(), items.length);
    if (this.fit() >= most) {
      return false;
    }
    const width = this.container().clientWidth;
    const count = Array.from({ length: most }, (_, i) => most - i).find(
      (n) => n > this.shown() && this.widthOf(shownCrumbs(items, n)) <= width,
    );
    if (count === undefined) {
      return false;
    }
    this.fit.set(count);
    return true;
  }

  /** The width the crumbs would take, from plain copies laid out for one read. */
  private widthOf(crumbs: readonly RubyShownCrumb[]): number {
    const list = this.list().nativeElement;
    const create = (tag: string, className: string, ...children: Array<Node | string>) => {
      const el = list.ownerDocument.createElement(tag);
      el.className = className;
      el.append(...children);
      return el;
    };
    const icon = () => {
      const el = create('ruby-icon', '');
      el.style.width = '1em';
      return el;
    };
    const link = ({ crumb, page, icon: lead }: RubyShownCrumb) => {
      if (!crumb) {
        return create('span', 'ruby-crumb-link ruby-crumb-more', icon());
      }
      return page
        ? create('span', 'ruby-crumb-link ruby-crumb-page', crumb.label)
        : create(
            'span',
            'ruby-crumb-link',
            ...(lead ? [icon()] : []),
            create('span', '', crumb.label),
          );
    };
    const ruler = requireElement(list.cloneNode(false), HTMLElement);
    ruler.setAttribute('data-sizing', '');
    Object.assign(ruler.style, { position: 'absolute', visibility: 'hidden', maxWidth: 'none' });
    ruler.append(
      ...crumbs.flatMap((e, i) => [
        ...(i > 0 ? [create('li', 'ruby-crumb-sep', icon())] : []),
        create('li', 'ruby-crumb', link(e)),
      ]),
    );
    this.host.append(ruler);
    const [width] = layoutSize(ruler);
    ruler.remove();
    return width;
  }

  /** Folds one more crumb while a label is cut off. Runs again after each render of the trail. */
  private readonly refold: RubyMeasure = () => {
    // Crumbs folding or unfolding are narrow on purpose: measure once they have settled.
    if (this.host.querySelector('[data-moving]')) {
      return () => rubySizes.schedule(this.refold);
    }
    const missing = [
      ...this.host.querySelectorAll<HTMLElement>(
        '.ruby-crumb :is(.ruby-crumb-link > span, .ruby-crumb-page)',
      ),
    ]
      .map((el) => el.scrollWidth - el.clientWidth)
      .filter((cut) => cut > 1)
      .reduce((sum, cut) => sum + cut, 0);
    const shown = this.shown();
    if (missing === 0 || shown <= 2) {
      return;
    }
    const need = this.container().clientWidth + missing;
    return () => {
      this.needs.set(shown, need);
      this.fit.set(shown - 1);
    };
  };
}
