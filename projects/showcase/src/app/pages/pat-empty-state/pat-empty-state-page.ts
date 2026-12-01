import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RuButton, RuStateView, RuToaster, ruPlus } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-pat-empty-state-page',
  imports: [SC_KIT, RuStateView, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Empty page" lede="One line and one action, for panels and secondary views.">
      <sc-section title="Line and action">
        <ru-state-view class="demo" heading="No issues yet">
          <button ruButton size="sm" [icon]="plus" (click)="say()">New issue</button>
        </ru-state-view>
      </sc-section>
      <sc-section title="Line only">
        <ru-state-view class="demo" heading="Nothing archived" />
      </sc-section>
      <sc-section title="Narrow: the action wraps below">
        <ru-state-view class="narrow" heading="No issues match these filters">
          <button ruButton size="sm" (click)="say()">Clear filters</button>
        </ru-state-view>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo { width: 100%; }
    .narrow { width: min(260px, 100%); }
  `,
})
export class PatEmptyStatePage {
  private readonly toaster = inject(RuToaster);
  protected readonly plus = ruPlus;

  protected say(): void {
    this.toaster.show('New issue');
  }
}
