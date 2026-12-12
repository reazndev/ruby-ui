import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RuButton, RuStateView, RuToaster, ruArrowLeft, ruPlus, ruRotateCw } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-pat-empty-state-page',
  imports: [SC_KIT, RuStateView, RuButton, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="State view" lede="Show an empty panel, a failed request or a missing page.">
      <sc-section title="Empty with an action">
        <ru-state-view heading="No issues yet">
          <button ruButton size="sm" [icon]="plus" (click)="toaster.show('New issue')">New issue</button>
        </ru-state-view>
      </sc-section>
      <sc-section title="Line only">
        <ru-state-view heading="Nothing archived" />
      </sc-section>
      <sc-section title="Wrapped action">
        <ru-state-view class="narrow" heading="No issues match these filters">
          <button ruButton size="sm" (click)="toaster.show('Filters cleared')">Clear filters</button>
        </ru-state-view>
      </sc-section>
      <sc-section title="Retry">
        <ru-state-view alert [heading]="busy() ? 'Trying again' : 'Could not load issues'">
          <button ruButton size="sm" [icon]="retryIcon" [loading]="busy()" (click)="retry()">Retry</button>
        </ru-state-view>
      </sc-section>
      <sc-section title="Retry disabled">
        <ru-state-view alert heading="You are offline">
          <button ruButton size="sm" [icon]="retryIcon" disabled>Retry</button>
        </ru-state-view>
      </sc-section>
      <sc-section title="Page not found">
        <ru-state-view code="404" heading="This page does not exist">
          <a ruButton [icon]="back" routerLink="/">Go home</a>
        </ru-state-view>
      </sc-section>
    </sc-page>
  `,
  styles: `
    ru-state-view { width: 100%; }
    .narrow { width: min(260px, 100%); }
  `,
})
export class PatEmptyStatePage {
  protected readonly toaster = inject(RuToaster);
  protected readonly plus = ruPlus;
  protected readonly back = ruArrowLeft;
  protected readonly retryIcon = ruRotateCw;
  protected readonly busy = signal(false);

  /** The demo never recovers: it tries for a moment and fails again. */
  protected retry(): void {
    this.busy.set(true);
    setTimeout(() => this.busy.set(false), 1600);
  }
}
