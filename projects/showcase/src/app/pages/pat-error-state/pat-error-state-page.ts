import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuButton, RuStateView, ruRotateCw } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-pat-error-state-page',
  imports: [SC_KIT, RuStateView, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Error state" lede="The empty layout, with a retry.">
      <sc-section title="Retry">
        <ru-state-view class="demo" alert [heading]="busy() ? 'Trying again' : 'Couldn’t load issues'">
          <button ruButton size="sm" [icon]="retryIcon" [loading]="busy()" (click)="retry()">Retry</button>
        </ru-state-view>
      </sc-section>
      <sc-section title="Retry disabled">
        <ru-state-view class="demo" alert heading="You’re offline">
          <button ruButton size="sm" [icon]="retryIcon" disabled>Retry</button>
        </ru-state-view>
      </sc-section>
    </sc-page>
  `,
  styles: `.demo { width: 100%; }`,
})
export class PatErrorStatePage {
  protected readonly retryIcon = ruRotateCw;
  protected readonly busy = signal(false);

  /** The demo never recovers: it tries for a moment and fails again. */
  protected retry(): void {
    this.busy.set(true);
    setTimeout(() => this.busy.set(false), 1600);
  }
}
