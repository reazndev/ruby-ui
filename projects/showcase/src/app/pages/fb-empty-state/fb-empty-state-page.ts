import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuButton, RuEmptyState, RuEmptyStateVariant, ruInbox, ruPlus } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-fb-empty-state-page',
  imports: [SC_KIT, RuEmptyState, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Empty state" lede="One icon, one line, one action.">
      <sc-versions>
        @for (v of versions; track v.variant) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-empty-state class="demo" [variant]="v.variant" [icon]="inbox" text="No issues yet">
              <button ruButton size="sm" [variant]="v.variant === 'row' ? 'secondary' : 'primary'" [icon]="plus">New issue</button>
            </ru-empty-state>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `.demo { width: 100%; }`,
})
export class FbEmptyStatePage {
  protected readonly inbox = ruInbox;
  protected readonly plus = ruPlus;
  protected readonly versions: { name: string; label: string; variant: RuEmptyStateVariant }[] = [
    { name: 'A', label: 'Raised badge', variant: 'badge' },
    { name: 'B', label: 'Recessed well', variant: 'well' },
    { name: 'C', label: 'Single row', variant: 'row' },
  ];
}
