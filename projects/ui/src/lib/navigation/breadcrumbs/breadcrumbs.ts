import {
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
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import {
  NgpBreadcrumbEllipsis,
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
import { ruChevronLeft, ruChevronRight, ruEllipsis } from '../../icons/icons';
import { RuMenu, RuMenuItem, RuMenuTrigger } from '../../overlays/menu';

export interface RuCrumb {
  readonly label: string;
  readonly href?: string;
  readonly icon?: RuIconData;
}

/**
 * - `text`: quiet text links with chevrons; a hover pill follows the nearest crumb.
 * - `tray`: the trail sits in a −2 tray and the current page is a raised pill.
 * - `back`: for small screens: a back pill to the parent and the current title; the whole trail
 *   is in the menu.
 */
export type RuBreadcrumbsVariant = 'text' | 'tray' | 'back';

/**
 * The path to the current page (the last item). When the trail is longer than `max`, the middle
 * folds into a menu. New crumbs slide in from the right as you go deeper.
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
    NgpBreadcrumbEllipsis,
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
      <ol #list class="ru-crumbs" ngpBreadcrumbList ruShape (animationend)="thumb.place(true)">
        <span class="ru-crumbs-hover" [ruIndicator]="hot()"></span>
        <span #thumb="ruIndicator" class="ru-crumbs-thumb" [ruIndicator]="currentEl()"></span>
        @if (variant() === 'back') {
          @if (parent(); as p) {
            <li ngpBreadcrumbItem class="ru-crumb">
              <a class="ru-crumb-link ru-crumb-back" ruShape ngpBreadcrumbLink [attr.href]="p.href" (click)="navigate.emit(p)">
                <ru-icon [icon]="chevronLeft" /><span>{{ p.label }}</span>
              </a>
            </li>
          }
          @if (items().length > 2) {
            <li ngpBreadcrumbItem class="ru-crumb">
              <button class="ru-crumb-link ru-crumb-more" ngpBreadcrumbEllipsis [ruMenuTrigger]="menu" [attr.aria-label]="'Show full path'">
                <ru-icon [icon]="ellipsis" />
              </button>
            </li>
          }
        } @else {
          @for (c of head(); track c.label + $index) {
            <li ngpBreadcrumbItem class="ru-crumb" animate.enter="ru-crumb-in">
              <a class="ru-crumb-link" ngpBreadcrumbLink [attr.href]="c.href" (click)="navigate.emit(c)">
                @if (c.icon) {
                  <ru-icon [icon]="c.icon" />
                }
                <span>{{ c.label }}</span>
              </a>
            </li>
            <li class="ru-crumb-sep" ngpBreadcrumbSeparator aria-hidden="true"><ru-icon [icon]="chevronRight" /></li>
          }
          @if (hidden().length) {
            <li ngpBreadcrumbItem class="ru-crumb">
              <button class="ru-crumb-link ru-crumb-more" ngpBreadcrumbEllipsis [ruMenuTrigger]="menu" [attr.aria-label]="'Show ' + hidden().length + ' more'">
                <ru-icon [icon]="ellipsis" />
              </button>
            </li>
            <li class="ru-crumb-sep" ngpBreadcrumbSeparator aria-hidden="true"><ru-icon [icon]="chevronRight" /></li>
          }
          @for (c of tail(); track c.label + $index) {
            <li ngpBreadcrumbItem class="ru-crumb" animate.enter="ru-crumb-in">
              <a class="ru-crumb-link" ngpBreadcrumbLink [attr.href]="c.href" (click)="navigate.emit(c)"><span>{{ c.label }}</span></a>
            </li>
            <li class="ru-crumb-sep" ngpBreadcrumbSeparator aria-hidden="true"><ru-icon [icon]="chevronRight" /></li>
          }
        }
        @if (current(); as c) {
          <li ngpBreadcrumbItem class="ru-crumb" animate.enter="ru-crumb-in">
            <span #page class="ru-crumb-link ru-crumb-page" ngpBreadcrumbPage>{{ c.label }}</span>
          </li>
        }
      </ol>
    </nav>
    <ng-template #menu>
      <ru-menu>
        @for (c of menuItems(); track c.label + $index) {
          <a ruMenuItem [attr.href]="c.href" (click)="navigate.emit(c)">{{ c.label }}</a>
        }
      </ru-menu>
    </ng-template>
  `,
  host: { class: 'ru-breadcrumbs', '[attr.data-variant]': 'variant()' },
})
export class RuBreadcrumbs {
  readonly items = input.required<readonly RuCrumb[]>();
  /** Most crumbs shown, the current page included; the middle folds into a menu. */
  readonly max = input(4);
  readonly variant = input<RuBreadcrumbsVariant>('text');
  readonly label = input('Breadcrumb');
  /** Emits the crumb that was clicked, for router navigation. */
  readonly navigate = output<RuCrumb>();

  protected readonly chevronRight = ruChevronRight;
  protected readonly chevronLeft = ruChevronLeft;
  protected readonly ellipsis = ruEllipsis;
  protected readonly hot = signal<HTMLElement | null>(null);
  private readonly page = viewChild<ElementRef<HTMLElement>>('page');
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private fitting = 0;

  protected readonly current = computed(() => this.items().at(-1));
  private readonly trail = computed(() => this.items().slice(0, -1));
  protected readonly parent = computed(() => this.trail().at(-1));
  /** `max`, lowered while labels would be cut off in the space there is. */
  private readonly fit = signal(Infinity);
  private readonly shown = computed(() => Math.max(2, Math.min(this.max(), this.fit())));
  private readonly folds = computed(() => this.trail().length > this.shown() - 1);
  protected readonly head = computed(() => (this.folds() ? this.trail().slice(0, 1) : this.trail()));
  protected readonly tail = computed(() => (this.folds() && this.shown() > 2 ? this.trail().slice(-(this.shown() - 2)) : []));
  protected readonly hidden = computed(() => (this.folds() ? this.trail().slice(1, this.trail().length - this.tail().length) : []));
  protected readonly menuItems = computed(() => (this.variant() === 'back' ? this.trail() : this.hidden()));
  protected readonly currentEl = computed(() => (this.variant() === 'tray' ? (this.page()?.nativeElement ?? null) : null));

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const zone = hoverZone(this.list().nativeElement, 'a.ru-crumb-link, button.ru-crumb-link', (item) => this.hot.set(item));
      // The container, not the host: the host may shrink to fit the crumbs it shows.
      const resize = new ResizeObserver(() => requestAnimationFrame(() => this.refit()));
      resize.observe(this.host.parentElement ?? this.host);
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

  /** Shows as many crumbs as fit: starts from `max` and folds one more while a label is cut off. */
  private refit(): void {
    const win = this.host.ownerDocument.defaultView;
    if (!win) return;
    const token = ++this.fitting;
    this.fit.set(Infinity);
    const check = () => {
      if (token !== this.fitting) return;
      const cut = [...this.host.querySelectorAll<HTMLElement>('.ru-crumb-link > span, .ru-crumb-page')].some((el) => el.scrollWidth > el.clientWidth + 1);
      if (!cut || this.shown() <= 2) return;
      this.fit.set(this.shown() - 1);
      // Two frames: one for the view to update, one to measure it.
      win.requestAnimationFrame(() => win.requestAnimationFrame(check));
    };
    win.requestAnimationFrame(() => win.requestAnimationFrame(check));
  }
}
