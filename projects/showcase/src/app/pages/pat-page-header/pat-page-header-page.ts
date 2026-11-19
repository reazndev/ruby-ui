import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RU_MENU, RU_PAGE_HEADER, RuButton, RuIcon, RuToaster, ruArchive, ruDownload, ruLink, ruPlus } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-pat-page-header-page',
  imports: [SC_KIT, RU_PAGE_HEADER, RU_MENU, RuButton, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Page header" lede="One primary action; the rest in the overflow menu.">
      <ng-template #more>
        <ru-menu>
          <button ruMenuItem (click)="say('Copied link')"><ru-icon [icon]="icons.link" />Copy link</button>
          <button ruMenuItem (click)="say('Exported')"><ru-icon [icon]="icons.download" />Export</button>
          <hr />
          <button ruMenuItem (click)="say('Archived')"><ru-icon [icon]="icons.archive" />Archive</button>
        </ru-menu>
      </ng-template>

      <sc-versions>
        <sc-version name="A" label="Plain">
          <ru-page-header class="demo" heading="Issues" description="Everything assigned to the team this cycle." [menu]="more">
            <button ruButton variant="primary" ruPageAction [icon]="icons.plus" (click)="say('New issue')">New issue</button>
          </ru-page-header>
        </sc-version>
        <sc-version name="B" label="Condenses on scroll">
          <div class="scroller">
            <ru-page-header look="condense" heading="Issues" description="Everything assigned to the team this cycle." [menu]="more">
              <button ruButton variant="primary" ruPageAction [icon]="icons.plus" (click)="say('New issue')">New issue</button>
            </ru-page-header>
            @for (row of rows; track row) {
              <div class="row"><span class="dot"></span>{{ row }}</div>
            }
          </div>
        </sc-version>
        <sc-version name="C" label="Notched card">
          <ru-page-header class="demo" look="notch" heading="Issues" description="Everything assigned to the team this cycle." [menu]="more">
            <button ruButton variant="primary" ruPageAction [icon]="icons.plus" (click)="say('New issue')">New issue</button>
          </ru-page-header>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .demo { width: 100%; }
    .scroller { width: 100%; height: 260px; overflow-y: auto; margin: -16px -8px; padding: 0 8px; }
    .row { display: flex; align-items: center; gap: 10px; height: 40px; border-top: 1px solid var(--row-line); color: var(--fg-2); font-size: 13px; }
    .dot { width: 8px; height: 8px; border-radius: 50%; box-shadow: inset 0 0 0 1.5px var(--fg-3); }
  `,
})
export class PatPageHeaderPage {
  private readonly toaster = inject(RuToaster);
  protected readonly icons = { plus: ruPlus, link: ruLink, download: ruDownload, archive: ruArchive };
  protected readonly rows = ['Sliding highlight snaps on resize', 'Notch gap reads the wrong token', 'Dark ring too strong on +2', 'Toast badge misaligned at 390px', 'Kbd chip baseline', 'Menu origin from submenu', 'Speed select loses focus', 'Tabs join at Instant'];

  protected say(text: string): void {
    this.toaster.show(text);
  }
}
