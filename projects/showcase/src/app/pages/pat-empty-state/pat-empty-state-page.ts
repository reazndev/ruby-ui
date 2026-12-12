import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RubyButton, RubyStateView, RubyToaster, rubyArrowLeft, rubyPlus, rubyRotateCw } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-pat-empty-state-page',
  imports: [SC_KIT, RubyStateView, RubyButton, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="State view" lede="Show an empty panel, a failed request or a missing page.">
      <sc-section title="Empty with an action">
        <ruby-state-view heading="No issues yet">
          <button rubyButton size="sm" [icon]="plus" (click)="toaster.show('New issue')">New issue</button>
        </ruby-state-view>
      </sc-section>
      <sc-section title="Line only">
        <ruby-state-view heading="Nothing archived" />
      </sc-section>
      <sc-section title="Wrapped action">
        <ruby-state-view class="narrow" heading="No issues match these filters">
          <button rubyButton size="sm" (click)="toaster.show('Filters cleared')">Clear filters</button>
        </ruby-state-view>
      </sc-section>
      <sc-section title="Retry">
        <ruby-state-view alert [heading]="busy() ? 'Trying again' : 'Could not load issues'">
          <button rubyButton size="sm" [icon]="retryIcon" [loading]="busy()" (click)="retry()">Retry</button>
        </ruby-state-view>
      </sc-section>
      <sc-section title="Retry disabled">
        <ruby-state-view alert heading="You are offline">
          <button rubyButton size="sm" [icon]="retryIcon" disabled>Retry</button>
        </ruby-state-view>
      </sc-section>
      <sc-section title="Page not found">
        <ruby-state-view code="404" heading="This page does not exist">
          <a rubyButton [icon]="back" routerLink="/">Go home</a>
        </ruby-state-view>
      </sc-section>
    </sc-page>
  `,
  styles: `
    ruby-state-view { width: 100%; }
    .narrow { width: min(260px, 100%); }
  `,
})
export class PatEmptyStatePage {
  protected readonly toaster = inject(RubyToaster);
  protected readonly plus = rubyPlus;
  protected readonly back = rubyArrowLeft;
  protected readonly retryIcon = rubyRotateCw;
  protected readonly busy = signal(false);

  /** The demo never recovers: it tries for a moment and fails again. */
  protected retry(): void {
    this.busy.set(true);
    setTimeout(() => this.busy.set(false), 1600);
  }
}
