import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuBanner, RuButton, RuStatus, ruRotateCw } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-fb-banner-page',
  imports: [SC_KIT, RuBanner, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Banner" lede="A raised card across a page or panel. Dismiss collapses its height.">
      <sc-section title="Dismiss">
        <div class="panel">
          <ru-banner status="warning" dismissible [(open)]="open">
            Billing fails in 3 days.
            <button ruButton size="sm" ruBannerAction>Update</button>
          </ru-banner>
          <div class="lines"><i></i><i></i><i></i></div>
        </div>
        <button ruButton size="sm" variant="ghost" [icon]="reset" (click)="open.set(true)">Reset</button>
      </sc-section>

      <sc-section title="Statuses">
        <div class="stack">
          @for (s of statuses; track s.status) {
            <ru-banner [status]="s.status" dismissible>{{ s.text }}</ru-banner>
          }
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .panel { width: 100%; display: flex; flex-direction: column; gap: 14px; }
    .lines { display: grid; gap: 8px; padding: 0 16px; }
    .lines i { height: 8px; border-radius: 4px; background: var(--hover-fill); }
    .lines i:nth-child(2) { width: 80%; }
    .lines i:nth-child(3) { width: 55%; }
    .stack { display: flex; flex-direction: column; gap: 12px; width: 100%; }
  `,
})
export class FbBannerPage {
  protected readonly reset = ruRotateCw;
  protected readonly open = signal(true);
  protected readonly statuses: { status: RuStatus; text: string }[] = [
    { status: 'info', text: 'Maintenance on Sunday, 02:00 to 03:00 UTC.' },
    { status: 'success', text: 'Your domain is verified.' },
    { status: 'warning', text: 'You have used 90% of your build minutes.' },
    { status: 'danger', text: 'Payments are failing. Check your card.' },
    { status: 'neutral', text: 'New: run previews on every branch.' },
  ];
}
