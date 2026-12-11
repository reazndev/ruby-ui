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

export interface RuCrumb {
  readonly label: string;
  readonly href?: string;
  readonly icon?: RuIconData;
}

/**
 * The path to the current page (the last item), in a −1 tray with the current page as a sunken
 * pill and a hover pill on the nearest crumb. When the trail is longer than `max`, the middle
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
        @for (c of head(); track c.label + $index) {
          <li ngpBreadcrumbItem class="ru-crumb" animate.enter="ru-crumb-in">
            @if (c.href) {
              <a class="ru-crumb-link" ngpBreadcrumbLink [href]="c.href" (click)="navigate.emit(c)">
                @if (c.icon) {
                  <ru-icon [icon]="c.icon" />
                }
                <span>{{ c.label }}</span>
              </a>
            } @else {
              <button type="button" class="ru-crumb-link" ngpBreadcrumbLink (click)="navigate.emit(c)">
                @if (c.icon) {
                  <ru-icon [icon]="c.icon" />
                }
                <span>{{ c.label }}</span>
              </button>
            }
          </li>
          <li class="ru-crumb-sep" ngpBreadcrumbSeparator aria-hidden="true"><ru-icon [icon]="chevronRight" /></li>
        }
        @if (hidden().length) {
          <li ngpBreadcrumbItem class="ru-crumb">
            <button type="button" class="ru-crumb-link ru-crumb-more" [ruMenuTrigger]="menu" [attr.aria-label]="'Show ' + hidden().length + ' more'">
              <ru-icon [icon]="ellipsis" />
            </button>
          </li>
          <li class="ru-crumb-sep" ngpBreadcrumbSeparator aria-hidden="true"><ru-icon [icon]="chevronRight" /></li>
        }
        @for (c of tail(); track c.label + $index) {
          <li ngpBreadcrumbItem class="ru-crumb" animate.enter="ru-crumb-in">
            @if (c.href) {
              <a class="ru-crumb-link" ngpBreadcrumbLink [href]="c.href" (click)="navigate.emit(c)"><span>{{ c.label }}</span></a>
            } @else {
              <button type="button" class="ru-crumb-link" ngpBreadcrumbLink (click)="navigate.emit(c)"><span>{{ c.label }}</span></button>
            }
          </li>
          <li class="ru-crumb-sep" ngpBreadcrumbSeparator aria-hidden="true"><ru-icon [icon]="chevronRight" /></li>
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
  private fitting = 0;

  protected readonly current = computed(() => this.items().at(-1));
  private readonly trail = computed(() => this.items().slice(0, -1));
  /** `max`, lowered while labels would be cut off in the space there is. */
  private readonly fit = signal(Infinity);
  private readonly shown = computed(() => Math.max(2, Math.min(this.max(), this.fit())));
  private readonly folds = computed(() => this.trail().length > this.shown() - 1);
  protected readonly head = computed(() => (this.folds() ? this.trail().slice(0, 1) : this.trail()));
  protected readonly tail = computed(() => (this.folds() && this.shown() > 2 ? this.trail().slice(-(this.shown() - 2)) : []));
  protected readonly hidden = computed(() => (this.folds() ? this.trail().slice(1, this.trail().length - this.tail().length) : []));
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
