import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuPagination } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-nav-pagination-page',
  imports: [SC_KIT, RuPagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Pagination" lede="The current page slides between numbers, all in one tray.">
      <sc-section title="Many pages">
        <ru-pagination [pageCount]="12" [(page)]="page" />
      </sc-section>
      <sc-section title="First page">
        <ru-pagination [pageCount]="12" [page]="1" />
      </sc-section>
      <sc-section title="Few pages">
        <ru-pagination [pageCount]="4" [page]="2" />
      </sc-section>
      <sc-section title="Five slots">
        <ru-pagination [pageCount]="20" [page]="10" [size]="5" />
      </sc-section>
      <sc-section title="Disabled">
        <ru-pagination [pageCount]="12" [page]="3" disabled />
      </sc-section>
    </sc-page>
  `,
})
export class NavPaginationPage {
  protected page = 3;
}
