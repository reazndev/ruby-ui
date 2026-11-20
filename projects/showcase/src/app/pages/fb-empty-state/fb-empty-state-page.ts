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
        @for (v of variants; track v.variant) {
          <sc-version [name]="v.variant" [label]="v.label">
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
  protected readonly variants: { variant: RuEmptyStateVariant; label: string }[] = [
    { variant: 'well', label: 'Recessed well, default' },
    { variant: 'badge', label: 'Raised badge' },
    { variant: 'row', label: 'Single row' },
  ];
}
