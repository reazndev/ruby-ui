import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RubyMenuImports, RubyPageHeaderImports, RubyButton, RubyIcon, RubyToaster, rubyArchive, rubyDownload, rubyLink, rubyPlus } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-pat-page-header-page',
  imports: [SC_KIT, RubyPageHeaderImports, RubyMenuImports, RubyButton, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Page header" lede="One primary action; the rest in the overflow menu.">
      <ng-template #more>
        <ruby-menu>
          <button rubyMenuItem (click)="say('Copied link')"><ruby-icon [icon]="icons.link" />Copy link</button>
          <button rubyMenuItem (click)="say('Exported')"><ruby-icon [icon]="icons.download" />Export</button>
          <hr />
          <button rubyMenuItem (click)="say('Archived')"><ruby-icon [icon]="icons.archive" />Archive</button>
        </ruby-menu>
      </ng-template>

      <sc-section title="Action and overflow menu">
        <ruby-page-header class="demo" heading="Issues" description="Everything assigned to the team this cycle." [menu]="more">
          <button rubyButton variant="primary" rubyPageAction [icon]="icons.plus" (click)="say('New issue')">New issue</button>
        </ruby-page-header>
      </sc-section>

      <sc-section title="Title only">
        <ruby-page-header class="demo" heading="Inbox" />
      </sc-section>

      <sc-section title="Narrow: the action shows its icon only">
        <ruby-page-header class="narrow" heading="Issues" description="Everything assigned to the team this cycle." [menu]="more">
          <button rubyButton variant="primary" rubyPageAction [icon]="icons.plus" (click)="say('New issue')">New issue</button>
        </ruby-page-header>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo { width: 100%; }
    .narrow { width: min(360px, 100%); }
  `,
})
export class PatPageHeaderPage {
  private readonly toaster = inject(RubyToaster);
  protected readonly icons = { plus: rubyPlus, link: rubyLink, download: rubyDownload, archive: rubyArchive };

  protected say(text: string): void {
    this.toaster.show(text);
  }
}
