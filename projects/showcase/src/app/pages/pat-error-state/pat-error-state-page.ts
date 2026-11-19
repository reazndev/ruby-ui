import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RU_ASCII_DRAWINGS, RU_STATE_VIEW, RuAsciiDrawing, RuButton, RuDotIcon, RuDotLoader, ruRotateCw } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-pat-error-state-page',
  imports: [SC_KIT, RU_STATE_VIEW, RuAsciiDrawing, RuDotIcon, RuDotLoader, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Error state" lede="Same layout as empty, with a retry.">
      <sc-versions>
        <sc-version name="A" label="Dot matrix">
          <ru-state-view alert [heading]="busy() === 'a' ? 'Trying again' : 'Couldn’t load issues'">
            @if (busy() === 'a') {
              <ru-dot-loader ruStateArt variant="pulse" [dot]="6" />
            } @else {
              <ru-dot-icon ruStateArt name="close" [dot]="6" />
            }
            <button ruButton variant="primary" [icon]="retryIcon" [loading]="busy() === 'a'" (click)="retry('a')">Retry</button>
          </ru-state-view>
        </sc-version>
        <sc-version name="B" label="ASCII terminal">
          <ru-state-view look="ascii" alert heading="Couldn’t load issues">
            <ru-ascii-drawing ruStateArt [art]="art.error" />
            <button ruButton variant="primary" [icon]="retryIcon" [loading]="busy() === 'b'" (click)="retry('b')">Retry</button>
          </ru-state-view>
        </sc-version>
        <sc-version name="C" label="Quiet line">
          <ru-state-view look="quiet" alert heading="Couldn’t load issues">
            <button ruButton size="sm" [icon]="retryIcon" [loading]="busy() === 'c'" (click)="retry('c')">Retry</button>
          </ru-state-view>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
})
export class PatErrorStatePage {
  protected readonly retryIcon = ruRotateCw;
  protected readonly art = RU_ASCII_DRAWINGS;
  protected readonly busy = signal<string | null>(null);

  /** The demo never recovers: it tries for a moment and fails again. */
  protected retry(version: string): void {
    this.busy.set(version);
    setTimeout(() => this.busy.set(null), 1600);
  }
}
