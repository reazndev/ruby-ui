import { ChangeDetectionStrategy, Component, Directive, TemplateRef, ViewEncapsulation, input } from '@angular/core';
import { RubyIconButton } from '../../actions/button';
import { rubyMoreHorizontal } from '../../icons';
import { RubyMenuTrigger } from '../../overlays/menu';

/** Marks the page's one primary action inside `ruby-page-header`. */
@Directive({ selector: '[rubyPageAction]', host: { class: 'ruby-page-action' } })
export class RubyPageAction {}

/**
 * The top of a page on the ground: title, description, one primary action and an overflow menu
 * for the rest.
 *
 *   <ruby-page-header heading="Issues" description="Everything assigned to the team." [menu]="more">
 *     <button rubyButton variant="primary" rubyPageAction [icon]="rubyPlus">New issue</button>
 *   </ruby-page-header>
 *   <ng-template #more><ruby-menu>…</ruby-menu></ng-template>
 */
@Component({
  selector: 'ruby-page-header',
  imports: [RubyIconButton, RubyMenuTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-page-header' },
  template: `
    <header class="ruby-ph">
      <div class="ruby-ph-text">
        <h1 class="ruby-ph-title">{{ heading() }}</h1>
        @if (description()) {
          <p class="ruby-ph-desc">{{ description() }}</p>
        }
      </div>
      <div class="ruby-ph-actions">
        <ng-content select="[rubyPageAction]" />
        @if (menu(); as m) {
          <button rubyIconButton [icon]="more" aria-label="More actions" [rubyMenuTrigger]="m" rubyMenuTriggerPlacement="bottom-end"></button>
        }
      </div>
    </header>
  `,
  styleUrl: './page-header.scss',
})
export class RubyPageHeader {
  readonly heading = input.required<string>();
  readonly description = input<string>();
  /** The overflow menu: an `ng-template` holding a `ruby-menu`. */
  readonly menu = input<TemplateRef<any> | null>(null);

  protected readonly more = rubyMoreHorizontal;
}

export const RubyPageHeaderImports = [RubyPageHeader, RubyPageAction] as const;
