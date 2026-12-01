import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RU_MENU, RU_PAGE_HEADER, RuButton, RuIcon, RuToaster, ruArchive, ruDownload, ruLink, ruPlus } from '@reazndev/ruby-ui';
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

      <sc-section title="Action and overflow menu">
        <ru-page-header class="demo" heading="Issues" description="Everything assigned to the team this cycle." [menu]="more">
          <button ruButton variant="primary" ruPageAction [icon]="icons.plus" (click)="say('New issue')">New issue</button>
        </ru-page-header>
      </sc-section>

      <sc-section title="Title only">
        <ru-page-header class="demo" heading="Inbox" />
      </sc-section>

      <sc-section title="Narrow: the action shows its icon only">
        <ru-page-header class="narrow" heading="Issues" description="Everything assigned to the team this cycle." [menu]="more">
          <button ruButton variant="primary" ruPageAction [icon]="icons.plus" (click)="say('New issue')">New issue</button>
        </ru-page-header>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo { width: 100%; }
    .narrow { width: min(360px, 100%); }
  `,
})
export class PatPageHeaderPage {
  private readonly toaster = inject(RuToaster);
  protected readonly icons = { plus: ruPlus, link: ruLink, download: ruDownload, archive: ruArchive };

  protected say(text: string): void {
    this.toaster.show(text);
  }
}
