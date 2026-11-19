import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  TemplateRef,
  ViewEncapsulation,
  afterNextRender,
  inject,
  input,
  signal,
} from '@angular/core';
import { RuIconButton } from '../../actions/button';
import { RuShape } from '../../foundations/shape';
import { ruMoreHorizontal } from '../../icons';
import { cornerNotchShape } from '../../layout/kinds';
import { RuMenuTrigger } from '../../overlays/menu';

/**
 * - `plain`: title and description on the ground, actions on the right.
 * - `condense`: sticks to the top of its scroll container; once the page scrolls, the title
 *   shrinks into a raised bar and the description folds away.
 * - `notch`: a raised card whose top-right corner is cut around the actions.
 */
export type RuPageHeaderLook = 'plain' | 'condense' | 'notch';

/** Marks the page's one primary action inside `ru-page-header`. */
@Directive({ selector: '[ruPageAction]', host: { class: 'ru-page-action' } })
export class RuPageAction {}

const NOTCH = cornerNotchShape('top-right');

/**
 * The top of a page: title, description, one primary action and an overflow menu for the rest.
 *
 *   <ru-page-header heading="Issues" description="Everything assigned to the team." [menu]="more">
 *     <button ruButton variant="primary" ruPageAction [icon]="ruPlus">New issue</button>
 *   </ru-page-header>
 *   <ng-template #more><ru-menu>…</ru-menu></ng-template>
 */
@Component({
  selector: 'ru-page-header',
  imports: [RuShape, RuIconButton, RuMenuTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-page-header',
    '[attr.data-look]': 'look()',
    '[attr.data-condensed]': 'condensed() ? "" : null',
  },
  template: `
    <header
      class="ru-ph"
      [ruShape]="look() === 'notch' ? notch : ''"
      [ruShapeTarget]="look() === 'notch' ? actions : null"
      [attr.data-layer]="look() === 'notch' || condensed() ? 1 : null"
    >
      <div class="ru-ph-text">
        <h1 class="ru-ph-title">{{ heading() }}</h1>
        @if (description()) {
          <div class="ru-ph-fold"><p class="ru-ph-desc">{{ description() }}</p></div>
        }
      </div>
      <div #actions class="ru-ph-actions">
        <ng-content select="[ruPageAction]" />
        @if (menu(); as m) {
          <button ruIconButton [icon]="more" aria-label="More actions" [ruMenuTrigger]="m" ruMenuTriggerPlacement="bottom-end"></button>
        }
      </div>
    </header>
  `,
  styleUrl: './page-header.scss',
})
export class RuPageHeader {
  readonly heading = input.required<string>();
  readonly description = input<string>();
  /** The overflow menu: an `ng-template` holding a `ru-menu`. */
  readonly menu = input<TemplateRef<any> | null>(null);
  readonly look = input<RuPageHeaderLook>('plain');

  protected readonly more = ruMoreHorizontal;
  protected readonly notch = NOTCH;
  protected readonly condensed = signal(false);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    let observer: IntersectionObserver | null = null;
    afterNextRender(() => {
      // Stuck at `top: -1px`, the header loses its top pixel to the scroll container's edge.
      observer = new IntersectionObserver(
        ([entry]) => this.condensed.set(this.look() === 'condense' && entry.intersectionRect.top > entry.boundingClientRect.top + 0.5),
        { threshold: [0, 1] },
      );
      observer.observe(this.host);
    });
    inject(DestroyRef).onDestroy(() => observer?.disconnect());
  }
}

export const RU_PAGE_HEADER = [RuPageHeader, RuPageAction] as const;
