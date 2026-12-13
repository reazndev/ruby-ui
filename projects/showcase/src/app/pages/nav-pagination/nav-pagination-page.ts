import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyPagination } from '@reazndev/ruby-ui/navigation';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-nav-pagination-page',
  imports: [SC_KIT, RubyPagination, RubySegmented, RubySwitch, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Pagination" lede="The current page slides between numbers, all in one tray.">
      <sc-section title="Interactive">
        <div class="controls">
          <ruby-segmented [value]="String(pageCount())" (valueChange)="pickCount($event)" aria-label="Page count">
            <button rubyToggle="4">4 pages</button>
            <button rubyToggle="12">12 pages</button>
            <button rubyToggle="100">100 pages</button>
          </ruby-segmented>
          <ruby-segmented [value]="String(size())" (valueChange)="pickSize($event)" aria-label="Slots">
            <button rubyToggle="5">5 slots</button>
            <button rubyToggle="7">7 slots</button>
            <button rubyToggle="9">9 slots</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ruby-pagination [pageCount]="pageCount()" [size]="size()" [disabled]="disabled()" [(page)]="page" />
      </sc-section>
      <sc-section title="First page">
        <ruby-pagination [pageCount]="12" [page]="1" />
      </sc-section>
      <sc-section title="Last page">
        <ruby-pagination [pageCount]="12" [page]="12" />
      </sc-section>
      <sc-section title="Five slots">
        <ruby-pagination [pageCount]="20" [page]="10" [size]="5" />
      </sc-section>
      <sc-section title="Disabled">
        <ruby-pagination [pageCount]="12" [page]="3" disabled />
      </sc-section>
    </sc-page>
  `,
  styles: `
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; width: 100%; }
  `,
})
export class NavPaginationPage {
  protected readonly String = String;
  protected readonly pageCount = signal(12);
  protected readonly size = signal(7);
  protected readonly disabled = signal(false);
  protected readonly page = signal(3);

  protected pickCount(value: string | null): void {
    const n = Number(value);
    if (!n) return;
    this.pageCount.set(n);
    if (this.page() > n) this.page.set(n);
  }

  protected pickSize(value: string | null): void {
    const n = Number(value);
    if (n >= 5) this.size.set(n);
  }
}
