import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RU_ASCII_DRAWINGS, RU_STATE_VIEW, RuAsciiDrawing, RuButton, RuDotIcon, RuToaster, ruPlus } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-pat-empty-state-page',
  imports: [SC_KIT, RU_STATE_VIEW, RuAsciiDrawing, RuDotIcon, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Empty state" lede="One picture, one line, one action.">
      <sc-versions>
        <sc-version name="A" label="Dot matrix">
          <ru-state-view heading="No issues yet">
            <ru-dot-icon ruStateArt name="mail" [dot]="6" />
            <button ruButton variant="primary" [icon]="plus" (click)="say()">New issue</button>
          </ru-state-view>
        </sc-version>
        <sc-version name="B" label="ASCII terminal">
          <ru-state-view look="ascii" heading="No issues yet">
            <ru-ascii-drawing ruStateArt [art]="art.empty" />
            <button ruButton variant="primary" [icon]="plus" (click)="say()">New issue</button>
          </ru-state-view>
        </sc-version>
        <sc-version name="C" label="Quiet line">
          <ru-state-view look="quiet" heading="No issues yet">
            <button ruButton size="sm" [icon]="plus" (click)="say()">New issue</button>
          </ru-state-view>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
})
export class PatEmptyStatePage {
  private readonly toaster = inject(RuToaster);
  protected readonly plus = ruPlus;
  protected readonly art = RU_ASCII_DRAWINGS;

  protected say(): void {
    this.toaster.show('New issue');
  }
}
