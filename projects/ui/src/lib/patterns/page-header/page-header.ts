import { ChangeDetectionStrategy, Component, Directive, TemplateRef, ViewEncapsulation, input } from '@angular/core';
import { RuIconButton } from '../../actions/button';
import { ruMoreHorizontal } from '../../icons';
import { RuMenuTrigger } from '../../overlays/menu';

/** Marks the page's one primary action inside `ru-page-header`. */
@Directive({ selector: '[ruPageAction]', host: { class: 'ru-page-action' } })
export class RuPageAction {}

/**
 * The top of a page on the ground: title, description, one primary action and an overflow menu
 * for the rest.
 *
 *   <ru-page-header heading="Issues" description="Everything assigned to the team." [menu]="more">
 *     <button ruButton variant="primary" ruPageAction [icon]="ruPlus">New issue</button>
 *   </ru-page-header>
 *   <ng-template #more><ru-menu>…</ru-menu></ng-template>
 */
@Component({
  selector: 'ru-page-header',
  imports: [RuIconButton, RuMenuTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-page-header' },
  template: `
    <header class="ru-ph">
      <div class="ru-ph-text">
        <h1 class="ru-ph-title">{{ heading() }}</h1>
        @if (description()) {
          <p class="ru-ph-desc">{{ description() }}</p>
        }
      </div>
      <div class="ru-ph-actions">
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

  protected readonly more = ruMoreHorizontal;
}

export const RU_PAGE_HEADER = [RuPageHeader, RuPageAction] as const;
