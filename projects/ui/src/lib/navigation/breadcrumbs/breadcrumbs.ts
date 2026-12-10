import {
  AnimationCallbackEvent,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  linkedSignal,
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
import { RuShape } from '../../foundations/shape/shape';
import { RuIndicator } from '../../foundations/indicator/indicator';
import { hoverZone } from '../../foundations/interactions/hover-zone';
import { RU_DURATION, RU_EASE, RuMotion } from '../../foundations/motion/motion';
import { RuIcon } from '../../icons/icon';
import { RuIconData } from '../../icons/format';
import { ruChevronRight, ruEllipsis } from '../../icons/icons';
import { RuMenu, RuMenuItem, RuMenuTrigger } from '../../overlays/menu';

export interface RuCrumb {
  readonly label: string;
  readonly href?: string;
  readonly icon?: RuIconData;
}

/** One slot in the trail. The key is the crumb's place in `items`, so a crumb that stays keeps its element. */
type Entry = { readonly key: string } & ({ readonly kind: 'more' } | { readonly kind: 'link' | 'page'; readonly crumb: RuCrumb });

/**
 * Opens or closes a crumb's width so the tray grows and shrinks with it. The label slides in from,
 * or out toward, `side` (+1 the right, −1 the left) and keeps its own width, so a thumb on it holds still.
 */
function slideWidth(el: HTMLElement, duration: number, side: number, opening: boolean): Animation {
  const width = el.getBoundingClientRect().width;
  const shut = { width: '0px', opacity: 0, transform: `translateX(${side * 10}px)`, filter: 'blur(1.2px)' };
  const open = { width: `${width}px`, opacity: 1, transform: 'none', filter: 'blur(0)' };
  el.toggleAttribute('data-sliding', true);
  const anim = el.animate(opening ? [shut, open] : [open, shut], { duration, easing: RU_EASE.out, fill: opening ? 'none' : 'forwards' });
  if (opening) anim.finished.then(() => el.removeAttribute('data-sliding'), () => undefined);
  return anim;
}

/**
 * The path to the current page (the last item), in a −1 tray with the current page as a raised
 * thumb, painted and moving like the pill tabs. When the trail is longer than `max`, the middle
 * folds into a menu. Going deeper, new crumbs open from the right and the thumb slides after them;
 * going up, the crumbs you left fold away to the right.
 *
 *   <ru-breadcrumbs [items]="[{ label: 'Home', href: '/' }, { label: 'Projects', href: '/p' }, { label: 'Ruby' }]" />
 */
@Component({
  selector: 'ru-breadcrumbs',
  imports: [
    NgpBreadcrumbs,
    NgpBreadcrumbList,
    NgpBreadcrumbItem,
    NgpBreadcrumbLink,
    NgpBreadcrumbPage,
    NgpBreadcrumbSeparator,
    RuShape,
    RuIndicator,
    RuIcon,
    RuMenu,
    RuMenuItem,
    RuMenuTrigger,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './breadcrumbs.scss',
  template: `
    <nav ngpBreadcrumbs [attr.aria-label]="label()">
      <ol #list class="ru-crumbs" ngpBreadcrumbList ruShape>
        <span #thumb class="ru-crumbs-thumb" ruShape [ruIndicator]="currentEl()"></span>
        @for (e of entries(); track e.key) {
          <li ngpBreadcrumbItem class="ru-crumb" (animate.enter)="enter($event)" (animate.leave)="leave($event)">
            @if (!$first) {
              <span class="ru-crumb-sep" ngpBreadcrumbSeparator><ru-icon [icon]="chevronRight" /></span>
            }
            @switch (e.kind) {
              @case ('more') {
                <button type="button" class="ru-crumb-link ru-crumb-more" [ruMenuTrigger]="menu" [attr.aria-label]="'Show ' + hidden().length + ' more'">
                  <ru-icon [icon]="ellipsis" />
                </button>
              }
              @case ('page') {
                <span #page class="ru-crumb-link ru-crumb-page" ngpBreadcrumbPage>
                  @if (e.crumb.icon) {
                    <ru-icon [icon]="e.crumb.icon" />
                  }
                  <span>{{ e.crumb.label }}</span>
                </span>
              }
              @default {
                @if (e.crumb.href) {
                  <a class="ru-crumb-link" ngpBreadcrumbLink [href]="e.crumb.href" (click)="navigate.emit(e.crumb)">
                    @if (e.crumb.icon) {
                      <ru-icon [icon]="e.crumb.icon" />
                    }
                    <span>{{ e.crumb.label }}</span>
                  </a>
                } @else {
                  <button type="button" class="ru-crumb-link" ngpBreadcrumbLink (click)="navigate.emit(e.crumb)">
                    @if (e.crumb.icon) {
                      <ru-icon [icon]="e.crumb.icon" />
                    }
                    <span>{{ e.crumb.label }}</span>
                  </button>
                }
              }
            }
          </li>
        }
      </ol>
    </nav>
    <ng-template #menu>
      <ru-menu>
        @for (c of hidden(); track c.label + $index) {
          @if (c.href) {
            <a class="ru-crumb-menu-item" ruMenuItem [href]="c.href" (click)="navigate.emit(c)">{{ c.label }}</a>
          } @else {
            <button type="button" ruMenuItem (click)="navigate.emit(c)">{{ c.label }}</button>
          }
        }
      </ru-menu>
    </ng-template>
  `,
  host: { class: 'ru-breadcrumbs' },
})
export class RuBreadcrumbs {
  readonly items = input.required<readonly RuCrumb[]>();
  /** Most crumbs shown, the current page included; the middle folds into a menu. */
  readonly max = input(4);
  readonly label = input('Breadcrumb');
  /** Emits the crumb that was clicked, for router navigation. */
  readonly navigate = output<RuCrumb>();

  protected readonly chevronRight = ruChevronRight;
  protected readonly ellipsis = ruEllipsis;
  private readonly motion = inject(RuMotion);
  private readonly page = viewChild<ElementRef<HTMLElement>>('page');
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private fitting = 0;
  /** Crumbs slide only after the first render, and not while a refit adds and folds them to measure. */
  private ready = false;
  private measuring = false;

  private readonly trail = computed(() => this.items().slice(0, -1));
  /** `max`, lowered while labels would be cut off in the space there is. */
  private readonly fit = signal(Infinity);
  private readonly shown = computed(() => Math.max(2, Math.min(this.max(), this.fit())));
  /** The middle crumbs folded into the menu: all but the first and the last `shown − 2` of the trail. */
  protected readonly hidden = computed(() => {
    const trail = this.trail();
    return trail.length > this.shown() - 1 ? trail.slice(1, trail.length - (this.shown() - 2)) : [];
  });
  protected readonly entries = computed<Entry[]>(() => {
    const items = this.items();
    const folded = this.hidden().length;
    return items.flatMap((crumb, i): Entry[] => {
      if (i >= 1 && i <= folded) return i === 1 ? [{ key: 'more', kind: 'more' }] : [];
      return [{ key: `${i}:${crumb.label}`, kind: i === items.length - 1 ? 'page' : 'link', crumb }];
    });
  });
  /** +1 after going deeper, −1 after going up. New crumbs come in from that side; folded ones leave the other way. */
  private readonly travel = linkedSignal<readonly RuCrumb[], number>({
    source: this.items,
    computation: (items, prev) => (prev && items.length < prev.source.length ? -1 : 1),
  });
  protected readonly currentEl = computed(() => this.page()?.nativeElement ?? null);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const zone = hoverZone(this.list().nativeElement, 'a.ru-crumb-link, button.ru-crumb-link');
      // The container, not the host: the host may shrink to fit the crumbs it shows.
      const resize = new ResizeObserver(() => requestAnimationFrame(() => this.refit()));
      resize.observe(this.host.parentElement ?? this.host);
      this.ready = true;
      destroyRef.onDestroy(() => {
        zone.destroy();
        resize.disconnect();
      });
    });
    afterRenderEffect(() => {
      this.items();
      this.max();
      untracked(() => this.refit());
    });
  }

  protected enter(event: AnimationCallbackEvent): void {
    const duration = this.slideMs();
    if (duration) slideWidth(event.target as HTMLElement, duration, untracked(this.travel), true);
    event.animationComplete();
  }

  protected leave(event: AnimationCallbackEvent): void {
    const duration = this.slideMs();
    if (!duration) return event.animationComplete();
    const done = () => event.animationComplete();
    slideWidth(event.target as HTMLElement, duration, -untracked(this.travel), false).finished.then(done, done);
  }

  private slideMs(): number {
    return this.ready && !this.measuring ? this.motion.ms(RU_DURATION.enter) : 0;
  }

  /** Shows as many crumbs as fit: starts from `max` and folds one more while a label is cut off. */
  private refit(): void {
    const win = this.host.ownerDocument.defaultView;
    if (!win) return;
    const token = ++this.fitting;
    // Resetting a lowered fit re-renders more crumbs only to measure them: no slides for those.
    this.measuring = this.fit() !== Infinity;
    this.fit.set(Infinity);
    const check = () => {
      if (token !== this.fitting) return;
      const cut = [...this.host.querySelectorAll<HTMLElement>('.ru-crumb-link > span')].some((el) => el.scrollWidth > el.clientWidth + 1);
      if (!cut || this.shown() <= 2) {
        this.measuring = false;
        return;
      }
      this.measuring = true;
      this.fit.set(this.shown() - 1);
      // Two frames: one for the view to update, one to measure it.
      win.requestAnimationFrame(() => win.requestAnimationFrame(check));
    };
    win.requestAnimationFrame(() => win.requestAnimationFrame(check));
  }
}
