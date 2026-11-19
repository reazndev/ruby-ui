import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuPagination, RuPaginationVariant } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-nav-pagination-page',
  imports: [SC_KIT, RuPagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Pagination" lede="The current page slides between numbers.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-pagination [variant]="v.variant" [pageCount]="12" [(page)]="v.page" />
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
})
export class NavPaginationPage {
  protected readonly versions: { name: string; label: string; variant: RuPaginationVariant; page: number }[] = [
    { name: 'A', label: 'Tray thumb', variant: 'tray', page: 3 },
    { name: 'B', label: 'Rolling numbers', variant: 'ghost', page: 6 },
    { name: 'C', label: 'Compact count', variant: 'compact', page: 3 },
  ];
}
