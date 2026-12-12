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
import { RuIcon } from '../../icons/icon';
import { RuIconData } from '../../icons/format';
import { ruChevronRight, ruEllipsis } from '../../icons/icons';
import { RuMenu, RuMenuItem, RuMenuTrigger } from '../../overlays/menu';
import { RU_DURATION, RuMotion } from '../../foundations/motion/motion';
import { foldChip } from '../../display/chip';

export interface RuCrumb {
  readonly label: string;
  readonly href?: string;
  readonly icon?: RuIconData;
}

/** A crumb on screen, or the fold that holds the hidden middle (no crumb). */
interface RuShownCrumb {
  readonly key: string;
  readonly crumb?: RuCrumb;
  readonly page: boolean;
  readonly icon?: RuIconData;
}

/** The fold's key; it stays while the trail is refitted, so it never animates. */
const FOLD_KEY = 'fold';

/** Keyed by place in the trail, so a crumb keeps its element while the trail folds and unfolds. */
const crumbKey = (crumb: RuCrumb, i: number) => `${i}:${crumb.href ?? crumb.label}`;

/**
 * The path to the current page (the last item), in a −1 tray with the current page as a sunken
 * pill and a hover pill on the nearest crumb. When the trail is longer than `max`, the middle
 * folds into a menu. Going deeper, the new crumbs slide in from the right and the sunken pill
 * slides to the new page; going up, the dropped crumbs fold away and the tray closes over them.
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
        <span class="ru-crumbs-hover" [ruIndicator]="hot()"></span>
        <span #thumb class="ru-crumbs-thumb" [ruIndicator]="currentEl()"></span>
        @for (e of visible(); track e.key; let first = $first) {
          @if (!first) {
            <li class="ru-crumb-sep" ngpBreadcrumbSeparator aria-hidden="true" [animate.enter]="enterClass(e.key)" (animate.leave)="leave($event, e.key)">
              <ru-icon [icon]="chevronRight" />
            </li>
          }
          <li ngpBreadcrumbItem class="ru-crumb" [animate.enter]="enterClass(e.key)" (animate.leave)="leave($event, e.key)">
            @if (e.crumb; as c) {
              @if (e.page) {
                <span #page class="ru-crumb-link ru-crumb-page" ngpBreadcrumbPage>{{ c.label }}</span>
              } @else if (c.href) {
                <a class="ru-crumb-link" ngpBreadcrumbLink [href]="c.href" (click)="navigate.emit(c)">
                  @if (e.icon) {
                    <ru-icon [icon]="e.icon" />
                  }
                  <span>{{ c.label }}</span>
                </a>
              } @else {
                <button type="button" class="ru-crumb-link" ngpBreadcrumbLink (click)="navigate.emit(c)">
                  @if (e.icon) {
                    <ru-icon [icon]="e.icon" />
                  }
                  <span>{{ c.label }}</span>
                </button>
              }
            } @else {
              <button type="button" class="ru-crumb-link ru-crumb-more" [ruMenuTrigger]="menu" [attr.aria-label]="'Show ' + hidden().length + ' more'">
                <ru-icon [icon]="ellipsis" />
              </button>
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
  protected readonly hot = signal<HTMLElement | null>(null);
  private readonly page = viewChild<ElementRef<HTMLElement>>('page');
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly thumb = viewChild.required('thumb', { read: RuIndicator });
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly motion = inject(RuMotion);
  private fitting = 0;

  private readonly trail = computed(() => this.items().slice(0, -1));
  /** `max`, lowered while labels would be cut off in the space there is. */
  private readonly fit = signal(Infinity);
  private readonly shown = computed(() => Math.max(2, Math.min(this.max(), this.fit())));
  private readonly folds = computed(() => this.trail().length > this.shown() - 1);
  private readonly tailLength = computed(() => (this.folds() ? Math.max(0, this.shown() - 2) : 0));
  protected readonly hidden = computed(() => (this.folds() ? this.trail().slice(1, this.trail().length - this.tailLength()) : []));
  /** The crumbs on screen in order: the first, the fold, the last few and the current page. */
  protected readonly visible = computed<readonly RuShownCrumb[]>(() => {
    const items = this.items();
    const folds = this.folds();
    const all = items.map((crumb, i): RuShownCrumb => {
      const page = i === items.length - 1;
      // Folded, only the first crumb keeps its icon.
      return { key: crumbKey(crumb, i), crumb, page, icon: page || (folds && i > 0) ? undefined : crumb.icon };
    });
    const hidden = this.hidden().length;
    return hidden ? [all[0], { key: FOLD_KEY, page: false }, ...all.slice(1 + hidden)] : all;
  });
  /** Keys of the crumbs added by the last change of `items`; only these slide in. */
  private readonly fresh = linkedSignal<readonly RuCrumb[], ReadonlySet<string>>({
    source: this.items,
    computation: (items, prev) => {
      const before = new Set(prev?.source.map(crumbKey));
      return new Set(prev ? items.map(crumbKey).filter((k) => !before.has(k)) : []);
    },
  });
  private readonly keys = computed(() => new Set([FOLD_KEY, ...this.items().map(crumbKey)]));
  protected readonly currentEl = computed(() => this.page()?.nativeElement ?? null);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const list = this.list().nativeElement;
      // Crumbs slide in, so the current page may be measured mid-slide; place the thumb again once
      // a crumb has landed. Capture phase: animate.enter stops the event at the crumb.
      const landed = () => this.thumb().place(true);
      list.addEventListener('animationend', landed, true);
      const zone = hoverZone(list, 'a.ru-crumb-link, button.ru-crumb-link', (item) => this.hot.set(item));
      // The container, not the host: the host may shrink to fit the crumbs it shows.
      const resize = new ResizeObserver(() => requestAnimationFrame(() => this.refit()));
      resize.observe(this.host.parentElement ?? this.host);
      destroyRef.onDestroy(() => {
        list.removeEventListener('animationend', landed, true);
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

  protected enterClass(key: string): string {
    return this.fresh().has(key) ? 'ru-crumb-in' : '';
  }

  /**
   * A crumb dropped from `items` (going up) folds away, so the tray closes over it. A crumb that only
   * moved into the fold menu leaves at once.
   */
  protected leave(event: AnimationCallbackEvent, key: string): void {
    const el = event.target as HTMLElement;
    if (this.keys().has(key) || this.motion.instant() || el.offsetWidth < 1) return event.animationComplete();
    el.setAttribute('data-leaving', '');
    foldChip(el, this.motion.ms(RU_DURATION.move)).finished.then(event.animationComplete, event.animationComplete);
  }

  /** Shows as many crumbs as fit: starts from `max` and folds one more while a label is cut off. */
  private refit(): void {
    const win = this.host.ownerDocument.defaultView;
    if (!win) return;
    const token = ++this.fitting;
    this.fit.set(Infinity);
    const check = () => {
      if (token !== this.fitting) return;
      // Crumbs folding away shrink on purpose; they don't count as cut.
      const labels = this.host.querySelectorAll<HTMLElement>('.ru-crumb:not([data-leaving]) :is(.ru-crumb-link > span, .ru-crumb-page)');
      const cut = [...labels].some((el) => el.scrollWidth > el.clientWidth + 1);
      if (!cut || this.shown() <= 2) return;
      this.fit.set(this.shown() - 1);
      // Two frames: one for the view to update, one to measure it.
      win.requestAnimationFrame(() => win.requestAnimationFrame(check));
    };
    win.requestAnimationFrame(() => win.requestAnimationFrame(check));
  }
}
