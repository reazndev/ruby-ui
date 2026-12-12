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
import { RubyShape } from '../../foundations/shape/shape';
import { RubyIndicator } from '../../foundations/indicator/indicator';
import { hoverZone } from '../../foundations/interactions/hover-zone';
import { RubyIcon } from '../../icons/icon';
import { RubyIconData } from '../../icons/format';
import { rubyChevronRight, rubyEllipsis } from '../../icons/icons';
import { RubyMenu, RubyMenuItem, RubyMenuTrigger } from '../../overlays/menu';

export interface RubyCrumb {
  readonly label: string;
  readonly href?: string;
  readonly icon?: RubyIconData;
}

/**
 * The path to the current page (the last item), in a −1 tray with the current page as a sunken
 * pill and a hover pill on the nearest crumb. When the trail is longer than `max`, the middle
 * folds into a menu. New crumbs slide in from the right as you go deeper.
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
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './breadcrumbs.scss',
  template: `
    <nav ngpBreadcrumbs [attr.aria-label]="label()">
      <ol #list class="ruby-crumbs" ngpBreadcrumbList rubyShape>
        <span class="ruby-crumbs-hover" [rubyIndicator]="hot()"></span>
        <span #thumb class="ruby-crumbs-thumb" [rubyIndicator]="currentEl()"></span>
        @for (c of head(); track c.label + $index) {
          <li ngpBreadcrumbItem class="ruby-crumb" animate.enter="ruby-crumb-in">
            @if (c.href) {
              <a class="ruby-crumb-link" ngpBreadcrumbLink [href]="c.href" (click)="navigate.emit(c)">
                @if (c.icon) {
                  <ruby-icon [icon]="c.icon" />
                }
                <span>{{ c.label }}</span>
              </a>
            } @else {
              <button type="button" class="ruby-crumb-link" ngpBreadcrumbLink (click)="navigate.emit(c)">
                @if (c.icon) {
                  <ruby-icon [icon]="c.icon" />
                }
                <span>{{ c.label }}</span>
              </button>
            }
          </li>
          <li class="ruby-crumb-sep" ngpBreadcrumbSeparator aria-hidden="true"><ruby-icon [icon]="chevronRight" /></li>
        }
        @if (hidden().length) {
          <li ngpBreadcrumbItem class="ruby-crumb">
            <button type="button" class="ruby-crumb-link ruby-crumb-more" [rubyMenuTrigger]="menu" [attr.aria-label]="'Show ' + hidden().length + ' more'">
              <ruby-icon [icon]="ellipsis" />
            </button>
          </li>
          <li class="ruby-crumb-sep" ngpBreadcrumbSeparator aria-hidden="true"><ruby-icon [icon]="chevronRight" /></li>
        }
        @for (c of tail(); track c.label + $index) {
          <li ngpBreadcrumbItem class="ruby-crumb" animate.enter="ruby-crumb-in">
            @if (c.href) {
              <a class="ruby-crumb-link" ngpBreadcrumbLink [href]="c.href" (click)="navigate.emit(c)"><span>{{ c.label }}</span></a>
            } @else {
              <button type="button" class="ruby-crumb-link" ngpBreadcrumbLink (click)="navigate.emit(c)"><span>{{ c.label }}</span></button>
            }
          </li>
          <li class="ruby-crumb-sep" ngpBreadcrumbSeparator aria-hidden="true"><ruby-icon [icon]="chevronRight" /></li>
        }
        @if (current(); as c) {
          <li ngpBreadcrumbItem class="ruby-crumb" animate.enter="ruby-crumb-in">
            <span #page class="ruby-crumb-link ruby-crumb-page" ngpBreadcrumbPage>{{ c.label }}</span>
          </li>
        }
      </ol>
    </nav>
    <ng-template #menu>
      <ruby-menu>
        @for (c of hidden(); track c.label + $index) {
          @if (c.href) {
            <a class="ruby-crumb-menu-item" rubyMenuItem [href]="c.href" (click)="navigate.emit(c)">{{ c.label }}</a>
          } @else {
            <button type="button" rubyMenuItem (click)="navigate.emit(c)">{{ c.label }}</button>
          }
        }
      </ruby-menu>
    </ng-template>
  `,
  host: { class: 'ruby-breadcrumbs' },
})
export class RubyBreadcrumbs {
  readonly items = input.required<readonly RubyCrumb[]>();
  /** Most crumbs shown, the current page included; the middle folds into a menu. */
  readonly max = input(4);
  readonly label = input('Breadcrumb');
  /** Emits the crumb that was clicked, for router navigation. */
  readonly navigate = output<RubyCrumb>();

  protected readonly chevronRight = rubyChevronRight;
  protected readonly ellipsis = rubyEllipsis;
  protected readonly hot = signal<HTMLElement | null>(null);
  private readonly page = viewChild<ElementRef<HTMLElement>>('page');
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly thumb = viewChild.required('thumb', { read: RubyIndicator });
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
      const zone = hoverZone(list, 'a.ruby-crumb-link, button.ruby-crumb-link', (item) => this.hot.set(item));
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
      const cut = [...this.host.querySelectorAll<HTMLElement>('.ruby-crumb-link > span, .ruby-crumb-page')].some((el) => el.scrollWidth > el.clientWidth + 1);
      if (!cut || this.shown() <= 2) return;
      this.fit.set(this.shown() - 1);
      // Two frames: one for the view to update, one to measure it.
      win.requestAnimationFrame(() => win.requestAnimationFrame(check));
    };
    win.requestAnimationFrame(() => win.requestAnimationFrame(check));
  }
}
